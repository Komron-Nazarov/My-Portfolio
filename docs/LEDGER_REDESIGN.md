# Ledger redesign (review branch)

This branch replaces the dark red "studio" look of the public site with the "Ledger" direction from the December 2026 audit: light paper background, ink text, one green accent, monospaced numerals, and an automatic dark theme. The admin and sign-in screens keep their existing dark surface.

## What changed

- New design system in `app/ledger.css` (`lg-*` classes). No new fonts or packages: Geologica stays, monospace uses the system stack.
- Home: hero with an interactive synthetic banking demo (`PhoneLab`, demo data only) and an "Inspect build" panel that shows the view, state steps and a synthetic request log.
- Command palette on every public page (Ctrl+K / Cmd+K): navigation, language, copy email.
- Rewritten navigation, footer, work grid, about, experience, contact, profile, CV wrapper, case pages, legal pages, 404 and error screens.
- NDA: the employer is not named; the iOS FinTech case is described as commercial work with synthetic mockups and no release claim. App Store review and release experience is mentioned only in general summaries.
- Privacy policy gained a legal basis section (EN/RU/TJ).
- Removed unused fonts, images and components (custom cursor, carousel, old lab).

## Owner actions outside the code

Production reads `site_content` and `projects` from Supabase, and those rows override the source defaults. After merging, update them in `/admin`:

1. Career: replace the organization name with the neutral NDA label and remove the "Published a banking app" line.
2. Projects: set iOS FinTech as featured and its image to `/projects/ios-fintech.svg`; set Cargo Bot image to `/projects/cargo-bot.svg`.

Not done on purpose (needs separate consent): Supabase MFA, shared rate limiting (Redis/Upstash), Turnstile on the contact form, locale routes with hreflang, and static caching (blocked by the per-request CSP nonce).
