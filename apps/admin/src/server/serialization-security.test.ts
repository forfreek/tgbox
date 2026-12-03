import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "vitest";

// Resolve exactly the serializer used by the installed server-function transport.
const appRequire = createRequire(import.meta.url);
const startRequire = createRequire(appRequire.resolve("@tanstack/react-start/package.json"));
const coreRequire = createRequire(startRequire.resolve("@tanstack/start-server-core/package.json"));
const { fromJSON, toJSON, serialize } = coreRequire("seroval");

test("transport decoder rejects object-shaped array nodes before allocation", () => {
  for (const length of [4, "4", -1]) {
    const payload = toJSON([1]);
    payload.t.a = { length, 0: { t: 0, s: 1 } };
    assert.throws(() => fromJSON(payload));
  }
  assert.deepEqual(fromJSON(toJSON({ items: [1, "normal"], active: true })), {
    items: [1, "normal"],
    active: true,
  });
});

test("serialized RegExp cannot terminate an HTML script element", () => {
  const output = serialize(/<\/script><script>SECURITY_MARKER/);
  assert.ok(!output.includes("</script>"));
  assert.ok(output.includes("\\x3C"));
});

test("typed array constructor data cannot become executable serializer output", () => {
  const value = new Uint8Array([1, 2]);
  Object.defineProperty(value, "constructor", { value: { name: "SECURITY_MARKER()" } });
  const output = serialize(value);
  assert.ok(!output.includes("SECURITY_MARKER"));
  assert.ok(output.includes("Uint8Array"));
});
