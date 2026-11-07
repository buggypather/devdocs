// @ts-check

import { app } from "../../app/app.js";
import { neighbours } from "../../lib/doc_order.js";
import { searchEntries } from "../../lib/doc_search.js";
import { $ } from "../../lib/util.js";
import { View } from "../view.js";
/** @import { Context } from "../../lib/page.js" */
/** @import { Doc } from "../../models/doc.js" */
/** @import { Entry } from "../../models/entry.js" */
/** @import { Type } from "../../models/type.js" */

/**
 * The opened doc's bar: a button naming the doc that opens its contents,
 * bookmarks, the previous and next pages in the doc's order, and help. It's
 * pinned to the top left of the page; on phones the contents and bookmarks
 * buttons sit at the end of the search bar instead.
 *
 * The contents panel lists the doc's sections, each opening to its entries,
 * with a box that searches only that doc. The box isn't focused when the
 * panel opens, so the keyboard doesn't pop up on phones. The bookmarks panel
 * bookmarks the page being read and lists every bookmark, this doc's first.
 */
export class DocMenu extends View {
  static className = "_doc-menu";

  static events = {
    click: "onClick",
    input: "onInput",
    keydown: "onKeydown",
    // The search box is in a form so that typing in it stays there: the
    // shortcuts send typing outside a form to the main search.
    submit: "onSubmit",
  };

  static routes = { after: "afterRoute" };

  /** @inheritdoc */
  init() {
    /** @type {Doc | null} */
    this.doc = null;
    /** @type {Type[]} */
    this.types = [];
    /** The page being read, for bookmarking. */
    this.page = { path: "", title: "" };
    this.html(this.tmpl("docMenu"));
    this.el.hidden = true;
    this.button = /** @type {HTMLButtonElement} */ (this.find("._doc-menu-btn"));
    this.icon = /** @type {HTMLElement} */ (this.find("._doc-menu-icon"));
    this.name = /** @type {HTMLElement} */ (this.find("._doc-menu-name"));
    this.panel = /** @type {HTMLElement} */ (this.find("._doc-contents-panel"));
    this.title = /** @type {HTMLAnchorElement} */ (this.find("._doc-menu-title"));
    this.input = /** @type {HTMLInputElement} */ (this.find("._doc-menu-input"));
    this.list = /** @type {HTMLElement} */ (this.find("._doc-contents-list"));
    this.bmButton = /** @type {HTMLButtonElement} */ (this.find("._doc-bm-btn"));
    this.bmPanel = /** @type {HTMLElement} */ (this.find("._bm-panel"));
    this.bmToggle = /** @type {HTMLButtonElement} */ (this.find("._bm-toggle"));
    this.bmList = /** @type {HTMLElement} */ (this.find("._bm-list"));
    this.prev = /** @type {HTMLAnchorElement} */ (this.find("._doc-prev"));
    this.next = /** @type {HTMLAnchorElement} */ (this.find("._doc-next"));

    this.container = $("._container");
    if (app.isMobile()) {
      // In the search bar, at its end.
      this.container = $("._header");
      $("._search", this.container).after(this.el);
    } else {
      this.container.prepend(this.el);
    }
    $.on(document.body, "click", (event) => this.onGlobalClick(event));
  }

  /**
   * Shows the bar for the doc of the page, or hides it on other pages.
   *
   * @param {string} route
   * @param {Context} context
   */
  afterRoute(route, context) {
    this.close();
    const doc = context.doc || null;
    // Leaves room for the bar while it's there.
    this.container.classList.toggle("_has-doc-menu", !!doc);
    this.el.hidden = !doc;
    if (!doc) {
      this.doc = null;
      return;
    }

    /** @type {Entry | undefined} */
    const entry = context.entry;
    this.page = {
      path: context.pathname + (context.hash ? `#${context.hash}` : ""),
      title: entry && !entry.isIndex() ? entry.name : context.type ? context.type.name : doc.fullName,
    };
    this.showBookmarkState();
    const { previous, next } = entry ? neighbours(doc, entry) : { previous: null, next: null };
    this.setStep(this.prev, previous, "Previous");
    this.setStep(this.next, next, "Next");

    if (doc === this.doc) {
      return;
    }
    this.doc = doc;
    this.icon.className = `_doc-menu-icon _icon-${doc.icon}`;
    this.name.textContent = doc.fullName;
    const label = `Contents of ${doc.fullName}`;
    this.button.title = label;
    this.button.setAttribute("aria-label", label);
    this.title.textContent = doc.fullName;
    this.title.href = doc.fullPath();
  }

  /**
   * Points the previous or next link at a page, or turns it off.
   *
   * @param {HTMLAnchorElement} link
   * @param {Entry | null} entry
   * @param {string} label
   */
  setStep(link, entry, label) {
    if (entry) {
      link.href = entry.fullPath();
      link.title = `${label}: ${entry.isIndex() ? entry.doc.fullName : entry.name}`;
      link.removeAttribute("aria-disabled");
    } else {
      link.removeAttribute("href");
      link.title = label === "Previous" ? "This is the first page" : "This is the last page";
      link.setAttribute("aria-disabled", "true");
    }
  }

  /** Whether the page being read is bookmarked, on the bar's button and in its panel. */
  showBookmarkState() {
    const isBookmarked = app.bookmarks.has(this.page.path);
    $("use", this.bmButton).setAttribute("xlink:href", isBookmarked ? "#icon-bookmarked" : "#icon-bookmark");
    this.bmButton.classList.toggle("_bookmarked", isBookmarked);
    this.bmToggle.innerHTML = this.tmpl("docBookmarkToggle", isBookmarked);
    this.bmToggle.setAttribute("aria-pressed", String(isBookmarked));
  }

