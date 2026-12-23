import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { HOME_FEATURED_MAX_BYTES } from "../../packages/shared/src/home-featured.ts";
import type { Manifest } from "./featured-manifest.ts";

/** Called only after the manifest verified every emitted detail file. */
export async function embedFeaturedPages(client: string, manifest: Manifest) {
  for (const locale of ["zh", "zh-hant", "en"] as const) {
    const names = [
      ...new Set(
        manifest.pages.filter((p) => p.locale === locale).map((p) => p.username.toLowerCase()),
      ),
    ]
      .sort()
      .join(",");
    if (
      names.length > HOME_FEATURED_MAX_BYTES ||
      !/^(?:[a-z0-9_]{1,64}(?:,[a-z0-9_]{1,64})*)?$/.test(names)
    ) {
      throw Error("Invalid emitted featured page list");
    }
    const file = path.join(client, locale === "zh" ? "" : locale, "index.html");
    const html = await readFile(file, "utf8");
    let matches = 0;
    const output = html.replace(/<section\b[^>]*\bdata-home-featured(?:="")?[^>]*>/g, (tag) => {
      matches++;
      if (
        !tag.includes(`data-featured-build="${manifest.deployment.id}"`) ||
        !tag.includes(`data-featured-locale="${locale}"`) ||
        tag.includes("data-featured-pages")
      ) {
        throw Error("Mismatched static featured container");
      }
      return `${tag.slice(0, -1)} data-featured-pages="${names}">`;
    });
    if (matches !== 1) throw Error("Missing/duplicate static featured container");
    await writeFile(file, output);
  }
}
