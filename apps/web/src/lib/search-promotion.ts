import type { Pagefind, PagefindResult } from "./pagefind.ts";

/** Only reorder original keyword matches; never insert a promotion into the match set. */
export async function searchWithPromotions(
  pagefind: Pagefind,
  term: string,
  limit: number,
): Promise<PagefindResult[]> {
  // Pagefind can shorten an unknown Latin word to an unrelated indexed prefix.
  // Its quoted-word queries avoid that fallback. Intersect words independently so
  // multi-word searches still match words anywhere in the same entry, in any order.
  const words = [...new Set(term.match(/[A-Za-z][A-Za-z0-9_]*/g) ?? [])];
  const [search, promoted, required] = await Promise.all([
    pagefind.search(term),
    // Older indexes and failed filter loads gracefully retain the original search order.
    pagefind.search(term, { filters: { entryPromotion: "active" } }).catch(() => null),
    Promise.all(words.map((word) => pagefind.search(`"${word}"`))),
  ]);
  const requiredIds = required.map((matches) => new Set(matches.results.map((r) => r.id)));
  const promotedIds = new Set(promoted?.results.map((result) => result.id));
  const ranked = search.results.toSorted(
    (a, b) => Number(promotedIds.has(b.id)) - Number(promotedIds.has(a.id)),
  );
  const seen = new Set<string>();
  return ranked
    .filter((result) => {
      if (!requiredIds.every((ids) => ids.has(result.id))) return false;
      if (seen.has(result.id)) return false;
      seen.add(result.id);
      return true;
    })
    .slice(0, limit);
}
