"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Maximize2, Minus, X } from "lucide-react";
import { APPS, type AppId, type AppWindow, type Bounds } from "./types";
import { constrain } from "./useDesktop";
import { genieTransition } from "./genie";

interface Props { window: AppWindow; active: boolean; children: ReactNode; focus: (id: AppId) => void; update: (id: AppId, patch: Partial<AppWindow>) => void; close: (id: AppId) => void }
export function DesktopWindow({ window: win, active, children, focus, update, close }: Props) {
  const windowRef = useRef<HTMLElement>(null);
  const transition = useRef<ReturnType<typeof genieTransition> | null>(null);
  const busy = useRef(false);
  const wasMinimized = useRef(win.minimized);
  const animateFirstOpen = useRef(win.z > 5);
  useLayoutEffect(() => {
    if (!win.minimized && (animateFirstOpen.current || wasMinimized.current) && windowRef.current) {
      transition.current?.cancel();
      transition.current = genieTransition(windowRef.current, win.id, true);
    }
    wasMinimized.current = win.minimized;
    // Prepare/hide the live window before paint on restore. On minimize, React
    // commits the hidden parent before cleanup can reveal the live window again.
    return () => { transition.current?.cancel(); transition.current = null; };
  }, [win.id, win.minimized]);
  useEffect(() => { if (active && !win.minimized && !windowRef.current?.contains(document.activeElement)) windowRef.current?.focus({ preventScroll: true }); }, [active, win.minimized]);
  const gesture = useRef<{ x: number; y: number; bounds: Bounds; direction: string } | null>(null);
  const pendingBounds = useRef<Bounds | null>(null);
  const moveFrame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(moveFrame.current), []);
  const flushBounds = () => {
    moveFrame.current = 0;
    if (pendingBounds.current) { update(win.id, { bounds: pendingBounds.current }); pendingBounds.current = null; }
  };
  const [snap, setSnap] = useState<"left" | "right" | "top" | null>(null);
  const toggleMax = () => update(win.id, { maximized: !win.maximized });
  const begin = (event: PointerEvent<HTMLElement>, direction: string) => {
    if (event.button !== 0 || win.maximized || innerWidth < 768) return;
    if ((event.target as HTMLElement).closest("button")) return;
    event.preventDefault(); focus(win.id);
    gesture.current = { x: event.clientX, y: event.clientY, bounds: win.bounds, direction };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const start = gesture.current; if (!start) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    const b = { ...start.bounds };
    if (start.direction === "move") {
      b.x += dx; b.y += dy;
      setSnap(event.clientY < 46 ? "top" : event.clientX < 22 ? "left" : event.clientX > innerWidth - 22 ? "right" : null);
    } else {
      if (start.direction.includes("e")) b.width += dx;
      if (start.direction.includes("s")) b.height += dy;
      if (start.direction.includes("w")) { b.width -= dx; b.x += dx; }
      if (start.direction.includes("n")) { b.height -= dy; b.y += dy; }
      b.width = Math.max(400, b.width); b.height = Math.max(280, b.height);
    }
    pendingBounds.current = constrain(b);
    if (!moveFrame.current) moveFrame.current = requestAnimationFrame(flushBounds);
  };
  const end = () => {
    if (!gesture.current) return;
    cancelAnimationFrame(moveFrame.current);
    flushBounds();
    gesture.current = null;
    if (snap === "top") update(win.id, { maximized: true });
    if (snap === "left" || snap === "right") update(win.id, { bounds: constrain({ x: snap === "left" ? 12 : innerWidth / 2 + 6, y: 44, width: innerWidth / 2 - 18, height: innerHeight - 140 }) });
    setSnap(null);
  };
  const dismiss = async (minimize: boolean) => {
    if (busy.current) return;
    busy.current = true;
    if (windowRef.current) {
      transition.current?.cancel();
      transition.current = genieTransition(windowRef.current, win.id);
      await transition.current.finished;
    }
    if (minimize) update(win.id, { minimized: true });
    else close(win.id);
    busy.current = false;
  };
  return <>
    {snap && <div className={`snap-preview snap-${snap}`} aria-hidden="true" />}
    <section ref={windowRef} tabIndex={-1} className={`desktop-window window-${win.id}${active ? " is-active" : ""}${win.maximized ? " is-maximized" : ""}`} style={{ left: win.bounds.x, top: win.bounds.y, width: win.bounds.width, height: win.bounds.height, zIndex: win.z }} aria-label={`${APPS[win.id].name} application`} onPointerDownCapture={() => { if (!active) focus(win.id); }}>
      <header className="window-titlebar" onPointerDown={e => begin(e, "move")} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onDoubleClick={e => { if (!(e.target as HTMLElement).closest("button")) toggleMax(); }}>
        <div className="traffic-lights">
          <button className="traffic-close" onClick={() => dismiss(false)} aria-label={`Close ${APPS[win.id].name}`}><X size={9}/></button>
          <button className="traffic-minimize" onClick={() => dismiss(true)} aria-label={`Minimize ${APPS[win.id].name}`}><Minus size={9}/></button>
          <button className="traffic-maximize" onClick={toggleMax} aria-label={`${win.maximized ? "Restore" : "Maximize"} ${APPS[win.id].name}`}><Maximize2 size={8}/></button>
        </div>
        <div className="window-title">{APPS[win.id].name}<span>.app</span></div>
        <span className="titlebar-path">~ / {win.id}</span>
      </header>
      <div className="window-content">{children}</div>
      {["n", "s", "e", "w", "ne", "nw", "se", "sw"].map(direction => <div key={direction} className={`resize-handle resize-${direction}`} aria-hidden="true" onPointerDown={e => begin(e, direction)} onPointerMove={move} onPointerUp={end} onPointerCancel={end}/>)}
    </section>
  </>;
}
