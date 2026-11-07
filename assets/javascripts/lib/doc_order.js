// @ts-check

/** @import { Doc } from "../models/doc.js" */
/** @import { Entry } from "../models/entry.js" */
/** @import { Type } from "../models/type.js" */

/** @param {Entry} entry The page an entry is on, without its #anchor. */
const pageOf = (entry) => entry.path.replace(/#.*/, "");

/**
 * The pages before and after `entry` in its doc, reading the doc like a book:
 * in the sidebar's order (guides first, appendices last), each section's
 * entries in turn. Entries that are anchors on the page being read are
 * skipped, so each step lands on another page; stepping back lands on the
 * top of that page, not on its last anchor.
 *
 * @param {Doc} doc
 * @param {Entry} entry The page being read, or the doc's own index page.
 * @returns {{ previous: Entry | null, next: Entry | null }}
 */
export function neighbours(doc, entry) {
  if (!doc.types || !doc.entries) {
    return { previous: null, next: null };
  }
  const order = /** @type {Type[]} */ (doc.types.groups().flat()).flatMap((type) => type.entries());
  // The index page comes before everything.
  const page = entry.isIndex() ? null : pageOf(entry);
  let at = page === null ? -1 : order.indexOf(entry);
  if (page !== null && at === -1) {
    at = order.findIndex((item) => pageOf(item) === page);
    if (at === -1) {
      return { previous: null, next: null };
    }
  }

  let next = at + 1;
  while (next < order.length && pageOf(order[next]) === page) {
    next++;
  }

  let previous = at - 1;
  while (previous >= 0 && pageOf(order[previous]) === page) {
    previous--;
  }
  while (previous > 0 && pageOf(order[previous - 1]) === pageOf(order[previous])) {
    previous--;
  }

  return {
    // Before the first page is the doc's index page.
    previous: page === null ? null : previous >= 0 ? order[previous] : doc.toEntry(),
    next: next < order.length ? order[next] : null,
  };
}
