"use client";

import { useEffect, useState } from "react";

export function DesktopClock() {
  const [clock, setClock] = useState("Zeus / portfolio");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      clearTimeout(timer);
      setClock(new Date().toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }));
      timer = setTimeout(tick, 60000 - Date.now() % 60000 + 25);
    };
    const onVisibility = () => { if (!document.hidden) tick(); else clearTimeout(timer); };
    tick(); document.addEventListener("visibilitychange", onVisibility);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);
  return <time suppressHydrationWarning>{clock}</time>;
}
