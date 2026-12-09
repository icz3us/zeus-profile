"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ArrowDownLeft, ArrowUpRight, Check, ChevronRight, Code2, Copy, Folder, Grid2X2, Info, List, Mail, Monitor, Moon, Search, Sun, Terminal, UserRound } from "lucide-react";
import { ProfilePortrait } from "./ProfilePortrait";
import { ProjectArtwork } from "../SelectedWork";
import { CATEGORIES, PROJECTS } from "@/lib/portfolio";
import { APPS, APP_IDS, CONTACTS, DEFAULT_PREFERENCES, type AppId, type Preferences } from "./types";

function Github({ size = 16 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 19c-4.3 1.3-4.3-2.2-6-2.5m12 5v-3.3c0-1 .1-1.4-.5-2 3-.3 6.2-1.5 6.2-6.7A5.2 5.2 0 0 0 19.3 6a4.8 4.8 0 0 0-.2-3.5S18 2.2 15.5 4a12 12 0 0 0-6.6 0C6.4 2.2 5.3 2.5 5.3 2.5A4.8 4.8 0 0 0 5.1 6a5.2 5.2 0 0 0-1.4 3.5c0 5.2 3.2 6.4 6.2 6.7-.5.5-.8 1.2-.8 2v3.3"/></svg>;
}

export function StatusBar({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return <footer className="app-status"><span><i/>{children}</span><span>{right}</span></footer>;
}
export function ProfileApp({ open }: { open: (id: AppId) => void }) {
  const [tab, setTab] = useState("overview");
  return <div className="app-layout profile-app">
    <aside className="app-sidebar profile-sidebar"><div className="sidebar-caption">PERSONAL SYSTEM</div><nav aria-label="Profile sections">
      {[{ id: "overview", name: "Overview", icon: UserRound }, { id: "skills", name: "Skills & tools", icon: Code2 }, { id: "about", name: "About me", icon: Info }].map(item => <button key={item.id} className={tab === item.id ? "selected" : ""} onClick={() => setTab(item.id)} aria-pressed={tab === item.id}><item.icon size={15}/>{item.name}</button>)}
    </nav><div className="sidebar-bottom"><span className="sidebar-monogram">z.</span><span>Zeus<br/><small>Personal workspace</small></span></div></aside>
    <div className="app-main">
      <div className="app-toolbar"><span><UserRound size={13}/> zeus@portfolio <ChevronRight size={12}/> {tab}</span><span className="subtle">read-only</span></div>
      <div className="app-scroll profile-scroll">
        {tab === "overview" && <><div className="fetch-layout">
          <div className="fetch-art"><ProfilePortrait/></div>
          <div className="fetch-info">
            <div className="fetch-host">zeus<span>@</span>portfolio</div>
            <div className="fetch-rule">──────────────────────────</div>
            <dl>
              <div><dt>Name</dt><dd>Zeus</dd></div>
              <div><dt>Role</dt><dd>Web developer & designer</dd></div>
              <div><dt>Location</dt><dd>Philippines <span className="subtle">/ UTC+8</span></dd></div>
              <div><dt>Team</dt><dd><a href="https://bytedev.tech" target="_blank" rel="noopener noreferrer">ByteDev <ArrowUpRight size={11}/></a></dd></div>
              <div><dt>Status</dt><dd className="accent"><i className="live-dot"/> Available for projects</dd></div>
            </dl>
            <div className="terminal-palette" role="img" aria-label="Terminal color palette">
              {["#343735", "#b97870", "#a4b591", "#cbb98a", "#8eacb7", "#aa9bab", "#91b5ad", "#d6d9d0"].map(color => <i key={color} style={{ background: color }}/>)}</div>
          </div>
        </div><div className="profile-intro"><h1>Hello, I’m Zeus<span>.</span></h1><p>I design and build easy-to-use websites that turn everyday tasks into simpler experiences.</p><div className="profile-actions"><button className="primary-button" onClick={() => open("projects")}><Folder size={14}/> Explore my work <ArrowUpRight size={14}/></button><button className="quiet-button" onClick={() => open("contacts")}>Get in touch <ChevronRight size={14}/></button></div></div><div className="profile-note"><span>README.md</span><p>A web developer and designer based in the Philippines. I build websites and apps with clear layouts and a distinctive visual style.</p></div></>}
        {tab === "skills" && <><h2>Skills & tools</h2><p className="pane-description">The tools behind the work.</p><div className="skills-terminal">{CATEGORIES.map(category => <section key={category.id}><h3><span>~/</span>{category.name.toLowerCase().replaceAll(" ", "-")}</h3><p>{category.summary}</p><ul>{category.items.map((item, i) => <li key={item.name}><span>{i === category.items.length - 1 ? "└─" : "├─"}</span>{item.name}</li>)}</ul></section>)}</div></>}
        {tab === "about" && <div className="about-document"><h2>Thoughtful design.<br/>Practical solutions.</h2><h3>Hello, I’m Zeus</h3><p>A web developer and designer based in the Philippines. I build websites and apps with clear layouts and a distinctive visual style.</p><p>My projects include a scholarship portal and a resort booking website. I focus on making information easy to find and tasks easy to complete.</p><p>I’m part of the ByteDev team.</p><a className="inline-link" href="https://bytedev.tech" target="_blank" rel="noopener noreferrer">bytedev.tech <ArrowUpRight size={14}/></a><div className="document-rule"/><button className="quiet-button" onClick={() => open("contacts")}>Have a project or role in mind? <ArrowUpRight size={14}/></button></div>}
      </div>
      <StatusBar right="UTF-8 · personal system">{tab === "skills" ? "12 tools / 4 categories" : "All systems personal"}</StatusBar>
    </div>
  </div>;
}

export function ProjectsApp() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(PROJECTS[0].id);
  const [view, setView] = useState("list");
  useEffect(() => {
    const searchShortcut = (event: KeyboardEvent) => {
      if (event.key !== "/" || !rootRef.current?.closest(".is-active") || (event.target as HTMLElement).closest("input, textarea")) return;
      event.preventDefault(); rootRef.current.querySelector<HTMLInputElement>(".project-search input")?.focus();
    };
    window.addEventListener("keydown", searchShortcut);
    return () => window.removeEventListener("keydown", searchShortcut);
  }, []);
  const projects = PROJECTS.filter(project => (filter === "all" || project.id === filter) && `${project.title} ${project.description} ${project.stack.join(" ")}`.toLowerCase().includes(query.toLowerCase()));
  const project = projects.find(item => item.id === selected) ?? projects[0];
  const index = PROJECTS.findIndex(item => item.id === project?.id);
  return <div ref={rootRef} className="projects-app">
    <div className="projects-body"><aside className="app-sidebar project-sidebar"><div className="sidebar-caption">WORKSPACE</div><button className={filter === "all" ? "selected" : ""} onClick={() => setFilter("all")}><Folder size={15}/> All projects <span>2</span></button><div className="sidebar-caption second-caption">DIRECTORIES</div>{PROJECTS.map((item, i) => <button key={item.id} onClick={() => { setFilter(item.id); setSelected(item.id); }} className={filter === item.id ? "selected" : ""}><span className="tree-branch">{i === 0 ? "├" : "└"}</span><Folder size={13}/>{i === 0 ? "scholarship" : "hospitality"}</button>)}<a className="sidebar-external" href="https://github.com/icz3us" target="_blank" rel="noopener noreferrer"><Github size={14}/> All repositories <ArrowUpRight size={12}/></a></aside>
    <div className="projects-workspace"><div className="projects-toolbar"><div className="breadcrumb"><Folder size={14}/><span>zeus</span><ChevronRight size={12}/><strong>projects</strong></div><div className="view-toggle"><button aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")}><List size={15}/></button><button aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")}><Grid2X2 size={14}/></button></div></div>
      <div className={`project-split view-${view}`}><div className="project-browser"><label className="project-search"><Search size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search projects…" aria-label="Search projects"/><kbd>/</kbd></label><div className="browser-heading"><span>NAME</span><span>{projects.length} ITEMS</span></div><div className="project-entries">{projects.map(item => <button key={item.id} className={`project-entry${project?.id === item.id ? " selected" : ""}`} onClick={() => setSelected(item.id)} aria-pressed={project?.id === item.id}><span className={`project-file file-${item.num}`}><Code2 size={20}/></span><span><strong>{item.num === "01" ? "iSCHO" : "Sea & River View"}</strong><small>{item.category.toLowerCase()}</small><em>{item.stack.join(" · ")}</em></span><ChevronRight size={13}/></button>)}</div>{projects.length === 0 && <div className="empty-state"><Search size={24}/><strong>No matching projects</strong><p>Try a project name or technology.</p><button className="quiet-button" onClick={() => { setQuery(""); setFilter("all"); }}>Clear filters</button></div>}<div className="browser-bottom">{filter === "all" ? "~/projects" : "~/projects/" + (filter === PROJECTS[0].id ? "scholarship" : "hospitality")}</div></div>
      {project && <article className="project-detail app-scroll" key={project.id}><div className="preview-label"><span>VISUAL STUDY</span><span>{project.year}</span></div><ProjectArtwork index={index}/><div className="project-detail-copy"><h2>{project.title}</h2><span className="project-subtitle">{project.subtitle}</span><p>{project.description}</p><div className="project-tech">{project.stack.map(tech => <span key={tech}>{tech}</span>)}</div><div className="detail-actions">{project.demoUrl && <a className="primary-button" href={project.demoUrl} target="_blank" rel="noopener noreferrer">Open live site <ArrowUpRight size={13}/></a>}<a className="quiet-button" href={project.githubUrl} target="_blank" rel="noopener noreferrer"><Github size={14}/> View code <ArrowUpRight size={13}/></a></div><section className="case-section"><h3><span>01</span> The challenge</h3><p>{project.challenge}</p></section><section className="case-section"><h3><span>02</span> The solution</h3><p>{project.solution}</p></section><section className="case-section"><h3><span>03</span> Key features</h3><ul>{project.architecture.map((feature, i) => <li key={feature}><span>{i === project.architecture.length - 1 ? "└─" : "├─"}</span>{feature}</li>)}</ul></section><section className="case-section"><h3><span>04</span> Project scope</h3><ul>{project.metrics.map(scope => <li key={scope}><Check size={12}/>{scope}</li>)}</ul></section></div></article>}
      </div></div></div><StatusBar right={project ? `${project.num} / ${project.total} · ${project.year}` : "0 results"}>{project ? project.title.toLowerCase() : "No project selected"}</StatusBar>
  </div>;
}

