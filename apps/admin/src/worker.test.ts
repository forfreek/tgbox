import { expect, test, vi } from "vitest";

const fetchHandler = vi.hoisted(() => vi.fn(async () => new Response("existing admin")));
vi.mock("@tanstack/react-start/server-entry", () => ({ default: { fetch: fetchHandler } }));
type Refresh = typeof import("@tgbox/search-analytics")["refreshSearchPublication"];
const refresh = vi.hoisted(() =>
  vi.fn<Refresh>(async () => ({ status: "succeeded", processed: 0, published: false })),
);
vi.mock("@tgbox/search-analytics", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tgbox/search-analytics")>()),
  refreshSearchPublication: refresh,
}));

import worker from "./worker.ts";

const confirmation = vi.hoisted(() => vi.fn(async () => ({ status: "disabled" })));
vi.mock("./server/home-featured-confirmation.ts", () => ({ confirmAdminFeatured: confirmation }));
test("confirmation has a separate default-off gate on existing Cron", () => {
  const waitUntil = vi.fn();
  const env = { HOME_FEATURED_CONFIRM_ENABLED: "1", SEARCH_JOBS_ENABLED: "0" };
  confirmation.mockClear();
  Reflect.apply(worker.scheduled, worker, [{ cron: "*/5 * * * *" }, env, { waitUntil }]);
  expect(confirmation).toHaveBeenCalledExactlyOnceWith(env);
  confirmation.mockClear();
  Reflect.apply(worker.scheduled, worker, [{ cron: "5 16 * * *" }, env, { waitUntil }]);
  Reflect.apply(worker.scheduled, worker, [
    { cron: "*/5 * * * *" },
    { ...env, HOME_FEATURED_CONFIRM_ENABLED: "0" },
    { waitUntil },
  ]);
  expect(confirmation).not.toHaveBeenCalled();
});

const featured = vi.hoisted(() => vi.fn(async () => ({ status: "disabled" as const })));
vi.mock("./server/home-featured-publication.ts", () => ({ refreshAdminFeatured: featured }));
const accessProbe = vi.hoisted(() => vi.fn(async () => ({ status: "reachable" as const })));
vi.mock("./server/home-featured-access-probe.ts", () => ({
  probeFeaturedConfirmationAccess: accessProbe,
}));

test("read-only access diagnosis has a separate default-off gate on the existing five-minute Cron", () => {
  const waitUntil = vi.fn();
  const env = {
    HOME_FEATURED_CONFIRM_PROBE_ENABLED: "1",
    HOME_FEATURED_JOBS_ENABLED: "0",
    SEARCH_JOBS_ENABLED: "0",
  };
  accessProbe.mockClear();
  Reflect.apply(worker.scheduled, worker, [{ cron: "*/5 * * * *" }, env, { waitUntil }]);
  expect(accessProbe).toHaveBeenCalledExactlyOnceWith(env);
  expect(waitUntil).toHaveBeenCalledTimes(1);
  accessProbe.mockClear();
  waitUntil.mockClear();
  Reflect.apply(worker.scheduled, worker, [{ cron: "5 16 * * *" }, env, { waitUntil }]);
  Reflect.apply(worker.scheduled, worker, [
    { cron: "*/5 * * * *" },
    { ...env, HOME_FEATURED_CONFIRM_PROBE_ENABLED: "0" },
    { waitUntil },
  ]);
  expect(accessProbe).not.toHaveBeenCalled();
  expect(waitUntil).not.toHaveBeenCalled();
});

test("featured cron has an independent gate and attaches its job even when search is disabled", async () => {
  featured.mockClear();
  const waitUntil = vi.fn();
  const env = { HOME_FEATURED_JOBS_ENABLED: "1", SEARCH_JOBS_ENABLED: "0" };
  Reflect.apply(worker.scheduled, worker, [{ cron: "*/5 * * * *" }, env, { waitUntil }]);
  expect(featured).toHaveBeenCalledWith(env, "cron");
  expect(waitUntil).toHaveBeenCalledTimes(1);
  featured.mockClear();
  waitUntil.mockClear();
  Reflect.apply(worker.scheduled, worker, [
    { cron: "*/5 * * * *" },
    { ...env, HOME_FEATURED_JOBS_ENABLED: "0" },
    { waitUntil },
  ]);
  expect(featured).not.toHaveBeenCalled();
  expect(waitUntil).not.toHaveBeenCalled();
});

