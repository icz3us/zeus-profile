"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, BatteryFull, Check, Command, Maximize2, Moon, Search, Sun, Wifi, X } from "lucide-react";
import { APP_IDS, APPS, type AppId } from "./types";
import { AppIcon } from "./AppIcon";
import { useDesktop } from "./useDesktop";
import { DesktopWindow } from "./Window";
import { ApplicationContent } from "./ApplicationContent";
import { DesktopClock } from "./DesktopClock";
import { DesktopWallpaper } from "./DesktopWallpaper";

export function Desktop() {
  const desktop = useDesktop();
  const { windows, preferences, setPreferences, updateWindow, focus, open, close, active, theme, resetPositions, storageWarning } = desktop;
  const [menu, setMenu] = useState<string | null>(null);
  const [context, setContext] = useState<{ x: number; y: number } | null>(null);
  const [spotlight, setSpotlight] = useState(false);
  const [search, setSearch] = useState("");
  const [searchIndex, setSearchIndex] = useState(0);
  const [help, setHelp] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const appLabel = active ? APPS[active].name : "Desktop";
  const searchResults = APP_IDS.filter(id => `${APPS[id].name} ${APPS[id].subtitle}`.toLowerCase().includes(search.toLowerCase()));
  const launch = useCallback((id: AppId) => { open(id); setMenu(null); setContext(null); setSpotlight(false); }, [open]);
  const minimize = useCallback((id: AppId) => {
    document.querySelector<HTMLButtonElement>(`.windows-layer .window-${id} .traffic-minimize`)?.click();
  }, []);
  const dismiss = useCallback((id: AppId) => {
    document.querySelector<HTMLButtonElement>(`.windows-layer .window-${id} .traffic-close`)?.click();
  }, []);
  const clickDock = (id: AppId) => {
    const app = windows.find(item => item.id === id);
    if (app?.open && !app.minimized && active === id) minimize(id);
    else launch(id);
  };
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (document.querySelector(".boot-screen")) return;
      if ((event.metaKey || event.ctrlKey) && event.code === "Space") { event.preventDefault(); setSpotlight(value => !value); setSearch(""); setSearchIndex(0); }
      if (event.altKey && /^[1-5]$/.test(event.key)) { event.preventDefault(); launch(APP_IDS[Number(event.key) - 1]); }
      if (event.key === "Escape") { setMenu(null); setContext(null); setSpotlight(false); setHelp(false); }
      if (event.altKey && event.key.toLowerCase() === "w" && active) { event.preventDefault(); dismiss(active); }
      if (event.altKey && event.key.toLowerCase() === "m" && active) { event.preventDefault(); minimize(active); }
    };
    window.addEventListener("keydown", keydown); return () => window.removeEventListener("keydown", keydown);
  }, [active, dismiss, launch, minimize]);
  useEffect(() => { if (spotlight) searchRef.current?.focus(); }, [spotlight]);
  useEffect(() => {
    if (!help && !spotlight) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector<HTMLElement>(help ? ".desktop-guide" : ".spotlight");
    if (help) dialog?.querySelector<HTMLButtonElement>("button")?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>("button, input, a[href]"));
      const current = items.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey ? (current <= 0 ? items.length - 1 : current - 1) : (current + 1) % items.length;
      event.preventDefault(); event.stopImmediatePropagation(); items[next]?.focus();
    };
    document.addEventListener("keydown", trap, true);
    return () => { document.removeEventListener("keydown", trap, true); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, [help, spotlight]);
  const dismissMenus = () => { setMenu(null); setContext(null); };
  const toggleTheme = () => setPreferences({ ...preferences, appearance: theme === "dark" ? "light" : "dark" });
  return <main className={`zeus-desktop theme-${theme} wallpaper-${preferences.wallpaper} scheme-${preferences.scheme}${preferences.animations ? "" : " no-motion"}`} onContextMenu={event => {
    if ((event.target as HTMLElement).closest(".desktop-window, .menu-bar, .dock, a, input, textarea")) return;
    event.preventDefault(); setMenu(null); setContext({ x: Math.min(event.clientX, innerWidth - 240), y: Math.min(event.clientY, innerHeight - 250) });
  }}>
    <a className="desktop-skip" href="/readme">Read the accessible portfolio</a>
    <DesktopWallpaper/>
    <header className="menu-bar">
      <div className="menu-left">
        <div className="menu-anchor">
          <button className="system-mark" aria-label="z. — Zeus system menu" aria-expanded={menu === "system"} onClick={() => setMenu(menu === "system" ? null : "system")}>z<span>.</span></button>
          {menu === "system" && <div className="shell-menu">
            <strong>Zeus personal workspace</strong>
            <button onClick={() => launch("profile")}>About this developer</button>
            <button onClick={() => launch("settings")}>System settings…</button><hr/>
            <a href="/readme">Read portfolio as a page <ArrowUpRight size={12}/></a><hr/>
            <button onClick={() => { windows.forEach(item => { if (item.open) updateWindow(item.id, { minimized: true }); }); setMenu(null); }}>Show desktop</button>
          </div>}
        </div>
        <strong className="active-app-name">{appLabel}</strong>
        {["File", "View", "Window", "Help"].map(label => <div className="menu-anchor desktop-menu-item" key={label}>
          <button aria-expanded={menu === label} onClick={() => setMenu(menu === label ? null : label)}>{label}</button>
          {menu === label && <div className="shell-menu">
            {label === "File" && APP_IDS.map(id => <button key={id} onClick={() => launch(id)}>Open {APPS[id].name}<kbd>⌥ {APPS[id].key}</kbd></button>)}
            {label === "View" && <>
              <button onClick={() => { toggleTheme(); setMenu(null); }}>Switch to {theme === "dark" ? "light" : "dark"} appearance</button>
              <button onClick={() => { setPreferences({ ...preferences, icons: !preferences.icons }); setMenu(null); }}>{preferences.icons ? "Hide" : "Show"} desktop shortcuts</button>
              <button onClick={() => { setSpotlight(true); setMenu(null); }}>Search applications <kbd>⌃ Space</kbd></button>
            </>}
            {label === "Window" && <>
              <button onClick={() => { resetPositions(); setMenu(null); }}>Arrange windows</button>
              {active && <>
                <button onClick={() => { minimize(active); setMenu(null); }}>Minimize {APPS[active].name}<kbd>⌥ M</kbd></button>
                <button onClick={() => { updateWindow(active, { maximized: !windows.find(item => item.id === active)?.maximized }); setMenu(null); }}>Maximize / restore</button>
                <button onClick={() => { dismiss(active); setMenu(null); }}>Close window<kbd>⌥ W</kbd></button>
              </>}<hr/>
              {windows.filter(item => item.open).map(item => <button key={item.id} onClick={() => launch(item.id)}>{active === item.id && <Check size={12}/>} {APPS[item.id].name}{item.minimized && <small>minimized</small>}</button>)}
            </>}
            {label === "Help" && <>
              <button onClick={() => { setHelp(true); setMenu(null); }}>Desktop guide</button>
              <button onClick={() => launch("terminal")}>Explore with Terminal</button>
              <a href="/readme">Plain-text portfolio <ArrowUpRight size={12}/></a>
            </>}
          </div>}
        </div>)}
      </div>
      <div className="menu-right">
        <span className="menu-availability"><i className="live-dot"/> Available for projects</span>
        <Wifi size={14} aria-hidden="true"/><BatteryFull className="battery-icon" size={19} aria-hidden="true"/>
        <button aria-label="Search applications" onClick={() => { setSpotlight(true); setSearch(""); }}><Search size={14}/></button>
        <button aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} appearance`} onClick={toggleTheme}>{theme === "dark" ? <Moon size={13}/> : <Sun size={14}/>}</button>
        <DesktopClock/>
      </div>
    </header>
    {(menu || context) && <div className="menu-dismiss" onPointerDown={dismissMenus} aria-hidden="true"/>}
    <div className="desktop-area" onPointerDown={event => { if (event.target === event.currentTarget) dismissMenus(); }}>
      <div className="mobile-welcome"><span className="mobile-brand">z.</span><h1>Make yourself at home.</h1><p>Zeus / web developer & designer</p><span className="mobile-availability"><i className="live-dot"/> Available for projects</span></div>
      <nav className={`desktop-shortcuts${preferences.icons ? "" : " shortcuts-hidden"}`} aria-label="Applications">{APP_IDS.map(id => <button key={id} className="desktop-shortcut" onClick={() => launch(id)} title={`Open ${APPS[id].name}`}><AppIcon app={id}/><span>{APPS[id].name}<span className="app-extension">.app</span></span></button>)}</nav>
      <div className="desktop-greeting"><span className="greeting-rule"/><p>A little less website.<br/>A little more workspace.</p><span>Welcome to my corner of the internet.</span></div>
    </div>
    <div className="windows-layer">
      {windows.filter(item => item.open).map(item => <div key={item.id} hidden={item.minimized}>
        <DesktopWindow window={item} active={active === item.id} focus={focus} update={updateWindow} close={close}>
          <ApplicationContent id={item.id} open={launch} close={close} preferences={preferences} setPreferences={setPreferences} resetPositions={resetPositions} storageWarning={storageWarning}/>
        </DesktopWindow>
      </div>)}
    </div>
    <div className="desktop-colophon"><span>ZEUS / PORTFOLIO — 2026</span><a href="/readme">README <ArrowUpRight size={10}/></a><span>PHILIPPINES · UTC+8</span></div>
    <nav className="dock" aria-label="Application dock">{APP_IDS.map((id, i) => <div className={`dock-item${i === 4 ? " dock-separated" : ""}`} key={id}><button onClick={() => clickDock(id)} aria-label={`${active === id ? "Minimize" : "Open"} ${APPS[id].name}`} aria-current={active === id ? "true" : undefined}><AppIcon app={id}/><span className="dock-tooltip">{APPS[id].name} <kbd>⌥{APPS[id].key}</kbd></span></button><i className={windows.some(item => item.id === id && item.open) ? "running" : ""}/></div>)}</nav>
    {context && <div className="shell-menu context-menu" style={{ left: context.x, top: context.y }}><strong>Zeus workspace</strong><button onClick={() => launch("profile")}>About this developer</button><button onClick={() => launch("projects")}>Explore projects</button><hr/><button onClick={() => { resetPositions(); setContext(null); }}>Arrange windows</button><button onClick={() => launch("settings")}>Change wallpaper…</button><button onClick={() => { toggleTheme(); setContext(null); }}>Switch appearance</button></div>}
    {spotlight && <div className="spotlight-backdrop" onPointerDown={event => { if (event.target === event.currentTarget) setSpotlight(false); }}><div className="spotlight" role="dialog" aria-modal="true" aria-label="Search applications" onKeyDown={event => { if (event.key === "ArrowDown") { event.preventDefault(); setSearchIndex(value => Math.min(value + 1, searchResults.length - 1)); } if (event.key === "ArrowUp") { event.preventDefault(); setSearchIndex(value => Math.max(0, value - 1)); } if (event.key === "Enter" && searchResults[searchIndex]) launch(searchResults[searchIndex]); if (event.key === "Tab") { event.preventDefault(); searchRef.current?.focus(); } }}><label><Search size={21}/><input ref={searchRef} value={search} onChange={e => { setSearch(e.target.value); setSearchIndex(0); }} placeholder="Where would you like to go?" aria-label="Search application names"/><button aria-label="Close search" onClick={() => setSpotlight(false)}><X size={16}/></button></label><div className="spotlight-results">{searchResults.map((id, i) => <button key={id} className={i === searchIndex ? "selected" : ""} onClick={() => launch(id)}><AppIcon app={id} small/><span><strong>{APPS[id].name}.app</strong><small>{APPS[id].subtitle}</small></span><kbd>↵</kbd></button>)}{searchResults.length === 0 && <p>No applications found. Try “profile” or “projects”.</p>}</div><footer><Command size={12}/> Your portfolio, one shortcut away.<span>esc to dismiss</span></footer></div></div>}
    {help && <div className="spotlight-backdrop" onPointerDown={e => { if (e.target === e.currentTarget) setHelp(false); }}><section className="desktop-guide" role="dialog" aria-modal="true" aria-label="Desktop guide"><button className="guide-close" aria-label="Close guide" onClick={() => setHelp(false)}><X size={18}/></button><Maximize2 size={25}/><h2>A space to explore.</h2><p>Open an app from the dock or desktop. Drag its title bar to move it; drag any edge to resize. Double-click the title bar to maximize, or drag to an edge to snap.</p><dl><div><dt>Open an application</dt><dd>Alt + 1–5</dd></div><div><dt>Find an application</dt><dd>Ctrl / ⌘ + Space</dd></div><div><dt>Minimize active window</dt><dd>Alt + M</dd></div><div><dt>Close active window</dt><dd>Alt + W</dd></div><div><dt>Dismiss menus</dt><dd>Escape</dd></div></dl><p>The dock restores minimized windows. Window positions and preferences stay on this device.</p><a className="inline-link" href="/readme">Prefer a simple page? <ArrowUpRight size={13}/></a></section></div>}
  </main>;
}
