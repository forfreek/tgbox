import { readFile, rm } from "node:fs/promises";
import { manualIntroGateQuery } from "../../packages/db/src/manual-intro.ts";
import { ManualIntroGate } from "../../packages/shared/src/ai-summary-public.ts";

/** Keyset pages bound the D1 response. Only the whitelisted decision crosses into the build. */
export function readManualIntroGates(query: (sql: string) => string) {
  const gates: ManualIntroGate[] = [];
  const limit = 1000;
  let cursor = 0;
  for (;;) {
    const response = JSON.parse(
      query(`${manualIntroGateQuery} AND p.entry_id>${cursor} ORDER BY p.entry_id LIMIT ${limit}`),
    );
    if (!Array.isArray(response) || response.length !== 1 || response[0]?.success !== true)
      throw new Error("Manual publication check failed");
    const page = ManualIntroGate.array().max(limit).parse(response[0].results);
    for (const gate of page) {
      if (gate.entry_id <= cursor) throw new Error("Unordered manual publication page");
      gates.push(gate);
      cursor = gate.entry_id;
    }
    if (page.length < limit) return gates;
  }
}

/** A republish can reuse a fingerprint, so compare the edit version too. */
export function verifyManualIntroGates(before: ManualIntroGate[], after: ManualIntroGate[]) {
  if (JSON.stringify(before) !== JSON.stringify(after))
    throw new Error("Manual publications changed during build. Rebuild from current data.");
}

/** Optional public-only export. Partial files from failed exports are never consumed. */
export async function optionalSummaryExport(
  file: string,
  exportTable: (file: string) => void,
): Promise<string> {
  try {
    await rm(file, { force: true });
    exportTable(file);
    return await readFile(file, "utf8");
  } catch {
    console.warn("AI summary projection unavailable; using existing summaries");
    return "";
  } finally {
    await rm(file, { force: true }).catch(() => {
      console.warn("Optional AI export cleanup failed; file will not be reused");
    });
  }
}
