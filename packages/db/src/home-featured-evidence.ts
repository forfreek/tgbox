/** Stable serialization shared by the trusted uploader and future Cron verifier. */
export function featuredProjectionText(rows: Record<string, unknown>[]) {
  return JSON.stringify(
    rows
      .map((r) => ({
        locale: r.locale,
        entry_id: r.entry_id,
        username: r.username,
        kind: r.kind,
        card_json: r.card_json,
      }))
      .sort((a, b) =>
        a.locale === b.locale
          ? Number(a.entry_id) - Number(b.entry_id)
          : String(a.locale) < String(b.locale)
            ? -1
            : 1,
      ),
  );
}