export function ContactsApp() {
  const [selected, setSelected] = useState(0);
  const [feedback, setFeedback] = useState("");
  const contact = CONTACTS[selected];
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(selected === 0 ? contact.label : contact.href); setFeedback("Copied to clipboard."); }
    catch { setFeedback("Copy failed. Select the address below, or use the open link."); }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedback(""), 4000);
  };
  return <div className="contacts-app"><div className="contacts-body"><aside className="contact-list"><div className="sidebar-caption">CONNECTIONS <span>4</span></div>{CONTACTS.map((item, i) => <button key={item.name} className={selected === i ? "selected" : ""} aria-pressed={selected === i} onClick={() => { setSelected(i); setFeedback(""); }}><span className="contact-service-icon">{i === 0 ? <Mail size={17}/> : i === 1 ? <Github size={17}/> : <ArrowUpRight size={17}/>}</span><span><strong>{item.name}</strong><small>{i === 0 ? "Let’s talk" : item.label}</small></span><ChevronRight size={12}/></button>)}<div className="contact-list-note">Good things start with<br/>a conversation.</div></aside><div className="contact-detail app-scroll"><div className="contact-avatar">z<span>.</span></div><h2>Let’s connect.</h2><p>Have a project or role in mind?<br/>I’d love to hear from you.</p><div className="contact-endpoint"><div><span>{contact.protocol}://</span><span>{contact.name.toLowerCase()}</span></div><a href={contact.href} target={selected ? "_blank" : undefined} rel={selected ? "noopener noreferrer" : undefined}>{selected === 0 ? contact.label : contact.href.replace("https://", "")}<ArrowUpRight size={14}/></a></div><div className="contact-actions"><a className="primary-button" href={contact.href} target={selected ? "_blank" : undefined} rel={selected ? "noopener noreferrer" : undefined}>{selected === 0 ? "Write an email" : `Open ${contact.name}`}<ArrowUpRight size={14}/></a><button className="quiet-button" onClick={copy}><Copy size={13}/>{selected === 0 ? "Copy email" : "Copy link"}</button></div><p className="copy-feedback" role="status">{feedback}</p><div className="contact-terminal-note"><ArrowDownLeft size={13}/><span>No syntax required. Just say hello.</span></div></div></div><StatusBar right={contact.protocol + " · external connection"}>Ready to connect</StatusBar></div>;
}

