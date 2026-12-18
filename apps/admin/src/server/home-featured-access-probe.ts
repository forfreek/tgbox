type ProbeRuntime = {
  HOME_FEATURED_CONFIRM_PROBE_ENABLED?: string;
  SITE_URL?: string;
};

/** Temporary read-only network diagnosis, not deployment proof or publication. */
export async function probeFeaturedConfirmationAccess(
  env: ProbeRuntime,
  fetcher: typeof fetch = fetch,
) {
  if (env.HOME_FEATURED_CONFIRM_PROBE_ENABLED !== "1") return { status: "disabled" as const };
  if (env.SITE_URL !== "https://tgsearch.app") return { status: "invalid_origin" as const };
  const results = [];
  for (const [path, locale] of [
    ["/", "zh"],
    ["/zh-hant/", "zh-hant"],
    ["/en/", "en"],
  ] as const) {
    let response: Response | undefined;
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    try {
      response = await fetcher(env.SITE_URL + path, {
        redirect: "manual",
        signal: AbortSignal.timeout(8000),
        headers: { "Cache-Control": "no-cache", "User-Agent": "tgbox-featured-receipt/1.0" },
      });
      const status = response.status;
      const challenge = response.headers.has("cf-mitigated");
      const html = response.headers.get("content-type")?.includes("text/html") === true;
      if (status !== 200 || challenge || !html) {
        results.push({ path, status, challenge, html, matches: false });
        continue;
      }
      reader = response.body?.getReader();
      if (!reader) throw new Error("Empty body");
      const decoder = new TextDecoder();
      let bytes = 0;
      let body = "";
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        bytes += chunk.value.byteLength;
        if (bytes > 2 * 1024 * 1024) throw new Error("Body limit");
        body += decoder.decode(chunk.value, { stream: true });
      }
      body += decoder.decode();
      const tags = body.match(/<section\b[^>]*\bdata-home-featured(?=[\s=>])[^>]*>/g) ?? [];
      const tag = tags[0] ?? "";
      const matches =
        tags.length === 1 &&
        /data-featured-build="[A-Za-z0-9_-]{1,128}"/.test(tag) &&
        tag.includes(`data-featured-locale="${locale}"`) &&
        body.includes(`<link rel="canonical" href="${env.SITE_URL}${path}"`);
      results.push({ path, status, challenge, html, matches });
    } catch {
      results.push({ path, matches: false, error: "request_or_body_failed" });
    } finally {
      try {
        if (reader) await reader.cancel();
        else await response?.body?.cancel();
      } catch {
        /* Diagnosis must not break unrelated Cron jobs. */
      }
      reader?.releaseLock();
    }
  }
  const result = { status: results.every((r) => r.matches) ? "reachable" : "blocked", results };
  console.log("home-featured-confirmation-access", JSON.stringify(result));
  return result;
}
