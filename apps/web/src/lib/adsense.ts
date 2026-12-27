/** Public publisher identifier shared by verification and the optional ad loader. */
export const ADSENSE_CLIENT = "ca-pub-1797920702200847";

/** Explicit content opt-in. Utility pages remain excluded even if a caller opts them in. */
export function adsenseEligible(
  path: string,
  enabled = false,
  noindex = false,
  googleNoindex = false,
) {
  if (!enabled || noindex || googleNoindex) return false;
  const route = path.replace(/^\/(?:en|zh-hant)(?=\/)/, "");
  if (route === "/guides/listing-requirements/") return false;
  return (
    route === "/" ||
    /^\/guides\/[a-z0-9-]+\/$/.test(route) ||
    route === "/help/telegram-chinese-language-pack/"
  );
}
