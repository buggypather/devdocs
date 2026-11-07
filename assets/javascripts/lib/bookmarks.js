// @ts-check

/** @import { LocalStorageStore } from "./local_storage_store.js" */

/**
 * A page the person bookmarked.
 *
 * @typedef {object} Bookmark
 * @property {string} path The app path, with any #anchor: "/html/element/abbr".
 * @property {string} title The page's name: "<abbr>".
 * @property {string} doc The doc's slug: "html".
 * @property {string} docName The doc's name when it was bookmarked: "HTML".
 */

/**
 * Bookmarked pages, from every doc. Kept in this browser's local storage, like
 * the other per-person state, newest first.
 */
export class Bookmarks {
  static STORAGE_KEY = "bookmarks";

  /** @param {LocalStorageStore} store */
  constructor(store) {
    this.store = store;
  }

  /** @returns {Bookmark[]} Every bookmark, newest first; anything unreadable is left out. */
  all() {
    const value = this.store.get(Bookmarks.STORAGE_KEY);
    if (!Array.isArray(value)) {
      return [];
    }
    return value.filter(
      (item) =>
        item &&
        typeof item.path === "string" &&
        // Only paths within DevDocs.
        item.path.startsWith("/") &&
        !item.path.startsWith("//") &&
        typeof item.title === "string" &&
        typeof item.doc === "string" &&
        typeof item.docName === "string",
    );
  }

  /** @param {string} path */
  has(path) {
    return this.all().some((item) => item.path === path);
  }

  /**
   * Bookmarks a page, or moves it to the top if it's already bookmarked.
   *
   * @param {Bookmark} bookmark
   * @returns {boolean} Whether it was saved (storage can be unavailable).
   */
  add(bookmark) {
    const others = this.all().filter((item) => item.path !== bookmark.path);
    return !!this.store.set(Bookmarks.STORAGE_KEY, [bookmark, ...others]);
  }

  /**
   * @param {string} path
   * @returns {boolean} Whether it was saved.
   */
  remove(path) {
    return !!this.store.set(
      Bookmarks.STORAGE_KEY,
      this.all().filter((item) => item.path !== path),
    );
  }

  /**
   * Every bookmark grouped by doc, the doc being viewed first, then the
   * others in the order their newest bookmark was made.
   *
   * @param {string} slug The slug of the doc being viewed.
   * @returns {{ doc: string, docName: string, items: Bookmark[] }[]}
   */
  grouped(slug) {
    /** @type {Map<string, { doc: string, docName: string, items: Bookmark[] }>} */
    const groups = new Map();
    for (const item of this.all()) {
      let group = groups.get(item.doc);
      if (!group) {
        group = { doc: item.doc, docName: item.docName, items: [] };
        groups.set(item.doc, group);
      }
      group.items.push(item);
    }
    const result = [...groups.values()];
    const here = result.findIndex((group) => group.doc === slug);
    if (here > 0) {
      result.unshift(...result.splice(here, 1));
    }
    return result;
  }
}
