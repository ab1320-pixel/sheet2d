# Google Sheets Proxy API

This repository contains a minimal Next.js application that exposes an API endpoint to read rows from a public Google Sheet tab by gid. It is designed to deploy easily to Vercel with clear environment configuration.

The project includes:
- Vercel deployment configuration (vercel.json) with environment variable definitions for Production and Preview deployments
- API implemented in the Next.js App Router under `app/api/...`
- Local development, build, and lint/test scripts
- Documentation for setting up environment variables (including obtaining a Google API key)

## Tech stack
- Next.js 14 (App Router)
- TypeScript

## Getting started (local development)

Prerequisites:
- Node.js 18.17+ (LTS) and npm 9+

Steps:
1. Install dependencies
   - npm ci
2. Create a local env file `.env.local` in the repository root and set the required environment variables (see below)
3. Start the dev server
   - npm run dev
4. Open http://localhost:3000 to view the app

## Environment variables

This project distinguishes between server-only and public environment variables:
- Server-only variables are read on the server using `process.env.MY_VAR`. Do not prefix these with `NEXT_PUBLIC_`.
- Public variables (prefixed with `NEXT_PUBLIC_`) are exposed to the browser. Only put non-sensitive, public values here.

Required variables:
- GOOGLE_SHEETS_API_KEY (server-only, required): Google Sheets API key used by the API route.

Optional variables:
- NEXT_PUBLIC_GOOGLE_MAPS_API_KEY (public): Example of a public key if you were to load Google Maps JS in the client. Not required by this API, used only for demonstration on the home page.

Example `.env.local`:

GOOGLE_SHEETS_API_KEY=your_server_api_key_here
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=optional_public_key_here


### Obtaining a Google API key
1. Visit Google Cloud Console: https://console.cloud.google.com/
2. Create or select a project
3. Enable the following APIs as needed for your use case:
   - Google Sheets API (required)
   - Optionally: Places API, Maps JavaScript API, or others if your app needs them
4. Go to "APIs & Services" -> "Credentials"
5. Click "Create credentials" -> "API key"
6. Restrict the key appropriately (HTTP referrers for web usage, IPs for server, and limit APIs to only those required)
7. Copy the key and set it in `.env.local` as `GOOGLE_SHEETS_API_KEY`

## Available scripts

- npm run dev: Start local development server at http://localhost:3000
- npm run build: Create a production build
- npm run start: Start the production server (after build)
- npm run lint: Run ESLint
- npm run test: Placeholder test script (update when you add tests)

## API usage

GET /api/sheets/:spreadsheetId/:gid?pageSize=100&cursor=...&headerRowIndex=1

- Authorization: Provide the API key via either env var `GOOGLE_SHEETS_API_KEY` (preferred) or request header `x-goog-api-key`.
- spreadsheetId: ID of the Google Sheet (from the sheet URL)
- gid: Tab (sheet) ID within the spreadsheet
- pageSize: Number of rows to return (default 100, max 1000)
- headerRowIndex: 1-indexed header row; set to 0 if there is no header row
- cursor: Opaque cursor for pagination; returned as `pageInfo.nextCursor` when there are more rows

Response includes: sheet information, inferred schema, pageInfo, and rows.

## Vercel deployment

This repository includes a `vercel.json` file with sensible defaults and placeholders for environment variables. To deploy:

1. Create a new Vercel project and select this repository
2. Set the following Environment Variables in the Vercel project settings:
   - Production Environment Variables
     - GOOGLE_SHEETS_API_KEY = your_server_api_key_here
     - NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = optional_public_key_here
   - Preview Environment Variables (used for PR deployments)
     - GOOGLE_SHEETS_API_KEY = your_preview_server_api_key_here
     - NEXT_PUBLIC_GOOGLE_MAPS_API_KEY = optional_public_key_here
3. Trigger a deployment by pushing to the repository

Notes:
- The API route runs in the Node.js runtime.
- The production build uses `npm run build`.

### Preview environments

When you connect this repo to Vercel with the GitHub/GitLab/Bitbucket integration, every pull request will automatically get a unique Preview Deployment URL. Make sure to also define the environment variables under the "Preview" environment in the Vercel project settings so these previews work correctly.

You can also test locally with production-like settings using the Vercel CLI:
- vercel pull --environment=preview
- vercel build
- vercel deploy --prebuilt

(Install the CLI with `npm i -g vercel` if needed.)

## Production build verification

To verify that a production build succeeds locally:
- npm ci
- npm run build
- npm run start

You should see the home page and the API route responding. Ensure `GOOGLE_SHEETS_API_KEY` is set in your environment or in `.env.local`.

## Project structure

- app/ — Next.js App Router entrypoint and routes
  - app/page.tsx — minimal UI and env var demonstration
  - app/api/sheets/[spreadsheetId]/[gid]/route.ts — main API endpoint
- src/lib — library code (Google Sheets client and error helpers)
- src/utils — URL parsing helpers

## License
MIT
