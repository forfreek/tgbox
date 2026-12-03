import type { ClientDirective } from "astro";

/** Keep React off ordinary detail views; retain an early press while hydration is in flight. */
const reportDirective: ClientDirective = (load, _options, island) => {
  const button = island.querySelector<HTMLButtonElement>("[data-report-trigger]");
  let started = false;
  const cleanup = () => {
    island.removeEventListener("pointerover", warm, true);
    island.removeEventListener("focusin", warm, true);
    island.removeEventListener("click", press, true);
  };
  const start = async () => {
    if (started) return;
    started = true;
    try {
      const hydrate = await load();
      await hydrate();
      cleanup();
    } catch {
      cleanup();
      if (button) button.disabled = true;
      const fallback = island.querySelector<HTMLAnchorElement>("[data-report-load-fallback]");
      if (fallback) fallback.hidden = false;
    }
  };
  const isTrigger = (event: Event) =>
    event.target instanceof Element && event.target.closest("[data-report-trigger]") === button;
  const warm = (event: Event) => {
    if (isTrigger(event)) void start();
  };
  const press = (event: Event) => {
    if (isTrigger(event)) {
      island.dataset.reportPending = "";
      void start();
    }
  };
  island.addEventListener("pointerover", warm, true);
  island.addEventListener("focusin", warm, true);
  island.addEventListener("click", press, true);
};
export default reportDirective;
