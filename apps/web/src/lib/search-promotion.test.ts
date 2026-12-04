import { describe, expect, it, vi } from "vitest";
import type { Pagefind, PagefindResult } from "./pagefind.ts";
import { searchWithPromotions } from "./search-promotion.ts";

const result = (id: string): PagefindResult => ({ id, data: vi.fn() });

describe("search promotion priority", () => {
  it("rejects shortened Latin matches even when they are promoted", async () => {
    const search = vi.fn<Pagefind["search"]>().mockImplementation(async (term) => ({
      results: term === '"gohome"' ? [] : [result("go-only")],
    }));
    expect(await searchWithPromotions({ search }, "gohome", 10)).toEqual([]);
  });

  it("requires each complete Latin word without requiring a contiguous phrase", async () => {
    const both = result("both"),
      go = result("go"),
      home = result("home");
    const search: Pagefind["search"] = async (term) => ({
      results: term === '"go"' ? [go, both] : term === '"home"' ? [home, both] : [go, home, both],
    });
    expect(await searchWithPromotions({ search }, "go home", 10)).toEqual([both]);
  });

  it("deduplicates repeated word verification and preserves Chinese segmentation", async () => {
    const search = vi.fn<Pagefind["search"]>().mockResolvedValue({ results: [result("a")] });
    await searchWithPromotions({ search }, "中文 go go", 10);
    expect(search.mock.calls.map((c) => c[0])).toEqual(["中文 go go", "中文 go go", '"go"']);
  });
  it("promotes matches beyond the first ten, preserving original relevance in each group", async () => {
    const original = Array.from({ length: 20 }, (_, i) => result(String(i)));
    const search = vi.fn<Pagefind["search"]>().mockImplementation(async (_term, options) => ({
      // Deliberately reversed and with an unrelated ID: original matches remain authoritative.
      results: options ? [result("17"), result("12"), result("unrelated")] : original,
    }));
    const ranked = await searchWithPromotions({ search }, "英语", 10);
    expect(ranked.map((r) => r.id)).toEqual(["12", "17", "0", "1", "2", "3", "4", "5", "6", "7"]);
    expect(original.map((r) => r.id)).toEqual(Array.from({ length: 20 }, (_, i) => String(i)));
    expect(search.mock.calls).toEqual([
      ["英语"],
      ["英语", { filters: { entryPromotion: "active" } }],
    ]);
    for (const item of original) expect(item.data).not.toHaveBeenCalled();
  });

  it.each(["empty", "failed"])(
    "retains original order when promotion filter is %s",
    async (mode) => {
      const original = [result("a"), result("b")];
      const search: Pagefind["search"] = async (_term, options) => {
        if (options && mode === "failed") throw new Error("filter unavailable");
        return { results: options ? [] : original };
      };
      expect(await searchWithPromotions({ search }, "原词", 10)).toEqual(original);
    },
  );

  it("does not add unrelated promotions when there are no original keyword matches", async () => {
    const search: Pagefind["search"] = async (_term, options) => ({
      results: options ? [result("unrelated")] : [],
    });
    expect(await searchWithPromotions({ search }, "未命中", 10)).toEqual([]);
  });

  it("deduplicates before truncating", async () => {
    const a = result("a"),
      b = result("b"),
      c = result("c");
    const search: Pagefind["search"] = async (_term, options) => ({
      results: options ? [b] : [a, b, a, c, b],
    });
    expect(await searchWithPromotions({ search }, "term", 3)).toEqual([b, a, c]);
  });

  it("keeps the existing search error path for a failed original query", async () => {
    const search: Pagefind["search"] = async (_term, options) => {
      if (!options) throw new Error("index unavailable");
      return { results: [] };
    };
    await expect(searchWithPromotions({ search }, "term", 10)).rejects.toThrow("index unavailable");
  });
});
