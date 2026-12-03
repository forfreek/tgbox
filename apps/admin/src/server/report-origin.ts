/** Report admin mutations are browser RPCs; require an explicit same-origin JSON request. */
export function isReportAdminWrite(request: Request) {
  return (
    request.headers.get("origin") === new URL(request.url).origin &&
    request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase() === "application/json"
  );
}
