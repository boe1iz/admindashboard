# ON3 Athletics Admin Dashboard

Web app for coaches and athletes. Coaches manage training programs, the athlete roster, equipment, and session feedback. Athletes sign in to the same app and see only the programs assigned to them, mark workouts complete, and leave feedback.

The deployed app is [admindashboard-nine-peach.vercel.app](https://admindashboard-nine-peach.vercel.app).

## Tech stack

- [Next.js](https://nextjs.org) 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 4 and [shadcn/ui](https://ui.shadcn.com)
- Firebase Authentication and Cloud Firestore
- Framer Motion
- Vitest and Testing Library

## Prerequisites

- Node.js 22
- npm 10

## Setup

```bash
npm ci
cp .env.example .env.local
```

Fill in `.env.local` with the Firebase web app values from the Firebase console. The names are listed below. Do not commit that file.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server at [http://localhost:3000](http://localhost:3000) |
| `npm run lint` | Run ESLint |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm test` | Run Vitest in watch mode |
| `npm run test:coverage` | Run the test suite once with coverage |

`dev` and `build` both write `lib/version.json` from the current git commit so the sidebar can show a short commit id. That file is gitignored.

## Environment variables

Set these in `.env.local`. A template with empty values is in `.env.example`.

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

`npm run build` initializes Firebase while prerendering pages, so these must be non-empty. Local development uses the real Firebase project. CI uses placeholders only so the build can compile.

## Screenshot

Add a screenshot of the coach command center here, for example `docs/screenshot.png`.
