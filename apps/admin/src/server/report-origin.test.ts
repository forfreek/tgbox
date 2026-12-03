import { expect, test } from "vitest";
import { isReportAdminWrite } from "./report-origin.ts";

test.each([
  ["https://admin.example", "application/json", true],
  ["https://admin.example", "application/json; charset=utf-8", true],
  ["https://other.example", "application/json", false],
  ["null", "application/json", false],
  ["", "application/json", false],
  ["https://admin.example", "text/plain", false],
])("admin report write: %s / %s", (origin, contentType, accepted) => {
  expect(
    isReportAdminWrite(
      new Request("https://admin.example/_serverFn/report", {
        method: "POST",
        headers: { origin, "content-type": contentType },
      }),
    ),
  ).toBe(accepted);
});
