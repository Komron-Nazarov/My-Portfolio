# KN Portfolio

Komron Nazarov’s portfolio, built with Next.js App Router, TypeScript and pnpm. The public site covers engineering projects, professional experience and a printable CV in English, Russian and Tajik.

Live site: [knazarov.vercel.app](https://knazarov.vercel.app).

**Status:** live, in active development.

## Features

- Projects with case pages, professional profile and engineering timeline
- CV with a print layout
- English, Russian and Tajik
- Site search
- Demo banking screen with fictional data
- Contact form with checks on the server
- Source links that appear only while the repository is public
- Privacy and terms pages

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Resend, Vercel.

## Structure

```text
app/              pages, API routes, components and styles
app/data/         project, profile and CV content
lib/              saved content, sign-in and request checks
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

Open [the local site](http://localhost:3000). The variables in `.env.local` can stay empty: public pages use the texts and projects in `app/data/`. Resend delivers the contact form.

## Verify a production build

```sh
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm start --hostname 127.0.0.1 --port 3100
```

In another terminal, run `node --test tests/*.test.mjs` against the local server with no provider credentials. The tests use a local catalog and do not send mail.

## Content

- Edit project facts and links in `app/data/projects.ts` and case content in `app/data/project-cases.ts`.
- Edit the English, Russian and Tajik professional profile, career milestones and social links in `app/data/profile.ts`. The profile, CV and timeline draw from the same source.
- All projects come from `app/data/projects.ts`. Repository addresses are in `app/data/repositories.ts`. `leadProjects` lists the home page projects.

## Repository status

`lib/repository-status.ts` asks the GitHub API, without a token, whether a repository is public. A project shows "open source" and a source link only after the answer "public". Answers are kept for six hours. Without a valid answer the repository counts as not public.

## Contact form

`POST /api/contact` uses `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and optionally `CONTACT_FROM_EMAIL` for a verified sender. It requires consent, checks every field and allows five messages per hour from one IP address. The counter lives in the memory of one server, so several servers count separately. The email address is not in the page source: `src/email.ts` puts it together in the browser.

## Saved texts

Texts and projects can also be edited in a private area. It works only where all values listed in `.env.example` are set; without them every page uses `app/data/` and the database is never asked. `node scripts/admin-secrets.mjs` makes the values, and `supabase/migrations/` holds the tables. `tests/admin.test.mjs` runs the built site with a stand-in for the database and a software device.

## Legal pages

The texts in `app/privacy/` and `app/terms/` describe how this site works. A lawyer has not reviewed them and should do so before they are relied on.

## Fonts

Inter Tight is served from `public/` under the SIL Open Font License; the licence file is next to it.
