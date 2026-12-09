export const APP_IDS = ["profile", "projects", "contacts", "terminal", "settings"] as const;
export type AppId = typeof APP_IDS[number];
export const APPS: Record<AppId, { name: string; subtitle: string; key: string }> = {
  profile: { name: "Profile", subtitle: "The person behind the pixels", key: "1" },
  projects: { name: "Projects", subtitle: "A directory of selected work", key: "2" },
  contacts: { name: "Contacts", subtitle: "Start a conversation", key: "3" },
  terminal: { name: "Terminal", subtitle: "Explore a different way", key: "4" },
  settings: { name: "Settings", subtitle: "Make yourself at home", key: "5" },
};
export interface Bounds { x: number; y: number; width: number; height: number }
export interface AppWindow { id: AppId; bounds: Bounds; open: boolean; minimized: boolean; maximized: boolean; z: number }
export interface Preferences { appearance: "dark" | "light" | "system"; wallpaper: "contour" | "grid" | "plain"; scheme: "blue" | "amber" | "mono"; animations: boolean; icons: boolean }
export const DEFAULT_PREFERENCES: Preferences = { appearance: "dark", wallpaper: "contour", scheme: "blue", animations: true, icons: true };
export const CONTACTS = [
  { name: "Email", label: "iconzeus@gmail.com", href: "mailto:iconzeus@gmail.com", protocol: "mailto" },
  { name: "GitHub", label: "icz3us", href: "https://github.com/icz3us", protocol: "https" },
  { name: "LinkedIn", label: "Icon Zeus Gonzales", href: "https://www.linkedin.com/in/icon-zeus-gonzales-4b1729330/", protocol: "https" },
  { name: "Instagram", label: "004_zeus", href: "https://www.instagram.com/004_zeus/", protocol: "https" },
];
