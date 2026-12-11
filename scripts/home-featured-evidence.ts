// Build tooling only. NUL-delimited validated paths for tar; no credentials or remote writes.
import { readFile, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { manifestEvidenceFiles } from "./lib/featured-manifest.ts";

const { values } = parseArgs({
  options: {
    manifest: { type: "string" },
    out: { type: "string" },
  },
});
if (!values.manifest || !values.out) throw new Error("Specify --manifest and --out");
const files = manifestEvidenceFiles(JSON.parse(await readFile(values.manifest, "utf8")));
await writeFile(values.out, `${files.join("\0")}\0`);
