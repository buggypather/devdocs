// @ts-check

import assert from "node:assert/strict";
import test from "node:test";

import { Bookmarks } from "../../assets/javascripts/lib/bookmarks.js";
import { neighbours } from "../../assets/javascripts/lib/doc_order.js";
import { Doc } from "../../assets/javascripts/models/doc.js";
import { render } from "../../assets/javascripts/templates/base.js";
import { docBookmarks, docBookmarkToggle } from "../../assets/javascripts/templates/doc_menu_tmpl.js";

const memoryStore = () => {
  /** @type {Map<string, string>} */
  const data = new Map();
  return {
    get: (/** @type {string} */ key) => (data.has(key) ? JSON.parse(data.get(key)) : null),
    set: (/** @type {string} */ key, /** @type {unknown} */ value) => (data.set(key, JSON.stringify(value)), true),
    del: (/** @type {string} */ key) => data.delete(key),
    reset: () => (data.clear(), true),
  };
};

const mark = (path, title, doc, docName) => ({ path, title, doc, docName });

test("bookmarks are kept newest first, once each, and removed", () => {
  const bookmarks = new Bookmarks(memoryStore());
  assert.deepEqual(bookmarks.all(), []);
  bookmarks.add(mark("/html/element/abbr", "<abbr>", "html", "HTML"));
  bookmarks.add(mark("/css/color", "color", "css", "CSS"));
  // Bookmarking again moves it to the top rather than adding it twice.
  bookmarks.add(mark("/html/element/abbr", "<abbr>", "html", "HTML"));
  assert.deepEqual(bookmarks.all().map((item) => item.path), ["/html/element/abbr", "/css/color"]);
  assert.ok(bookmarks.has("/css/color"));
  bookmarks.remove("/css/color");
  assert.ok(!bookmarks.has("/css/color"));
});

test("bookmarks are grouped by doc, the doc being viewed first", () => {
  const bookmarks = new Bookmarks(memoryStore());
  bookmarks.add(mark("/html/element/abbr", "<abbr>", "html", "HTML"));
  bookmarks.add(mark("/css/color", "color", "css", "CSS"));
  bookmarks.add(mark("/javascript/map", "Map", "javascript", "JavaScript"));
  bookmarks.add(mark("/css/grid", "grid", "css", "CSS"));
  const order = (slug) => bookmarks.grouped(slug).map((group) => [group.doc, group.items.map((i) => i.title)]);
  assert.deepEqual(order("html"), [
    ["html", ["<abbr>"]],
    ["css", ["grid", "color"]],
    ["javascript", ["Map"]],
  ]);
  // A doc with no bookmarks leaves the others in order.
  assert.deepEqual(order("python").map(([doc]) => doc), ["css", "javascript", "html"]);
});

test("unreadable or outside bookmarks are left out, and a failed save is reported", () => {
  const store = memoryStore();
  store.set(Bookmarks.STORAGE_KEY, [
    mark("//evil.example/x", "x", "html", "HTML"),
    mark("https://evil.example/", "x", "html", "HTML"),
    { path: "/html/a" },
    mark("/html/b", "b", "html", "HTML"),
  ]);
  assert.deepEqual(new Bookmarks(store).all().map((item) => item.path), ["/html/b"]);
  assert.deepEqual(new Bookmarks(/** @type {any} */ ({ get: () => "junk" })).all(), []);

  const blocked = new Bookmarks(/** @type {any} */ ({ get: () => undefined, set: () => undefined }));
  assert.equal(blocked.add(mark("/html/b", "b", "html", "HTML")), false);
});

test("the bookmark list escapes names and marks the page being read", () => {
  const html = render("docBookmarks", {
    groups: [{ docName: "Notes <b>", items: [mark("/notes/a", "a <img src=x>", "notes", "Notes <b>")] }],
    currentPath: "/notes/a",
  });
  assert.ok(html.includes('<h3 class="_bm-doc">Notes &lt;b&gt;</h3>'));
  assert.ok(html.includes("a &lt;img src=x&gt;"));
  assert.ok(!html.includes("<img"));
  assert.ok(html.includes('aria-current="page"'));
  assert.ok(html.includes('data-path="&#x2F;notes&#x2F;a"'));
  assert.match(docBookmarks({ groups: [], currentPath: "/x" }), /No bookmarks yet/);
  assert.match(docBookmarkToggle(false), /Bookmark this page$/);
  assert.match(docBookmarkToggle(true), /Remove bookmark$/);
});

/** A doc read like a book: Guides, then Elements, then an appendix. */
const book = () => {
  const doc = new Doc({ name: "HTML", slug: "html", mtime: 1 });
  doc.resetEntries([
    { name: "<abbr>", path: "element/abbr", type: "Elements" },
    { name: "<abbr> title", path: "element/abbr#title", type: "Elements" },
    { name: "<address>", path: "element/address", type: "Elements" },
    { name: "Introduction", path: "guide/intro", type: "Guides" },
    { name: "Intro: setup", path: "guide/intro#setup", type: "Guides" },
    { name: "Glossary", path: "appendix/glossary", type: "Appendix" },
  ]);
  doc.resetTypes([
    { name: "Elements", slug: "elements", count: 3 },
    { name: "Appendix", slug: "appendix", count: 1 },
    { name: "Guides", slug: "guides", count: 2 },
  ]);
  return doc;
};

/** @param {{ previous: any, next: any }} steps */
const names = ({ previous, next }) => [previous?.name ?? null, next?.name ?? null];
/** @param {any} doc @param {string} path */
const at = (doc, path) => doc.entries.findBy("path", path);

test("previous and next follow the sidebar's order, a page at a time", () => {
  const doc = book();
  // The index page leads to the first guide.
  assert.deepEqual(names(neighbours(doc, doc.toEntry())), [null, "Introduction"]);
  // The guide's own anchors are skipped; back leads to the index page.
  assert.deepEqual(names(neighbours(doc, at(doc, "guide/intro"))), ["HTML", "<abbr>"]);
  assert.deepEqual(names(neighbours(doc, at(doc, "guide/intro#setup"))), ["HTML", "<abbr>"]);
  // Stepping back lands on the top of the page, not its last anchor.
  assert.deepEqual(names(neighbours(doc, at(doc, "element/address"))), ["<abbr>", "Glossary"]);
  // The last page has no next.
  assert.deepEqual(names(neighbours(doc, at(doc, "appendix/glossary"))), ["<address>", null]);
});

test("previous and next are off for a doc that isn't loaded", () => {
  const doc = new Doc({ name: "CSS", slug: "css", mtime: 1 });
  assert.deepEqual(names(neighbours(doc, doc.toEntry())), [null, null]);
});
