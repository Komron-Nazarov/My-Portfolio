# KN Portfolio

Komron Nazarov’s portfolio, built with Next.js App Router, TypeScript and pnpm. The public site covers engineering projects, professional experience and a printable résumé in English, Russian and Tajik.

Live site: [knazarov.vercel.app](https://knazarov.vercel.app).

**Status:** live, in active development.

## Features

- Projects with case pages, professional profile and engineering timeline
- Résumé with a print layout
- English, Russian and Tajik
- Site search and an iPhone-style view at `/iphone`
- Demo banking screen with fictional data
- Contact form
- Admin area for profile, résumé and project content

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Supabase, Resend, Vercel.

## Structure

```text
app/              pages, API routes, components and styles
app/data/         project, profile and résumé content
lib/              Supabase client, sessions, request checks
src/hooks/        language hook
supabase/         SQL migrations
public/           images and fonts
tests/            site tests
```

## Run locally

Use a Node.js version supported by the pinned Next.js version and pnpm 10.

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Open [the local site](http://localhost:3000). The variables in `.env.local` can stay empty: public pages then use the checked-in catalog. Supabase is needed for the admin area, Resend for the contact form.

## Verify a production build

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm start --hostname 127.0.0.1 --port 3100
```

In another terminal, run `node --test tests/portfolio.test.mjs` against the local server with no provider credentials. The tests use a local catalog and do not send mail.

## Content

- Edit project facts and links in `app/data/projects.ts` and case content in `app/data/project-cases.ts`.
- Edit the English, Russian and Tajik professional profile, career milestones and social links in `app/data/profile.ts`. The profile, résumé and timeline draw from the same source.
- Use the existing Supabase admin to manage database-backed projects if it is configured. The public iOS FinTech case is managed in source.

## Provider configuration

The existing admin uses `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, plus Supabase authentication and role policies. The contact endpoint uses `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and optionally `CONTACT_FROM_EMAIL` for a verified sender. Store credentials in the deployment environment.

### Publish portfolio updates through the admin

Apply `supabase/migrations/202611240001_portfolio_editor.sql` to the same Supabase project configured by `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. It extends the existing `profiles` and `projects` setup while preserving public project read policies. The project list in a configured environment reflects the database, including an intentionally empty list. Repository sample projects remain available for credential-free local previews.

Sign in at `/login` with the portfolio owner account, then open `/admin`. Profile, CV, portrait URL, career, education, specializations, and public contact links share one publish revision. The editor offers separate language fields. Educational milestones appear in the engineering journey and printable CV. A conflicting save requests a reload before publishing. Projects have their own editor for images, localized descriptions, categories, and case studies.

The content editor uses authenticated `GET` and `PUT` at `/api/admin/content`. Projects use Supabase's authenticated table API under row-level security. The contact form still uses `POST /api/contact` and the deployment's Resend recipient setting. The public email address and the verified Resend recipient are configured separately.
