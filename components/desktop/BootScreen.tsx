"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export function BootScreen({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const completed = useRef(false);
  const motion = useRef(true);

  const finish = useCallback(() => {
    if (completed.current) return;
    completed.current = true;
    setLeaving(true);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setVisible(false), motion.current ? 260 : 0);
    return () => clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    let cancelled = false;
    let minimumTimer: ReturnType<typeof setTimeout>;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    try {
      const preferences = JSON.parse(localStorage.getItem("zeus.desktop.preferences.v1") || "null");
      motion.current = !reduced.matches && preferences?.animations !== false;
    } catch { motion.current = !reduced.matches; }
    if (screen.current) screen.current.dataset.motion = motion.current ? "on" : "off";

    let pageLoaded: (() => void) | undefined;
    const pageReady = new Promise<void>(resolve => {
      if (document.readyState === "complete") resolve();
      else { pageLoaded = () => resolve(); window.addEventListener("load", pageLoaded, { once: true }); }
    });
    const minimum = new Promise<void>(resolve => { minimumTimer = setTimeout(resolve, 1100); });
    const fontsReady = document.fonts.ready.catch(() => {});

    // Wait for actual page/font readiness, with a short brand beat rather than
    // fabricated percentages. Never trap visitors if a resource stalls.
    Promise.all([pageReady, fontsReady, minimum]).then(() => { if (!cancelled) finish(); });
    const fallback = setTimeout(finish, 5500);
    return () => {
      cancelled = true;
      clearTimeout(minimumTimer); clearTimeout(fallback);
      if (pageLoaded) window.removeEventListener("load", pageLoaded);
    };
  }, [finish]);

  useEffect(() => {
    if (!visible) content.current?.querySelector<HTMLElement>(".desktop-window.is-active")?.focus({ preventScroll: true });
  }, [visible]);

  return <>
    {visible && <div ref={screen} role="main" aria-label="Starting Zeus OS" className={`boot-screen${leaving ? " boot-leaving" : ""}`}>
      <div className="boot-corner"><span>ZEUS OS</span><span>PERSONAL WORKSPACE</span></div>
      <div className="boot-center" role="status" aria-live="polite" aria-atomic="true">
        <div className="boot-mark" aria-hidden="true">z<span>.</span></div>
        <div className={`boot-progress${leaving ? " boot-ready" : ""}`} aria-hidden="true"><span/></div>
        <p>{leaving ? "Welcome to your workspace." : "Preparing your workspace…"}</p>
        <span className="boot-session">zeus@portfolio <span>/</span> starting session</span>
      </div>
      <div className="boot-footer"><a href="/readme">Read portfolio instead</a><button type="button" onClick={finish}>Skip intro <span aria-hidden="true">↵</span></button></div>
    </div>}
    <div ref={content} inert={visible} aria-hidden={visible ? true : undefined}>{children}</div>
  </>;
}
