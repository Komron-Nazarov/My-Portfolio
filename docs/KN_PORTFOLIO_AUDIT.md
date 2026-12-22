# KN Portfolio audit

The baseline was public `My-Portfolio` master at `ad83ff17107c3534593c02cb099b67b5d8653fd5`. The target Vercel domain returned Next.js HTML using the same Geologica font, project slugs and navigation anchors as this checkout. The production commit and Vercel environment could not be inspected.

## Architecture and routes

- Next.js 16.2.6 App Router, React 19.2.4, TypeScript, pnpm, Tailwind CSS 4, local fonts and supplemental global/public CSS. Framer Motion powers home transitions and interactive sections.
- Server routes in `app` read projects through `lib/project-data.ts`. Supabase is optional for public reads, with a local catalog fallback. Supabase Auth and `proxy.ts` protect admin UI routes, with authorization dependent on database policy. The contact route uses Resend.
- `/` contains Work, About, System Map, Journey and Contact anchors. `/about` and `/contact` redirect to the corresponding anchors. `/projects` and `/projects/[slug]` are dynamic. `/privacy`, `/terms`, `/admin`, `/login`, `/reset-password`, `/api/contact`, `/robots.txt`, and `/sitemap.xml` predate the upgrade.
- Shared UI: Navbar, Footer, PortfolioExperience, AmbientConnections, CapabilityGraph, ProjectIndexClient and ProjectCaseClient. Error, loading and not-found UI have dedicated route files. Legal pages have dedicated content components. The language hook uses local storage; the initial HTML is English.
- No checked-in automated test suite, CI workflow, Vercel project configuration or approved résumé file was found in the baseline inventory. The README describes the starter and incorrectly names Geist as the active font.

## Confirmed at baseline

- The catalog does not filter. Catalog and case pages print visual placeholders even for projects with checked-in covers. Case pages render the summary twice and omit the problem, solution, contribution and implementation details already available in the data.
- The image assigned to Cargo Bot shows a different Telegram bot, SMM Content-Analyst. The site has no approved replacement screenshot.
- The career map omits independent learning since 2023 and current Management studies. Its three-node graphic and progress path are hard-coded.
- The hero foregrounds a general full-stack message. Financial-services (NDA) iOS/FinTech experience and Management studies are not presented together in a professional profile. The homepage portrait source is a large PNG, though Next Image serves optimized variants.
- Persisted language is applied after hydration. Initial HTML, canonical URLs and global metadata are English. The legacy translation hook falls back to Russian for Tajik where consumers use its generic dictionary.
- Mobile navigation has no Escape handling, controlled element reference or focus recovery when closing. It has no dedicated current route indicator. Contact feedback is visually rendered without a live region.
- The sitemap hard-codes one modification date for all pages. Legacy fallback project data synthesizes generic challenge and solution copy for unfamiliar database rows.
- An unknown project URL returned a 200 response in production while displaying the not-found page.
- On production, homepage links use different Telegram and Instagram URLs from the owner brief. LinkedIn is present in the existing site. The brief supplies replacement handles, and the LinkedIn profile was carried forward from the existing site.

## Risks and open checks

- Large interactive home sections and global styling suggest higher animation/hydration cost and breakpoint regressions. Measure build/runtime behavior and overflow before drawing performance conclusions.
- Contact throttling is in-memory per instance and retains client keys. Do not assume it is a distributed rate limit. Email delivery requires a configured key, sender and recipient. Production delivery was not exercised.
- Admin routing checks claims and the profiles role. Production Supabase row-level policies, service configuration, project edits and account recovery require a test environment with credentials.
- pnpm is the lockfile owner. Next/React, Supabase, Resend, motion, icon and toast libraries serve existing features. Multiple archived font files and starter SVGs are present. Review external references before deleting public URLs. The baseline production dependency audit reported 39 advisories, including five critical advisories in Next.js. The verified remediation is in the QA report.
- The first browser attempt for desktop, tablet and mobile baselines timed out. The public HTML was accessible through HTTP.

## Priorities

1. Preserve routes and integrate a phone-friendly project explorer and evidence-backed case content with the existing project source.
2. Replace hard-coded career presentation with shared, localized career information and a printable profile.
3. Improve navigation focus, contact feedback, cover rendering and responsive structure. Verify route, language, filter and breakpoint regressions.
4. Confirm public assets, verify provider-backed workflows in staging, and measure Lighthouse before release.
