import type { Pagefind, PagefindResult } from "./pagefind.ts";

/** Only reorder original keyword matches; never insert a promotion into the match set. */
export async function searchWithPromotions(
  pagefind: Pagefind,
  term: string,
  limit: number,
): Promise<PagefindResult[]> {
  const [search, promoted] = await Promise.all([
    pagefind.search(term),
    // Older indexes and failed filter loads gracefully retain the original search order.
    pagefind.search(term, { filters: { entryPromotion: "active" } }).catch(() => null),
  ]);
  const promotedIds = new Set(promoted?.results.map((result) => result.id));
  const ranked = search.results.toSorted(
    (a, b) => Number(promotedIds.has(b.id)) - Number(promotedIds.has(a.id)),
  );
  const seen = new Set<string>();
  return ranked
    .filter((result) => {
      if (seen.has(result.id)) return false;
      seen.add(result.id);
      return true;
    })
    .slice(0, limit);
}
