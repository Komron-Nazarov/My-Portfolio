# KN Portfolio v2

## Public experience

- Reworked the homepage around Komron Nazarov’s software development, iOS and FinTech experience. Kept the KN identity, reused the existing portrait in its WebP version, and applied a shared dark palette and layout tokens. Replaced animated home graphics with lighter sections and native disclosure controls.
- Added filters for Mobile, Web, Backend, AI, Automation, FinTech and Tools on `/projects`. The selected filter is in the URL and works on direct navigation. Cards show a summary, technologies and status where recorded.
- Expanded the ProcessCanvas, Discipline OS and Cargo Bot routes into technical case studies. Added `/projects/ios-fintech` using owner-supplied public scope. The diagrams distinguish client, API, backend and data layers only when the available material supports them.
- Replaced the career graphic with an expandable engineering timeline at `/#journey`, beginning in 2023. Added `/profile` and printable `/cv` with shared experience, education and technology data.
- Kept `/#work`, `/#about`, `/#system`, `/#journey`, `/#contact` and `/#evidence`. The `/about` and `/contact` redirects, existing project slugs, legal routes and protected admin routes remain available.

## Implementation

- Added typed case content, category metadata and shared profile content. Preserved the Supabase project read path, and removed generic filler from fallback fields.
- Reworked the navigation, focus handling, touch targets, status announcements, the error and 404 screens, and reduced-motion support.
- Updated the Person structured data and public social links, refreshed page metadata, and added profile, résumé and the iOS case to the sitemap.
- Hardened the contact route’s request size limits, validation and per-instance throttle. Made Supabase browser initialization lazy so local builds can use the public catalog without credentials.
- Updated Next.js and its ESLint configuration from 16.2.6 to 16.4.6. Patched flagged build dependencies and removed the unused icon and toast packages.
- Added production HTTP smoke tests. Removed unused public style, 3D/graph and translation modules. Kept administrative styling scoped to administrative routes.

## Main files

- Routes and metadata in `app/page.tsx`, `app/projects`, `app/profile`, `app/cv`, `app/layout.tsx` and `app/sitemap.ts`.
- Shared UI in `app/components`. Site styles in `app/kn-portfolio.css` and `app/globals.css`.
- Content and types in `app/data` and `app/types/project.ts`. Data access in `lib/project-data.ts` and locale preference handling in `src/hooks/useLang.ts`.
- Setup and verification in `README.md`, `docs` and `tests/portfolio.test.mjs`.