  showBookmarks() {
    this.bmList.innerHTML = this.tmpl("docBookmarks", {
      groups: app.bookmarks.grouped(this.doc.slug),
      currentPath: this.page.path,
    });
  }

  toggleBookmark() {
    if (!this.doc) {
      return;
    }
    const saved = app.bookmarks.has(this.page.path)
      ? app.bookmarks.remove(this.page.path)
      : app.bookmarks.add({
          path: this.page.path,
          title: this.page.title,
          doc: this.doc.slug,
          docName: this.doc.fullName,
        });
    if (!saved) {
      this.bmList.innerHTML =
        '<p class="_doc-menu-empty">Bookmarks can’t be saved: this browser is blocking DevDocs from storing data. Allow site data for DevDocs, then try again.</p>';
      return;
    }
    this.showBookmarkState();
    this.showBookmarks();
  }

  open() {
    if (!this.doc) {
      return;
    }
    this.closeBookmarks();
    this.input.value = "";
    this.showContents();
    this.panel.hidden = false;
    this.button.setAttribute("aria-expanded", "true");
  }

  openBookmarks() {
    if (!this.doc) {
      return;
    }
    this.closeContents();
    this.showBookmarkState();
    this.showBookmarks();
    this.bmPanel.hidden = false;
    this.bmButton.setAttribute("aria-expanded", "true");
  }

  closeContents() {
    this.panel.hidden = true;
    this.button.setAttribute("aria-expanded", "false");
  }

  closeBookmarks() {
    this.bmPanel.hidden = true;
    this.bmButton.setAttribute("aria-expanded", "false");
  }

  close() {
    this.closeContents();
    this.closeBookmarks();
  }

  isOpen() {
    return !this.panel.hidden || !this.bmPanel.hidden;
  }

  /** Lists the doc's sections, or the entries matching the search. */
  showContents() {
    const doc = this.doc;
    const query = this.input.value;
    if (query.trim()) {
      const entries = doc.entries ? searchEntries(doc.entries.all(), query) : [];
      this.list.innerHTML = this.tmpl("docMenuResults", doc, entries);
    } else {
      // In the sidebar's order: guides first, appendices last.
      this.types = doc.types
        ? /** @type {Type[]} */ (doc.types.groups().flat())
        : [];
      this.list.innerHTML = this.tmpl("docMenuTypes", doc, this.types);
    }
  }

  /**
   * Opens or closes a section's list of entries, built the first time.
   *
   * @param {HTMLElement} row
   */
  toggleType(row) {
    const entries = /** @type {HTMLElement} */ (row.nextElementSibling);
    const isOpen = row.getAttribute("aria-expanded") === "true";
    if (!isOpen && !entries.childElementCount) {
      const type = this.types[Number(row.getAttribute("data-type-index"))];
      entries.innerHTML = type ? this.tmpl("docMenuEntry", type.entries()) : "";
    }
    row.setAttribute("aria-expanded", String(!isOpen));
    entries.hidden = isOpen;
  }

  /** @param {ViewMouseEvent} event */
  onClick(event) {
    const target = $.eventTarget(event);
    const row = /** @type {HTMLElement | null} */ (target.closest("._doc-menu-row"));
    const remove = /** @type {HTMLElement | null} */ (target.closest("._bm-remove"));
    if (target.closest("._doc-menu-btn")) {
      $.stopEvent(event);
      if (this.panel.hidden) {
        this.open();
      } else {
        this.close();
      }
    } else if (target.closest("._doc-bm-btn")) {
      $.stopEvent(event);
      if (this.bmPanel.hidden) {
        this.openBookmarks();
      } else {
        this.close();
      }
    } else if (target.closest("._bm-toggle")) {
      $.stopEvent(event);
      this.toggleBookmark();
    } else if (remove) {
      $.stopEvent(event);
      app.bookmarks.remove(remove.getAttribute("data-path"));
      this.showBookmarkState();
      this.showBookmarks();
    } else if (row) {
      $.stopEvent(event);
      this.toggleType(row);
    } else if (target.closest('._doc-menu-tool[aria-disabled="true"]')) {
      $.stopEvent(event);
    }
    // A link is followed by the router; the panels close when it arrives.
  }

  /** @param {Event} event */
  onInput(event) {
    if (event.target === this.input) {
      this.showContents();
    }
  }

  /** @param {Event} event */
  onSubmit(event) {
    $.stopEvent(event);
  }

  /** @param {KeyboardEvent} event */
  onKeydown(event) {
    if (event.key === "Escape" && !(this.panel.hidden && this.bmPanel.hidden)) {
      $.stopEvent(event);
      const button = this.panel.hidden ? this.bmButton : this.button;
      this.close();
      button.focus();
    } else if (event.key === "Enter" && event.target === this.input) {
      // Enter opens the first match.
      $.stopEvent(event);
      /** @type {HTMLAnchorElement | null} */ (this.list.querySelector("a"))?.click();
    }
  }

  /** Closes the panels on a click anywhere else. @param {MouseEvent} event */
  onGlobalClick(event) {
    if (!this.el.contains(/** @type {Node} */ (event.target))) {
      this.close();
    }
  }
}