const COMMANDS = ["help", "whoami", "about", "projects", "contact", "skills", "resume", "github", "neofetch", "ls", "clear", "theme", "exit"];
const ASCII = "  ______ ______ __  __ _____\n /_  / // / __// / / / ___/\n  / / / _/ _/ / /_/ (__  )\n /___/___/___/\\____/____/";
export function TerminalApp({ open, close, preferences, setPreferences }: { open: (id: AppId) => void; close: (id: AppId) => void; preferences: Preferences; setPreferences: (preferences: Preferences) => void }) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const [entries, setEntries] = useState<{ command: string; output: string; url?: string }[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (entries.length) endRef.current?.scrollIntoView({ block: "nearest" }); }, [entries]);
  const run = (raw: string) => {
    const value = raw.trim(); if (!value) return;
    const [command, arg] = value.toLowerCase().split(/\s+/);
    setHistory(current => [...current, value]); setCursor(-1); setInput("");
    let output = "", url: string | undefined;
    switch (command) {
      case "help": output = "Available commands\n\n" + COMMANDS.map(item => item.padEnd(12) + ({ help: "Show this guide", whoami: "Meet the developer", about: "Open Profile.app", projects: "Open Projects.app", contact: "Open Contacts.app", skills: "List skills & tools", resume: "Check résumé availability", github: "Open GitHub profile", neofetch: "Show system information", ls: "List applications", clear: "Clear terminal", theme: "theme [dark | light | system]", exit: "Close Terminal.app" }[item])).join("\n"); break;
      case "whoami": output = "Zeus — Web developer & designer\nPhilippines / ByteDev\n\nI design and build easy-to-use websites that turn everyday tasks into simpler experiences."; break;
      case "about": open("profile"); output = "↗ Opened Profile.app"; break;
      case "projects": open("projects"); output = "↗ Opened Projects.app\n" + PROJECTS.map(item => "  " + item.title).join("\n"); break;
      case "contact": open("contacts"); output = "↗ Opened Contacts.app\niconzeus@gmail.com"; break;
      case "skills": output = CATEGORIES.map(category => category.name + "\n" + category.items.map((item, i) => (i === category.items.length - 1 ? "└─ " : "├─ ") + item.name).join("\n")).join("\n\n"); break;
      case "resume": output = "No résumé file is published in this portfolio.\nContact Zeus at iconzeus@gmail.com to request one."; break;
      case "github": url = CONTACTS[1].href; output = "GitHub → " + url + "\nUse the link below if your browser blocks a new tab."; window.open(url, "_blank", "noopener,noreferrer"); break;
      case "neofetch": output = ASCII + "\n\nzeus@portfolio\n─────────────────────────────\nRole      Web developer & designer\nLocation  Philippines / UTC+8\nTeam      ByteDev\nStatus    Available for projects\nProjects  " + PROJECTS.length + "\nShell     Zeus personal workspace\nTheme     " + preferences.appearance; break;
      case "ls": output = APP_IDS.map(id => APPS[id].name + ".app").join("  "); break;
      case "clear": setEntries([]); return;
      case "theme": { const appearance = arg || (preferences.appearance === "dark" ? "light" : "dark"); if (["light", "dark", "system"].includes(appearance)) { setPreferences({ ...preferences, appearance: appearance as Preferences["appearance"] }); output = "Appearance set to " + appearance + "."; } else output = "Usage: theme [dark | light | system]"; break; }
      case "exit": close("terminal"); return;
      default: output = `Command not found: ${command}\nType help to see available commands.`;
    }
    setEntries(current => [...current, { command: value, output, url }]);
  };
  const handleCommandKey = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = event.key === "ArrowUp" ? Math.min(cursor + 1, history.length - 1) : Math.max(-1, cursor - 1);
      setCursor(next); setInput(next < 0 ? "" : history[history.length - 1 - next] || "");
    }
    if (event.key === "Tab" && !event.shiftKey && input.trim()) {
      const matches = COMMANDS.filter(command => command.startsWith(input.toLowerCase()));
      // Only intercept Tab when it actually completes a command. Empty, unknown,
      // ambiguous and already-complete inputs retain native focus traversal.
      if (matches.length === 1 && matches[0] !== input) {
        event.preventDefault(); setInput(matches[0]);
      }
    }
    if (event.ctrlKey && event.key === "l") { event.preventDefault(); setEntries([]); }
    if (event.ctrlKey && event.key === "c") { event.preventDefault(); setInput(""); }
  };
  return <div className="terminal-app">
    <div className="terminal-tabbar"><span><Terminal size={13}/> zeus — portfolio</span><span>local session</span></div>
    <div className="terminal-output app-scroll" onClick={e => { if (e.target === e.currentTarget) inputRef.current?.focus(); }}>
      <div className="terminal-welcome">
        <pre aria-hidden="true">{ASCII}</pre><strong>Welcome to my little corner of the internet.</strong>
        <p>Same portfolio. A different interface.</p>
        <p>Type <button onClick={() => run("help")}>help</button> to get started. <span className="subtle">Tab completes · ↑↓ history</span></p>
      </div>
      {entries.map((entry, i) => <div className="terminal-entry" key={i}>
        <div className="terminal-prompt"><span>zeus</span><span className="subtle"> ~/portfolio</span><b>❯</b>{entry.command}</div>
        <pre>{entry.output}</pre>
        {entry.url && <a className="inline-link" href={entry.url} target="_blank" rel="noopener noreferrer">Open GitHub <ArrowUpRight size={12}/></a>}
      </div>)}
      <form className="terminal-input-line" onSubmit={e => { e.preventDefault(); run(input); }}>
        <label htmlFor="terminal-command"><span>zeus</span><span className="subtle"> ~</span> <b>❯</b></label>
        <input id="terminal-command" ref={inputRef} value={input} onChange={e => setInput(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="Terminal command" onKeyDown={handleCommandKey}/>
        <button type="submit" aria-label="Run command"><ChevronRight size={16}/></button>
      </form>
      <div ref={endRef}/>
    </div>
    <StatusBar right="zsh-inspired · UTF-8">Interactive portfolio shell</StatusBar>
  </div>;
}

export function SettingsApp({ preferences, setPreferences, resetPositions, storageWarning }: { preferences: Preferences; setPreferences: (preferences: Preferences) => void; resetPositions: () => void; storageWarning: string }) {
  const [notice, setNotice] = useState("");
  const change = (patch: Partial<Preferences>) => { setPreferences({ ...preferences, ...patch }); setNotice("Preferences saved on this device."); };
  return <div className="settings-app">
    <div className="app-scroll settings-scroll">
      <div className="settings-header"><span className="settings-avatar">z.</span><div><h2>Your workspace.</h2><p>A few things to make it feel like you.</p></div></div>
      <section className="settings-section">
        <h3>Appearance</h3>
        <div className="appearance-options">
          {([{ id: "light", label: "Light", Icon: Sun }, { id: "dark", label: "Dark", Icon: Moon }, { id: "system", label: "System", Icon: Monitor }] as const).map(({ id, label, Icon }) =>
            <button key={id} aria-pressed={preferences.appearance === id} onClick={() => change({ appearance: id })}>
              <span className={`appearance-preview preview-${id}`}><i/><i/><i/></span>
              <span><Icon size={13}/>{label}{preferences.appearance === id && <Check size={13}/>}</span>
            </button>)}
        </div>
      </section>
      <section className="settings-section">
        <h3>Wallpaper</h3>
        <div className="wallpaper-options">{(["contour", "grid", "plain"] as const).map(id =>
          <button key={id} aria-pressed={preferences.wallpaper === id} onClick={() => change({ wallpaper: id })}>
            <span className={`wallpaper-swatch swatch-${id}`}/><span>{id}{preferences.wallpaper === id && <Check size={12}/>}</span>
          </button>)}
        </div>
      </section>
      <section className="settings-section">
        <div className="setting-row">
          <div><h3>Terminal palette</h3><p>A small change in character.</p></div>
          <select aria-label="Terminal palette" value={preferences.scheme} onChange={e => change({ scheme: e.target.value as Preferences["scheme"] })}>
            <option value="blue">System blue</option><option value="amber">Amber</option><option value="mono">Monochrome</option>
          </select>
        </div>
        <label className="setting-row"><span><strong>Motion & animations</strong><small>Genie minimize, window transitions, and dock effects.</small></span><input type="checkbox" role="switch" checked={preferences.animations} onChange={e => change({ animations: e.target.checked })}/></label>
        <label className="setting-row"><span><strong>Desktop shortcuts</strong><small>Keep your applications close by.</small></span><input type="checkbox" role="switch" checked={preferences.icons} onChange={e => change({ icons: e.target.checked })}/></label>
      </section>
      <div className="reset-settings"><button className="quiet-button" onClick={() => { setPreferences(DEFAULT_PREFERENCES); resetPositions(); setNotice("Default preferences and window positions restored."); }}>Reset all preferences</button><span>Only affects this browser.</span></div>
      <p className="settings-notice" role="status">{storageWarning || notice}</p>
      <a className="inline-link" href="/readme">Prefer a simple page? Read the portfolio <ArrowUpRight size={13}/></a>
    </div>
    <StatusBar right="localStorage · on device">Personal preferences</StatusBar>
  </div>;
}
