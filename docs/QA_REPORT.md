# KN Portfolio v2 verification

## Build and HTTP checks

Tested on macOS arm64 using Node.js 26.13.1, pnpm 10.32.1 and Next.js 16.4.6. The local server ran a production build using the checked-in catalog and no Supabase or Resend configuration.

| Check | Result |
| --- | --- |
| ESLint | Passed |
| TypeScript, including generated route types | Passed |
| Frozen lockfile install | Passed |
| Full dependency audit | Zero advisories reported by pnpm |
| Production build | Passed |
| HTTP smoke tests | 7 passed |
| Missing project | HTTP 404, corrected from the production baseline’s 200 response |
| Contact API | Invalid input returned 400. Non-JSON returned 415. Oversize returned 413. A local valid request with provider configuration absent returned 503. |
| Admin without Supabase | Redirected to login |
| Social preview | PNG response, 1200 × 630 |
| Production demo links and public case repository links | HTTP 200 |
| LinkedIn | Automated request blocked with HTTP 999. Link matches existing source. |

The smoke tests exercise homepage anchors, direct filtering URLs and the empty state, each case and its architecture, profile and résumé navigation, sitemap, contact validation, the admin redirect and the social preview. They can be rerun with `node --test tests/portfolio.test.mjs`.

## Browser and accessibility

- Headless Chromium 158 on macOS. Checked 320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920 and 2560 px. The home, explorer, public case, iOS case, profile and résumé showed no horizontal overflow. Repeated the width sweep on the home, explorer, iOS case and résumé in Russian and Tajik.
- Verified the mobile menu opens and moves focus to its first link. Escape closes it and returns focus to the toggle. Also checked category changes and reload, the AI empty state, language persistence, expanding a timeline milestone, landscape, reduced motion and résumé print styling.
- Verified the contact form’s disabled and success states using a simulated local response. Actual mail delivery still requires a configured provider.
- Ran axe with WCAG A and AA tags at 390 px for home, explorer, iOS case and résumé. No violations were reported by those automated checks. Screen-reader review and full WCAG conformance were outside the automated checks.
- Captured the production homepage at 390, 820 and 1440 px using its public assets through a local mirror. Captured the new homepage at the same widths and the key feature views from the local build.

## Performance

| Initial home document and referenced assets | Existing production | Local v2 build |
| --- | ---: | ---: |
| HTML | 40,736 bytes | 26,254 bytes |
| CSS | 124,857 bytes | 25,421 bytes |
| JavaScript | 880,370 bytes | 621,121 bytes |

Uncompressed bytes measured from the response and its referenced CSS and script files. This comparison excludes fonts, images and on-demand chunks.

A cold-cache chromium run on loopback at 390 × 844 used 150 ms emulated network latency, 1.6 Mbps download and 4× CPU throttling. It observed 612 ms LCP, 0.038 CLS and 152 ms to the first byte. These are single-run local measurements. INP and field performance were not measured.

## Remaining verification

- Check Supabase authentication, project writes, row-level policies and Resend delivery using a configured preview with test credentials.
- The shared URL serves English HTML. Russian and Tajik are selected and persisted client-side. Separate indexable locale URLs and hreflang were outside the final implementation.
- Lighthouse scores and field Core Web Vitals remain unmeasured.
- Deployment requires authorization to use a Vercel preview or production environment. The working branch and original default branch can be restored independently.

## Run or deploy

The supplied Git bundle includes the original `master` and the completed `feat/kn-portfolio-v2` branch. Import it with `git clone -b feat/kn-portfolio-v2 KN-Portfolio-v2.bundle`.

Run `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm exec tsc --noEmit` and `pnpm build`. Start the build with `pnpm start --hostname 127.0.0.1 --port 3100` and use the local smoke tests. When an authorized preview is available, use the documented provider settings and verify authenticated and contact workflows before considering promotion.
