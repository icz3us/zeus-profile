"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { APP_IDS, DEFAULT_PREFERENCES, type AppId, type AppWindow, type Bounds, type Preferences } from "./types";

const WINDOW_KEY = "zeus.desktop.windows.v1";
const PREF_KEY = "zeus.desktop.preferences.v1";
export function constrain(bounds: Bounds): Bounds {
  // Mobile uses a separate full-screen layout. Do not overwrite desktop geometry.
  if (window.innerWidth < 768) return bounds;
  const width = Math.max(320, Math.min(bounds.width, window.innerWidth - 24));
  const height = Math.max(240, Math.min(bounds.height, window.innerHeight - 132));
  return { width, height, x: Math.max(12, Math.min(bounds.x, window.innerWidth - width - 12)), y: Math.max(44, Math.min(bounds.y, window.innerHeight - height - 88)) };
}
function initialWindows(): AppWindow[] {
  return APP_IDS.map((id, i) => ({ id, bounds: { x: 130 + i * 26, y: 100 + i * 24, width: id === "projects" ? 1040 : id === "terminal" ? 720 : 880, height: id === "projects" ? 620 : 570 }, open: id === "profile", minimized: false, maximized: false, z: i + 1 }));
}
export function useDesktop() {
  const [windows, setWindows] = useState<AppWindow[]>(initialWindows);
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);
  const [systemDark, setSystemDark] = useState(true);
  const layer = useRef(10);
  const [storageWarning, setStorageWarning] = useState("");

  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(media.matches);
    update(); media.addEventListener("change", update);
    // Restore browser-owned preferences after hydration without blocking the first render.
    const restore = setTimeout(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(WINDOW_KEY) || "null");
      const prefs = JSON.parse(localStorage.getItem(PREF_KEY) || "null");
      if (saved && typeof saved === "object") {
        setWindows(initialWindows().map((item, i) => {
          const b = saved[item.id];
          const bounds = b && [b.x, b.y, b.width, b.height].every(n => typeof n === "number" && Number.isFinite(n)) ? b : { ...item.bounds, x: (innerWidth - Math.min(item.bounds.width, innerWidth - 80)) / 2 + i * 20, y: Math.max(64, (innerHeight - 650) / 2) + i * 20 };
          return { ...item, bounds: constrain(bounds) };
        }));
      } else {
        setWindows(initialWindows().map((item, i) => ({ ...item, bounds: constrain({ ...item.bounds, x: (innerWidth - Math.min(item.bounds.width, innerWidth - 80)) / 2 + i * 20, y: Math.max(75, (innerHeight - 600) / 2) + i * 20 }) })));
      }
      if (prefs && typeof prefs === "object") setPreferences({
        appearance: ["dark", "light", "system"].includes(prefs.appearance) ? prefs.appearance : "dark",
        wallpaper: ["contour", "grid", "plain"].includes(prefs.wallpaper) ? prefs.wallpaper : "contour",
        scheme: ["blue", "amber", "mono"].includes(prefs.scheme) ? prefs.scheme : "blue",
        animations: typeof prefs.animations === "boolean" ? prefs.animations : true,
        icons: typeof prefs.icons === "boolean" ? prefs.icons : true,
      });
    } catch { setStorageWarning("Preferences couldn’t be loaded. This session still works normally."); }
    setReady(true);
    }, 0);
    const resize = () => setWindows(current => current.map(item => ({ ...item, bounds: constrain(item.bounds) })));
    window.addEventListener("resize", resize);
    return () => { clearTimeout(restore); media.removeEventListener("change", update); window.removeEventListener("resize", resize); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(preferences));
    } catch { /* Private browsing or quota restrictions must not break the desktop. */ }
  }, [preferences, ready]);

  const serializedBounds = JSON.stringify(Object.fromEntries(windows.map(item => [item.id, item.bounds])));
  useEffect(() => {
    if (!ready) return;
    const persist = () => {
      try { localStorage.setItem(WINDOW_KEY, serializedBounds); } catch { /* Storage is optional. */ }
    };
    // Drag/resize updates may arrive every frame. Store the final geometry after
    // a short idle period, and flush it synchronously when leaving the page.
    const timer = setTimeout(persist, 180);
    window.addEventListener("pagehide", persist);
    return () => { clearTimeout(timer); window.removeEventListener("pagehide", persist); };
  }, [serializedBounds, ready]);

  const updateWindow = useCallback((id: AppId, patch: Partial<AppWindow>) => setWindows(current => current.map(item => item.id === id ? { ...item, ...patch } : item)), []);
  const focus = useCallback((id: AppId) => { const z = ++layer.current; setWindows(current => current.map(item => item.id === id ? { ...item, z } : item)); }, []);
  const open = useCallback((id: AppId) => { const z = ++layer.current; setWindows(current => current.map(item => item.id === id ? { ...item, open: true, minimized: false, z } : item)); }, []);
  const close = useCallback((id: AppId) => setWindows(current => current.map(item => item.id === id
    ? { ...item, open: false, minimized: false }
    : innerWidth < 768 && item.open ? { ...item, minimized: true } : item)), []);
  const resetPositions = useCallback(() => setWindows(initialWindows().map((item, i) => ({ ...item, bounds: constrain({ ...item.bounds, x: 90 + i * 30, y: 85 + i * 25 }) }))), []);
  const visible = windows.filter(item => item.open && !item.minimized);
  const active = visible.toSorted((a, b) => b.z - a.z)[0]?.id;
  const theme = preferences.appearance === "system" ? (systemDark ? "dark" : "light") : preferences.appearance;
  return { windows, preferences, setPreferences, updateWindow, focus, open, close, active, theme, ready, resetPositions, storageWarning };
}
