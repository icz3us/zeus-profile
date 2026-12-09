import type { AppId } from "./types";
import { readWindowSnapshot } from "./windowSnapshot";

interface Transition { finished: Promise<void>; cancel: () => void }
const smooth = (value: number) => { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, progress: number) => a + (b - a) * progress;

/**
 * A DOM-slice mesh approximates the macOS Genie deformation without screenshots,
 * canvas rasterization, external libraries, or changing the live React tree.
 * Each band follows the same continuous curve into its own dock icon.
 */
export function genieTransition(source: HTMLElement, app: AppId, reverse = false): Transition {
  const desktop = source.closest<HTMLElement>(".zeus-desktop");
  const dockIcon = desktop?.querySelector<HTMLElement>(`.dock .icon-${app}`);
  const noMotion = !desktop || desktop.classList.contains("no-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches || innerWidth < 768;
  if (noMotion || !dockIcon) return { finished: Promise.resolve(), cancel: () => {} };

  const from = source.getBoundingClientRect();
  const to = dockIcon.getBoundingClientRect();
  const centerX = from.x + from.width / 2;
  const targetX = to.x + to.width / 2;
  const ratio = Math.min(.13, to.width * .6 / from.width);
  const bands = 40;
  const animations: Animation[] = [];
  const layer = document.createElement("div");
  layer.className = "genie-layer";
  layer.dataset.app = app;
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;
  const snapshot = readWindowSnapshot(source);
  const fragment = document.createDocumentFragment();
  const scheduled: { band: HTMLElement; frames: Keyframe[] }[] = [];

  const mapY = (row: number, progress: number) => {
    const travel = smooth((progress - .15 + row * .15) / .85);
    return mix(from.y + row * from.height, to.y + to.height * (.45 + row * .08), travel);
  };

  for (let index = 0; index < bands; index++) {
    const row = index / bands;
    const nextRow = (index + 1) / bands;
    const start = row * from.height;
    const height = from.height / bands;
    const band = document.createElement("div");
    band.className = "genie-band";
    Object.assign(band.style, { left: `${from.x}px`, top: `${from.y + start}px`, width: `${from.width}px`, height: `${height + .6}px` });

    const clone = snapshot.band(from.y + start, from.y + start + height);
    clone.classList.remove("is-maximized", "is-closing", "is-minimizing");
    clone.removeAttribute("id");
    clone.removeAttribute("tabindex");
    Object.assign(clone.style, {
      position: "absolute", left: "0px", top: `${-start}px`, width: `${from.width}px`, height: `${from.height}px`,
      animation: "none", transition: "none", transform: "none", boxShadow: "none", opacity: "1", pointerEvents: "none",
    });
    band.appendChild(clone);
    fragment.appendChild(band);

    const frames: Keyframe[] = Array.from({ length: 41 }, (_, step) => {
      const progress = step / 40;
      const neck = smooth((progress - .2 * (1 - row)) / .66);
      const nextNeck = smooth((progress - .2 * (1 - nextRow)) / .66);
      const x = (targetX - centerX) * neck;
      const nextX = (targetX - centerX) * nextNeck;
      const y = mapY(row, progress) - (from.y + start);
      const scaleX = mix(1, ratio, neck);
      const nextScaleX = mix(1, ratio, nextNeck);
      const scaleY = Math.max(.02, (mapY(nextRow, progress) - mapY(row, progress)) / height);
      const inset = Math.max(0, (1 - nextScaleX / scaleX) * 50);
      // Shear and taper each band's bottom edge to meet the next band's top.
      // This removes the staircase silhouette of simple rectangular DOM slices.
      return {
        offset: progress,
        transform: `translate(${x}px, ${y}px) matrix(${scaleX}, 0, ${(nextX - x) / height}, ${scaleY}, 0, 0)`,
        clipPath: `polygon(0% 0%, 100% 0%, ${100 - inset}% 100%, ${inset}% 100%)`,
        opacity: progress > .94 ? (1 - progress) / .06 : 1,
      };
    });
    if (reverse) frames.reverse().forEach((frame, step) => { frame.offset = step / 40; });
    scheduled.push({ band, frames });
  }

  layer.appendChild(fragment);
  desktop.appendChild(layer);
  snapshot.restoreScroll();

  const previousOpacity = source.style.opacity;
  const previousPointerEvents = source.style.pointerEvents;
  source.style.opacity = "0";
  source.style.pointerEvents = "none";
  source.inert = true;
  // All bands start together, after the single DOM insertion and scroll phase.
  for (const { band, frames } of scheduled) {
    const animation = band.animate(frames, { duration: 680, easing: "linear", fill: "both" });
    animations.push(animation);
  }
  scheduled.length = 0;
  const releaseMesh = () => {
    for (const animation of animations) animation.cancel();
    animations.length = 0;
    layer.replaceChildren();
    layer.remove();
  };
  let disposed = false;
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    releaseMesh();
    source.style.opacity = previousOpacity;
    source.style.pointerEvents = previousPointerEvents;
    source.inert = false;
  };
  // An exit must stay hidden until React commits minimized/closed. Restoring
  // opacity here used to flash the full-size window between Genie and hiding.
  const finished = Promise.all(animations.map(animation => animation.finished.catch(() => {}))).then(() => {
    if (reverse) cleanup();
    else releaseMesh();
  });
  return { finished, cancel: () => { animations.forEach(animation => animation.cancel()); cleanup(); } };
}