test("wrapper preserves existing fetch and leaves disabled or unrelated scheduled invocations inert", async () => {
  const request = new Request("https://admin.test/");
  expect(await (await worker.fetch(request)).text()).toBe("existing admin");
  expect(fetchHandler).toHaveBeenCalledWith(request);
  // Minimal boundary fixture: schedule checks the deployment gate before touching resources.
  const waitUntil = vi.fn();
  const env = { SEARCH_JOBS_ENABLED: "0" };
  const schedule = worker.scheduled;
  expect(typeof schedule).toBe("function");
  // Invoke the exported handler through a structural, minimal fixture only for the disabled path.
  Reflect.apply(schedule, worker, [{ cron: "5 16 * * *" }, env, { waitUntil }]);
  Reflect.apply(schedule, worker, [
    { cron: "* * * * *" },
    { SEARCH_JOBS_ENABLED: "1" },
    { waitUntil },
  ]);
  expect(waitUntil).not.toHaveBeenCalled();
});

test("enabled daily trigger attaches the shared job and supplies the bounded core recommendation query", async () => {
  refresh.mockClear();
  const waitUntil = vi.fn();
  const bind = vi.fn(() => ({ all: async () => ({ results: [{ title: "可信资源" }] }) }));
  const prepare = vi.fn((_sql: string) => ({ bind }));
  Reflect.apply(worker.scheduled, worker, [
    { cron: "5 16 * * *" },
    { SEARCH_JOBS_ENABLED: "1", ANALYTICS_DB: {}, PUBLIC_CACHE: {}, DB: { prepare } },
    { waitUntil },
  ]);
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(waitUntil).toHaveBeenCalledTimes(1);
  const call = refresh.mock.calls[0];
  if (!call) throw new Error("Shared job not invoked");
  expect(call[1]).toBe("cron");
  expect(await call[0].recommended()).toEqual(["可信资源"]);
  expect(prepare.mock.calls[0]?.[0]).toContain("e.status='approved'");
  expect(bind).toHaveBeenCalledWith(30);
  await waitUntil.mock.calls[0]?.[0];
});

test("confirmation finishes before the same Cron publishes recommendations", async () => {
  let release!: () => void;
  confirmation.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        release = () => resolve({ status: "disabled" });
      }),
  );
  featured.mockClear();
  const tasks: Promise<unknown>[] = [];
  const env = {
    HOME_FEATURED_CONFIRM_ENABLED: "1",
    HOME_FEATURED_JOBS_ENABLED: "1",
    SEARCH_JOBS_ENABLED: "0",
  };
  Reflect.apply(worker.scheduled, worker, [
    { cron: "*/5 * * * *" },
    env,
    { waitUntil: (p: Promise<unknown>) => tasks.push(p) },
  ]);
  expect(featured).not.toHaveBeenCalled();
  release();
  await Promise.all(tasks);
  expect(featured).toHaveBeenCalledExactlyOnceWith(env, "cron");
});

test("a failed confirmation still refreshes the current safe recommendation package", async () => {
  confirmation.mockRejectedValueOnce(new Error("temporary confirmation failure"));
  featured.mockClear();
  const tasks: Promise<unknown>[] = [];
  const env = {
    HOME_FEATURED_CONFIRM_ENABLED: "1",
    HOME_FEATURED_JOBS_ENABLED: "1",
    SEARCH_JOBS_ENABLED: "0",
  };
  Reflect.apply(worker.scheduled, worker, [
    { cron: "*/5 * * * *" },
    env,
    { waitUntil: (p: Promise<unknown>) => tasks.push(p) },
  ]);
  await expect(Promise.all(tasks)).rejects.toThrow("temporary confirmation failure");
  expect(featured).toHaveBeenCalledExactlyOnceWith(env, "cron");
});
