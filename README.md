# Next.js 14 + Tailwind Starter

Bootstrap project featuring:

- Next.js 14 (App Router, TypeScript)
- Tailwind CSS with dark mode and system fallback
- ESLint + Prettier + VSCode setup
- Shared layout with navigation and theme toggle
- Placeholder sections for URL input and dashboard
- Environment variable wiring for Google Sheets API key

## Getting started

Prerequisites:
- Node.js 18+ (LTS recommended)
- PNPM, Yarn, or NPM installed

### 1) Install dependencies

Using npm:

```bash
npm install
```

Using pnpm:

```bash
pnpm install
```

### 2) Configure environment

Create a file named `.env.local` in the project root based on the example:

```bash
cp .env.example .env.local
```

Edit `.env.local` and provide your values:

```
# Server-side only
GOOGLE_SHEETS_API_KEY=
```

Note: Do NOT prefix secrets with `NEXT_PUBLIC_` unless they need to be available in the browser.

### 3) Run the dev server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Project structure

- `app/` – App Router entry points (`layout.tsx`, `page.tsx`)
- `components/` – UI components (Navbar, ThemeToggle, Providers)
- `lib/env.ts` – Safe environment access (validated)
- `types/env.d.ts` – Type declarations for `process.env`
- `tailwind.config.ts` + `postcss.config.js` – Tailwind setup
- `.eslintrc.cjs` + `.prettierrc` – Linting/formatting
- `.vscode/settings.json` – Editor settings

## Environment access (Google Sheets)

Server components and API routes can access the key via `process.env.GOOGLE_SHEETS_API_KEY` or using the validated helper:

```ts
import { env } from '@/lib/env';

export async function example() {
  const apiKey = env.GOOGLE_SHEETS_API_KEY; // string | undefined
  // use apiKey with your Google Sheets client
}
```

If you want to expose non-sensitive values to the client, prefix them with `NEXT_PUBLIC_` and access via `process.env.NEXT_PUBLIC_*`.

## Scripts

- `dev` – Start Next.js in development mode
- `build` – Build the application for production
- `start` – Start the production server
- `lint` – Run ESLint
- `type-check` – Run TypeScript type checking
- `format` – Prettier format

## Dark mode

The project uses `next-themes` with `attribute: 'class'` and `defaultTheme: 'system'`. The toggle in the navbar switches between light and dark, with a system preference fallback.
