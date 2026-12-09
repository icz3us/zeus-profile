import { memo } from "react";

const CONTOURS = Array.from({ length: 20 }, (_, i) => ({
  path: `M-250 ${900 + i * 20}C120 ${170 + i * 19} 400 ${920 + i * 9} 860 ${300 + i * 20}S1420 ${-120 + i * 17} 1900 ${130 + i * 25}`,
  opacity: .07 + (19 - i) * .005,
}));

export const DesktopWallpaper = memo(function DesktopWallpaper() {
  return <div className="desktop-wallpaper" aria-hidden="true">
    <svg className="contour-wallpaper" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#68706c"/><stop offset=".43" stopColor="#343a37"/><stop offset="1" stopColor="#181e1b"/></linearGradient></defs>
      <path d="M-300 1000C0 350 300 780 740 400S1400-100 1800 120V1200H-300Z" fill="url(#ribbon)"/>
      {CONTOURS.map(({ path, opacity }, index) => <path key={index} d={path} fill="none" stroke="currentColor" strokeOpacity={opacity} strokeWidth="1"/>)}
    </svg>
    <span className="wallpaper-wordmark">zeus<span> / personal operating space</span></span>
  </div>;
});
