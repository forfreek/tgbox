/** Continuous transform marquee; the server owns content, this module only manages motion. */
const modulo = (value: number, size: number) => ((value % size) + size) % size;

function setupFeatured(section: HTMLElement): () => void {
  const validUntil = Number(section.dataset.featuredValidUntil);
  if (!Number.isSafeInteger(validUntil) || validUntil <= Date.now()) {
    section.hidden = true;
    return () => undefined;
  }
  const events = new AbortController();
  const { signal } = events;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 639px)");
  const toggle = section.querySelector<HTMLButtonElement>("[data-featured-toggle]");
  const desktop = (section.dataset.featuredSpeedDesktop ?? "").split(",").map(Number);
  const small = (section.dataset.featuredSpeedMobile ?? "").split(",").map(Number);
  const delay = Number(section.dataset.featuredResumeDelay);
  const supported = typeof Element.prototype.animate === "function";
  const settingsValid =
    desktop.length === 2 &&
    small.length === 2 &&
    desktop.every((v) => v >= 5 && v <= 100) &&
    small.every((v) => v >= 5 && v <= 60) &&
    Number.isSafeInteger(delay) &&
    delay >= 500 &&
    delay <= 10_000;
  let manual = section.dataset.featuredPaused === "true";
  let inView = false;
  let disposed = false;
  let expiry: ReturnType<typeof setTimeout>;
  const rows: Array<{ rebuild(): void; sync(): void; destroy(): void }> = [];

  function sync() {
    for (const row of rows) row.sync();
    if (toggle) {
      toggle.hidden = !supported || !settingsValid || reduced.matches;
      toggle.textContent = (manual ? toggle.dataset.resume : toggle.dataset.pause) ?? "";
    }
  }
  function checkExpiry() {
    if (Date.now() >= validUntil) {
      section.hidden = true;
      destroy();
      return false;
    }
    return true;
  }
  function armExpiry() {
    clearTimeout(expiry);
    if (checkExpiry()) expiry = setTimeout(armExpiry, Math.min(validUntil - Date.now(), 60_000));
  }

  if (supported && settingsValid) {
    for (const original of section.querySelectorAll<HTMLUListElement>("[data-featured-row]")) {
      const beltNode = original.parentElement;
      const index = Number(original.dataset.featuredRow);
      if (!beltNode?.parentElement || (index !== 0 && index !== 1)) continue;
      const belt: HTMLElement = beltNode;
      const viewport: HTMLElement = beltNode.parentElement;
      let animation: Animation | undefined;
      let period = 0;
      let duration = 0;
      let hover = false;
      let focus = false;
      let cooling = false;
      let resume: ReturnType<typeof setTimeout> | undefined;
      let suppressClick = false;
      let imagesReady = false;
      let gesture:
        | { id: number; x: number; y: number; offset: number; axis: "x" | "y" | null }
        | undefined;
      const clones: HTMLElement[] = [];
      function offset() {
        const phase = duration
          ? modulo(Number(animation?.currentTime ?? 0), duration) / duration
          : 0;
        return index === 0 ? -phase * period : (phase - 1) * period;
      }
      function seek(x: number) {
        if (!animation || !period) return;
        const phase = modulo(-x, period) / period || 0.00000001;
        animation.currentTime = (index === 0 ? phase : 1 - phase) * duration;
      }
      function syncRow() {
        if (!animation) return;
        if (
          manual ||
          hover ||
          focus ||
          gesture ||
          cooling ||
          !inView ||
          document.hidden ||
          disposed
        )
          animation.pause();
        else animation.play();
      }
      function clearMotion() {
        animation?.cancel();
        animation = undefined;
        for (const clone of clones) clone.remove();
        clones.length = 0;
        delete viewport.dataset.moving;
      }
      function rebuild() {
        if (gesture) finishPointer({ pointerId: gesture.id });
        const phase = period ? modulo(-offset(), period) / period : 0;
        clearMotion();
        if (disposed || reduced.matches || !imagesReady) return;
        period = original.getBoundingClientRect().width;
        if (!period || !viewport.clientWidth) return;
        // Every group includes its trailing gap, so the wrap has exactly the same spacing.
        const count = Math.ceil(viewport.clientWidth / period) + 1;
        for (let i = 0; i < count; i++) {
          const clone = original.cloneNode(true) as HTMLUListElement;
          clone.removeAttribute("data-featured-row");
          clone.dataset.featuredClone = "";
          clone.setAttribute("aria-hidden", "true");
          clone.removeAttribute("id");
          for (const element of clone.querySelectorAll<HTMLElement>(
            "[id], a, button, [tabindex]",
          )) {
            element.removeAttribute("id");
            element.tabIndex = -1;
          }
          clones.push(clone);
          belt.appendChild(clone);
        }
        duration = (period / ((mobile.matches ? small : desktop)[index] ?? 1)) * 1000;
        viewport.scrollLeft = 0;
        viewport.dataset.moving = "";
        animation = belt.animate(
          index === 0
            ? [{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${-period}px,0,0)` }]
            : [{ transform: `translate3d(${-period}px,0,0)` }, { transform: "translate3d(0,0,0)" }],
          { duration, iterations: Number.POSITIVE_INFINITY, easing: "linear" },
        );
        animation.pause();
        seek(-phase * period);
        syncRow();
      }
      function finishPointer(event: Pick<PointerEvent, "pointerId">) {
        if (!gesture || event.pointerId !== gesture.id) return;
        const id = gesture.id;
        gesture = undefined;
        if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
        cooling = true;
        clearTimeout(resume);
        resume = setTimeout(() => {
          cooling = false;
          syncRow();
        }, delay);
        syncRow();
      }
      viewport.addEventListener(
        "pointerenter",
        (event) => {
          if (event.pointerType === "mouse") {
            hover = true;
            syncRow();
          }
        },
        { signal },
      );
      viewport.addEventListener(
        "pointerleave",
        (event) => {
          if (event.pointerType === "mouse") {
            hover = false;
            syncRow();
          }
        },
        { signal },
      );
      viewport.addEventListener(
        "focusin",
        (event) => {
          focus = event.target instanceof HTMLElement && event.target.matches(":focus-visible");
          syncRow();
          if (!animation || !(event.target instanceof HTMLElement)) return;
          // Native focus may scroll overflow:hidden; keep the belt's transform as the only position.
          viewport.scrollLeft = 0;
          const bounds = viewport.getBoundingClientRect();
          const target = event.target.getBoundingClientRect();
          const delta =
            target.left < bounds.left + 4
              ? bounds.left + 4 - target.left
              : target.right > bounds.right - 4
                ? bounds.right - 4 - target.right
                : 0;
          if (delta) seek(Math.min(0, Math.max(-period + 0.001, offset() + delta)));
        },
        { signal },
      );
      viewport.addEventListener(
        "focusout",
        () => {
          queueMicrotask(() => {
            focus = viewport.querySelector(":focus-visible") !== null;
            syncRow();
          });
        },
        { signal },
      );
      viewport.addEventListener(
        "pointerdown",
        (event) => {
          if (!animation || !event.isPrimary || event.button !== 0 || gesture) return;
          clearTimeout(resume);
          cooling = false;
          focus = false;
          suppressClick = false;
          gesture = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            offset: offset(),
            axis: null,
          };
          syncRow();
        },
        { signal },
      );
      viewport.addEventListener(
        "keydown",
        () => {
          focus = true;
          syncRow();
        },
        { signal },
      );
      viewport.addEventListener(
        "pointermove",
        (event) => {
          if (!gesture || event.pointerId !== gesture.id) return;
          const dx = event.clientX - gesture.x;
          const dy = event.clientY - gesture.y;
          if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= 8) {
            gesture.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
            suppressClick = true;
            if (gesture.axis === "x") viewport.setPointerCapture(event.pointerId);
          }
          if (gesture.axis === "x") {
            if (event.cancelable) event.preventDefault();
            seek(gesture.offset + dx);
          }
        },
        { signal },
      );
      viewport.addEventListener("pointerup", finishPointer, { signal });
      viewport.addEventListener("pointercancel", finishPointer, { signal });
      viewport.addEventListener(
        "lostpointercapture",
        (event) => {
          // Touch implicitly captures the anchor first; transferring it to the viewport bubbles
          // a loss event from that anchor. Only losing this viewport's capture ends our drag.
          if (event.target === viewport) finishPointer(event);
        },
        { signal },
      );
      window.addEventListener("pointerup", finishPointer, { signal });
      window.addEventListener("pointercancel", finishPointer, { signal });
      window.addEventListener(
        "blur",
        () => {
          if (gesture) finishPointer({ pointerId: gesture.id });
        },
        { signal },
      );
      viewport.addEventListener(
        "click",
        (event) => {
          if (suppressClick && event.detail !== 0) {
            event.preventDefault();
            event.stopPropagation();
            suppressClick = false;
          }
        },
        { signal, capture: true },
      );
      viewport.addEventListener("dragstart", (event) => event.preventDefault(), { signal });
      const resize = new ResizeObserver(rebuild);
      resize.observe(viewport);
      rows.push({
        rebuild,
        sync: syncRow,
        destroy() {
          resize.disconnect();
          clearTimeout(resume);
          if (gesture && viewport.hasPointerCapture(gesture.id))
            viewport.releasePointerCapture(gesture.id);
          gesture = undefined;
          clearMotion();
        },
      });
      // Load each source image before motion starts; clones reuse those same loaded URLs.
      const images = Array.from(original.querySelectorAll("img"));
      Promise.all(
        images.map((image) => {
          image.loading = "eager";
          return image.decode().catch(() => undefined);
        }),
      ).then(() => {
        imagesReady = true;
        rebuild();
      });
    }
  }
  const intersection = new IntersectionObserver((entries) => {
    inView = entries.some((entry) => entry.isIntersecting);
    if (checkExpiry()) sync();
  });
  intersection.observe(section);
  toggle?.addEventListener(
    "click",
    () => {
      manual = !manual;
      section.dataset.featuredPaused = String(manual);
      sync();
    },
    { signal },
  );
  reduced.addEventListener(
    "change",
    () => {
      for (const row of rows) row.rebuild();
      sync();
    },
    { signal },
  );
  mobile.addEventListener(
    "change",
    () => {
      for (const row of rows) row.rebuild();
    },
    { signal },
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      if (checkExpiry()) sync();
    },
    { signal },
  );
  window.addEventListener(
    "pageshow",
    () => {
      if (checkExpiry()) sync();
    },
    { signal },
  );
  function destroy() {
    if (disposed) return;
    disposed = true;
    events.abort();
    clearTimeout(expiry);
    intersection.disconnect();
    removal.disconnect();
    for (const row of rows) row.destroy();
  }
  const removal = new MutationObserver(() => {
    if (!section.isConnected) destroy();
  });
  if (section.parentElement) removal.observe(section.parentElement, { childList: true });
  armExpiry();
  sync();
  return destroy;
}

let cleanup: (() => void) | undefined;
function init() {
  cleanup?.();
  const disposers = Array.from(
    document.querySelectorAll<HTMLElement>("[data-home-featured]:not([hidden])"),
    setupFeatured,
  );
  cleanup = () => {
    for (const dispose of disposers) dispose();
  };
}
document.addEventListener("astro:page-load", init);
document.addEventListener("astro:before-swap", () => cleanup?.());
window.addEventListener("pagehide", () => cleanup?.());
window.addEventListener("pageshow", init);
init();
