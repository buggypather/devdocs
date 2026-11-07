// @ts-check

import { $ } from "../lib/util.js";
/** @import { Bookmark } from "../lib/bookmarks.js" */
/** @import { Doc } from "../models/doc.js" */
/** @import { Entry } from "../models/entry.js" */
/** @import { Type } from "../models/type.js" */

const arrow = '<svg class="_doc-menu-arrow"><use xlink:href="#icon-dir"/></svg>';
/** @param {string} name */
const icon = (name) => `<svg class="_doc-menu-svg"><use xlink:href="#icon-${name}"/></svg>`;

/**
 * The opened doc's bar, at the top left of the page (in the search bar on
 * phones): its contents menu, bookmarks, the previous and next pages, and
 * help, with the two panels. Filled in by views/layout/doc_menu.js.
 */
export const docMenu = `\
<div class="_doc-menu-bar">
  <button type="button" class="_doc-menu-btn" aria-haspopup="true" aria-expanded="false"><span class="_doc-menu-icon"></span>${icon("toc")}<span class="_doc-menu-name"></span><svg class="_doc-menu-caret"><use xlink:href="#icon-dir"/></svg></button>
  <button type="button" class="_doc-menu-tool _doc-bm-btn" aria-haspopup="true" aria-expanded="false" title="Bookmarks" aria-label="Bookmarks">${icon("bookmark")}<span>Bookmarks</span></button>
  <a class="_doc-menu-tool _doc-prev">${icon("prev")}<span>Previous</span></a>
  <a class="_doc-menu-tool _doc-next"><span>Next</span>${icon("next")}</a>
  <a href="/help" class="_doc-menu-tool _doc-help" title="Guide and keyboard shortcuts">${icon("help")}<span>Help</span></a>
</div>
<div class="_doc-menu-panel _doc-contents-panel" hidden>
  <div class="_doc-menu-head">
    <a class="_doc-menu-title"></a>
    <form class="_doc-menu-search" role="search">
      <svg><use xlink:href="#icon-search"/></svg>
      <input type="search" class="_doc-menu-input" placeholder="Search these docs&hellip;" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="50" aria-label="Search this doc">
    </form>
  </div>
  <div class="_doc-menu-list _doc-contents-list"></div>
</div>
<div class="_doc-menu-panel _bm-panel" hidden>
  <div class="_doc-menu-head">
    <strong class="_bm-heading">Bookmarks</strong>
    <button type="button" class="_bm-toggle"></button>
  </div>
  <div class="_doc-menu-list _bm-list"></div>
</div>\
`;

/**
 * The bookmark button's label, for whether the page is bookmarked.
 *
 * @param {boolean} isBookmarked
 * @returns {string}
 */
export const docBookmarkToggle = (isBookmarked) =>
  isBookmarked
    ? `${icon("bookmarked")}Remove bookmark`
    : `${icon("bookmark")}Bookmark this page`;

/**
 * Every bookmark, a heading per doc, the doc being viewed first.
 *
 * In an object, because the template renderer draws a list one item at a time.
 *
 * @param {{ groups: { docName: string, items: Bookmark[] }[], currentPath: string }} list
 *   `currentPath` is the page being read, marked in the list.
 * @returns {string}
 */
export const docBookmarks = ({ groups, currentPath }) => {
  if (groups.length === 0) {
    return '<p class="_doc-menu-empty">No bookmarks yet. Click “Bookmark this page” to add the page you’re reading.</p>';
  }
  return groups
    .map(
      (group) =>
        `<h3 class="_bm-doc">${$.escape(group.docName)}</h3>` +
        group.items
          .map(
            (item) => `\
<div class="_bm-item"><a href="${$.escape(item.path)}" class="_doc-menu-link"${item.path === currentPath ? ' aria-current="page"' : ""}>${$.escape(item.title)}</a><button type="button" class="_bm-remove" data-path="${$.escape(item.path)}" title="Remove bookmark" aria-label="Remove bookmark: ${$.escape(item.title)}"><svg><use xlink:href="#icon-close"/></svg></button></div>`,
          )
          .join(""),
    )
    .join("");
};

/**
 * The doc's contents: its types, each opening to list its entries.
 *
 * @param {Doc} doc
 * @param {Type[]} types
 * @returns {string}
 */
export const docMenuTypes = (doc, types) => {
  if (types.length === 0) {
    return `<p class="_doc-menu-empty">${$.escape(doc.fullName)} has no sections. Search it with the box above.</p>`;
  }
  return types
    .map(
      (type, index) => `\
<div class="_doc-menu-type">
  <button type="button" class="_doc-menu-row" data-type-index="${index}" aria-expanded="false">${arrow}<span>${$.escape(type.name)}</span><small>${type.count}</small></button>
  <div class="_doc-menu-entries" hidden></div>
</div>`,
    )
    .join("");
};

/**
 * A link to one entry. Given a list, the template renderer draws one each.
 *
 * @param {Entry} entry
 * @returns {string}
 */
export const docMenuEntry = (entry) =>
  `<a href="${entry.fullPath()}" class="_doc-menu-link">${$.escape(entry.name)}</a>`;

/**
 * Entries matching the search in the doc.
 *
 * @param {Doc} doc
 * @param {Entry[]} entries
 * @returns {string}
 */
export const docMenuResults = (doc, entries) =>
  entries.length === 0
    ? `<p class="_doc-menu-empty">Nothing in ${$.escape(doc.fullName)} matches.</p>`
    : entries.map(docMenuEntry).join("");
