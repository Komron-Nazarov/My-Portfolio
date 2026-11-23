# KN Portfolio

Komron Nazarov’s portfolio, built with Next.js App Router, TypeScript and pnpm. The public site covers engineering projects, professional experience and a printable résumé in English, Russian and Tajik.

## Run locally

Use a Node.js version supported by the pinned Next.js version and pnpm 10.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the local site](http://localhost:3000). Public pages use the checked-in catalog when Supabase is unavailable.

## Verify a production build

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm start --hostname 127.0.0.1 --port 3100
```

In another terminal, run `node --test tests/portfolio.test.mjs` against the local server with no provider credentials. The tests use a local catalog and do not send mail.

## Content

- Edit project facts and links in `app/data/projects.ts` and evidence-backed case content in `app/data/project-cases.ts`.
- Edit the English, Russian and Tajik professional profile, career milestones and social links in `app/data/profile.ts`. The profile, résumé and timeline draw from the same source.
- Use the existing Supabase admin to manage database-backed projects if it is configured. The public iOS FinTech case is managed in source.

## Provider configuration

The existing admin uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, plus Supabase authentication and role policies. The contact endpoint uses `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and optionally `CONTACT_FROM_EMAIL` for a verified sender. Store credentials in the deployment environment.

Before deploying, review the [audit](docs/KN_PORTFOLIO_AUDIT.md), [changelog](docs/KN_PORTFOLIO_V2_CHANGELOG.md), [content review](docs/CONTENT_TODO.md) and [QA report](docs/QA_REPORT.md).
