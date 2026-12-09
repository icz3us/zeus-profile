import { memo } from "react";
import type { AppId } from "./types";

export const AppIcon = memo(function AppIcon({ app, small = false }: { app: AppId; small?: boolean }) {
  return <span className={`app-icon icon-${app}${small ? " icon-small" : ""}`} aria-hidden="true">
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {app === "profile" && <><rect x="9" y="7" width="30" height="35" rx="4"/><circle cx="24" cy="19" r="5"/><path d="M15 34c0-9 18-9 18 0M18 4v6M30 4v6"/><path d="M18 38h12" opacity=".4"/></>}
      {app === "projects" && <><path d="M5 15a4 4 0 0 1 4-4h11l4 5h15a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z"/><path d="M5 22h38M20 28l-4 4 4 4m8-8 4 4-4 4"/></>}
      {app === "contacts" && <><rect x="8" y="8" width="32" height="33" rx="5"/><path d="M8 15h32M15 5v6M33 5v6"/><circle cx="21" cy="25" r="4"/><path d="M14 35c0-7 14-7 14 0m5-12h3m-3 5h3m-3 5h3"/></>}
      {app === "terminal" && <><rect x="5" y="8" width="38" height="32" rx="5"/><path d="m13 19 7 6-7 6m12 0h10"/><path d="M5 14h38" opacity=".4"/></>}
      {app === "settings" && <><path d="m20 7 8 0 1.5 5 4 2 5-1 4 7-3.5 4v4l3.5 4-4 7-5-1-4 2-1.5 5h-8l-1.5-5-4-2-5 1-4-7 3.5-4v-4L5.5 20l4-7 5 1 4-2Z" transform="translate(0 -2) scale(1 .98)"/><circle cx="24" cy="23" r="7"/></>}
    </svg>
  </span>;
});
