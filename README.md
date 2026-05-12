# CausalFunnel User Analytics

A small full-stack analytics application for the CausalFunnel assessment. It tracks page views and clicks, stores events in MongoDB, and displays session journeys and click heatmaps in a Next.js dashboard.

## Tech Stack

- Next.js, React, TypeScript, App Router
- Next.js Route Handlers for the backend API
- MongoDB Atlas with the official MongoDB Node.js driver
- Tailwind CSS
- Plain JavaScript tracking script served from `public/tracker.js`
- Vercel-ready deployment

## Features

- Tracks `page_view` and `click` events.
- Persists a `session_id` in `localStorage`.
- Stores event type, page URL, timestamp, session ID, user agent, and click coordinates.
- Lists sessions with event counts and activity time.
- Shows ordered events for a selected session.
- Shows a simple visual click heatmap for selected page URLs.
- Includes a tracked demo page at `/demo`.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local`:

```bash
MONGODB_URI="your-mongodb-atlas-connection-string"
MONGODB_DB="causalfunnel_analytics"
```

3. Run the app:

```bash
npm run dev
```

4. Open:

- Dashboard: `http://localhost:3000`
- Demo page: `http://localhost:3000/demo`

Visit the demo page first, click a few elements, then return to the dashboard and refresh.

## API

### `POST /api/events`

Receives tracking events.

```json
{
  "session_id": "session-id",
  "type": "click",
  "page_url": "http://localhost:3000/demo",
  "timestamp": "2026-05-12T12:00:00.000Z",
  "x": 240,
  "y": 320
}
```

`type` must be `page_view` or `click`. Click events require numeric `x` and `y`.

### `GET /api/sessions`

Returns sessions with event counts, first activity, latest activity, and visited pages.

### `GET /api/sessions/[sessionId]/events`

Returns all events for a session ordered by timestamp.

### `GET /api/pages`

Returns tracked page URLs with total events and click counts.

### `GET /api/heatmap?page_url=...`

Returns click coordinates for the selected page URL.

## Tracking Script

The tracker is available at:

```html
<script src="/tracker.js" defer></script>
```

It sends a `page_view` when the page loads and sends a `click` event for every document click. It uses `navigator.sendBeacon` when available and falls back to `fetch`.

## Quality Checks

```bash
npm run lint
npm run build
```

## GitHub

If GitHub CLI is installed and authenticated:

```bash
git init
git add .
git commit -m "Build CausalFunnel user analytics app"
gh repo create RitAce31/causalfunnel-user-analytics --public --source=. --remote=origin --push
```

If the repository already exists:

```bash
git remote add origin https://github.com/RitAce31/causalfunnel-user-analytics.git
git branch -M main
git push -u origin main
```

## Vercel Deployment

1. Create a project in Vercel under `ritace31s-projects`.
2. Connect the GitHub repository.
3. Add environment variables:

```bash
MONGODB_URI="your-mongodb-atlas-connection-string"
MONGODB_DB="causalfunnel_analytics"
```

4. Deploy.

If Vercel CLI is installed and authenticated:

```bash
npm i -g vercel
vercel
vercel env add MONGODB_URI
vercel env add MONGODB_DB
vercel --prod
```

## Assumptions And Trade-offs

- MongoDB Atlas is used because Vercel serverless functions need a hosted database.
- The heatmap uses dots on a fixed viewport preview instead of screenshot replay, which keeps the assessment focused and reliable.
- The dashboard has no authentication because the assignment does not require it.
- The tracker is optimized for the included same-origin demo page, with permissive CORS support for basic external testing.
