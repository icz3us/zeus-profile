# Desktop redesign — source inventory and direction

## Source inventory
- Next.js 16.3.5 App Router, React 19, TypeScript, Tailwind 4. Existing GSAP, Lenis and Lucide remain installed; no extra runtime dependency is needed.
- `Hero.tsx`: Zeus, developer/designer introduction, Philippines, availability, interactive `OrganicAscii`.
- `About.tsx`: full biography and ByteDev membership/link. No education history or employment timeline is supplied.
- `SelectedWork.tsx`: two projects, descriptions, stacks, challenge, solution, architecture, scope, repository links, one live site. `ProjectArtwork` contains original graphic studies, not screenshots.
- `SkillsIndex.tsx`: four complete categories, descriptions and twelve skill entries.
- `Contact.tsx`: email, clipboard feedback, GitHub, LinkedIn, Instagram. No form or server integration.
- Public assets: starter SVGs and favicon. No résumé, profile photograph, screenshot or downloadable document exists.
- `layout.tsx`: original title, description, author and OpenGraph preserved.
- Existing modified components are retained, not discarded. Their project and skill data is reused by desktop applications.

## Direction contract
THESIS: A working personal desktop, not a scrolling portfolio in window-shaped cards. Experience mode, with familiar Operate conventions inside apps.

OWN-WORLD: Graphite wallpaper, sculptural contour lines, quiet sage selection, Geist and Geist Mono, crisp split panes, restrained translucency only on shell chrome. Light appearance uses cool neutral surfaces.

STORY: Meet Zeus in Profile, open Projects to inspect all case-study details, then start a real conversation in Contacts. Terminal is an optional alternate route.

FIRST VIEWPORT: Full-screen shell with narrow menu bar, right-aligned application shortcuts, centered Profile window, and a compact five-application dock. The primary action opens Projects from Profile.

FORM: seed: none (pinned). User specifies “a simulated macOS desktop environment” with “independent desktop window[s]”, a “macOS-inspired top menu bar” and “Bottom application dock”; user confirmed automatic Profile opening.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Content mapping
Profile: introduction, biography, availability, location, team, all skill categories, interactive ASCII. Projects: all existing project data and graphic studies. Contacts: all contact endpoints and copy feedback. Terminal: commands read the same project/skill/contact sources; résumé reports its honest absence. Settings: local appearance and motion preferences. `/readme`: plain, server-rendered content index for search engines and readers who prefer a document.
