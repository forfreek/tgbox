# Homepage sharing cards

2026-12-03: Approved chat previews exported as 1200 × 630 PNGs.

- `apps/web/public/og/home-zh.png`: Simplified Chinese, TG搜索.
- `apps/web/public/og/home-zh-hant.png`: Traditional Chinese (Taiwan wording), TG搜尋.
- `apps/web/public/og/home-en.png`: English, TGsearch.

`Seo.astro` selects these only for locale home pages, with localized image descriptions. Other pages keep the legacy default or explicit entry image. Keep fixed card text independent of the dynamic listing count. The old og-default.html generates only the legacy fallback image, not these cards. To revise these cards, edit the corresponding finished PNG as a reference and export at 1200 × 630; preserve the approved logo, domain and bot username. Review all text and the final pixels before replacing an asset.
