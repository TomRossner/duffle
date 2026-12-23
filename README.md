<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/packstork-logo-dark.svg">
    <img src="public/packstork-logo.svg" alt="Packstork" width="200">
  </picture>
</p>

<p align="center"><strong>One place for the whole trip.</strong></p>

<p align="center"><a href="https://packstork.com">packstork.com</a></p>

Packstork is a shared trip planner. Create a trip, invite the people who are going, and keep the plan, the weather, the documents, the packing list, and who owes what in one account.

## What you can do

### Plan a trip

- 🚀 **Start your way.** Fill in a trip yourself, or let Packstork plan it from your dates, budget, travelers and a few places to compare.
- ⚖️ **Compare plans.** AI agents put together Budget, Balanced and Comfort plans for each place, with flights or trains, stays, transfers and what the trip's purpose needs.
- 🏷️ **See where prices come from.** Each price is marked as found online or as an estimate (`~`), and each line has a link to book it. Room availability isn't checked, and nothing is booked for you.
- ✨ **Turn a plan into a trip.** Its bookings arrive as ideas marked "Not booked yet", with a budget and to-dos.
- 💬 **Ask Packstork.** An assistant on every trip finds what's missing and suggests changes. Nothing is added until a traveler approves it.
- 📋 **Copy a trip.** Reuse an earlier trip on new dates and choose what comes along.

### Travel together

- ✉️ **Invites.** Admins invite people by email or with a join link.
- 🔔 **Notifications.** Travelers hear about trip changes in the app, and by push if they turn it on.
- ✅ **To-dos.** Set them for everyone or one person, due a number of days before the trip, with reminders.
- 👪 **Family link.** Share a read-only page that needs no account and leaves out money, documents, notes, confirmation numbers, seats and addresses.

### Places, schedule and weather

- 🗺️ **Map.** Search places with Google Maps and see them on the trip map.
- 🗓️ **Schedule.** Lay the days out as a timeline or a board, with all-day and repeating plans.
- ☀️ **Today.** During the trip, see what's next, tonight's stay, the weather and the next flight.
- 🌦️ **Weather.** Get a daily forecast for each destination from [Open-Meteo](https://open-meteo.com/), or typical weather for dates further out.
- 📆 **Calendar feed.** Subscribe to your trips from Google Calendar, Apple Calendar or Outlook with a private link.

### Flights, stays and transport

- 🔎 **Flight lookup.** Fill in a flight from its number and date, including every leg when it stops on the way.
- ⏰ **Schedule changes.** Upcoming flights are rechecked while travelers use the app, and everyone on board is told when times or terminals change.
- 🚆 **Other bookings.** Keep stays, trains, buses, ferries and car hire with their times and confirmation numbers.
- 📌 **Booked or not yet.** Flights, trains and stays stay marked as ideas until someone books them.

### Money

- 💸 **Shared expenses.** Pay in any currency, converted to the trip currency, and split equally, by exact amounts or by percent.
- 🧾 **Receipts.** Attach a photo or PDF and let AI fill in the expense.
- 🤝 **Settle up.** See who owes what, pay with PayPal, Bit or PayBox, and record it.
- 📊 **Budget sheets.** Plan flights, lodging, cars and custom tables, or import them from Excel.

### Documents and packing

- 📁 **Documents.** Keep passports on your account and attach them to the trips that need them. Share trip files and insurance policies with the group.
- 🤖 **AI reading.** Fill in document and insurance details from an uploaded image or PDF.
- 🛂 **Entry rules.** See what each country asks of each traveler's passport, with a warning when yours expires too soon. Always check the official rules before you travel.
- 👕 **Closet.** Save your clothes and get packing suggestions from the forecast and the day's plans.
- 🧳 **Packing lists.** Pack items into your own bags and keep a shared list for the group.

### Your account and device

- 🔑 **Sign in** with Google or with email and password. Accounts are for people aged 16 and over.
- 🌍 **Six languages.** English, Hebrew, Spanish, French, German and Russian.
- 📲 **Install it** as an app on a phone or computer.
- 📴 **Offline trips.** Read trips that are on or start within two weeks without a connection. Signing out deletes the offline copy.
- 🔒 **Privacy and terms** are public at [`/privacy`](https://packstork.com/privacy) and [`/terms`](https://packstork.com/terms).

Some features need optional API keys, listed under [Run it locally](#run-it-locally). Airport and airline suggestions use OurAirports and OpenFlights data, and entry rules use the MIT-licensed [Passport Index dataset](https://github.com/ilyankou/passport-index-dataset).

## Stack

- ⚡ [Next.js](https://nextjs.org) 16 and React 19
- 🐘 PostgreSQL with [Prisma](https://www.prisma.io) 7
- 🔐 [Auth.js](https://authjs.dev) (email and password, plus Google)
- 🎨 Tailwind CSS and Base UI
- 🧠 Optional AI features through the [Neon AI Gateway](https://neon.com) and the AI SDK
- ☁️ Uploads in `./uploads` locally, or any S3-compatible store such as Cloudflare R2. A file is deleted with the record that uses it (or when it is replaced), including when a trip or account is deleted
- 📱 Installable as an app (PWA), with an offline page and optional push notifications

## Run it locally

You need Node.js 20.19 or newer and either Docker or a local PostgreSQL you start with `npm run db:local`.

```bash
npm install
cp .env.example .env
```

`npm install` also generates the Prisma client into `src/generated/prisma`. Run `npx prisma generate` again after changing `prisma/schema.prisma`.

Set `AUTH_SECRET` in `.env` to a long random string. The database URL in `.env.example` matches the Docker Compose file:

```bash
npm run db
npx prisma migrate deploy
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string, used by the app and, through `prisma.config.ts`, by the Prisma CLI |
| `AUTH_SECRET`, `AUTH_URL` | Session signing and the public app URL |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google sign-in. Redirect URI: `http://localhost:3000/api/auth/callback/google` |
| `GOOGLE_MAPS_API_KEY` | The trip map in the browser (Maps JavaScript API). Also used for place search when no server key is set |
| `GOOGLE_MAPS_MAP_ID` | Optional. Map ID for the trip map, which Google's advanced markers require. Create one under Map Management in Google Cloud. Unset, the map uses Google's `DEMO_MAP_ID` |
| `GOOGLE_MAPS_SERVER_KEY` | Optional. Place search and address lookup from the server (Places API (New), Geocoding API). In production, restrict it by server IP, since a key restricted to websites is rejected on the server |
| `AERODATABOX_API_KEY` | Optional. RapidAPI key for AeroDataBox, used by the flight form's Look up button. Lookups are cached for 6 hours and limited to 30 per traveler per hour. The same key checks saved flights in the next 60 days for schedule changes, at most 4 per page view. Unset, flights are filled in by hand and never rechecked |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Confirmation and password-reset email. Unset locally, the link is printed in the server log |
| `UPLOADS_DIR` | Upload directory when `S3_*` is unset. On a server, put this outside the app directory |
| `S3_*` | Optional object storage. Unset values keep files in `UPLOADS_DIR` or `./uploads` |
| `VAPID_*` | Optional web push. Generate keys with `npx web-push generate-vapid-keys`. The in-app bell works without them |
| `CRON_SECRET` | Optional. Lets a cron job send to-do reminders with `POST /api/cron/reminders` and `Authorization: Bearer <secret>`. Without it the endpoint refuses every call and no reminders go out. Generate with `openssl rand -hex 32` |
| `NEON_AI_GATEWAY_BASE_URL`, `NEON_AI_GATEWAY_TOKEN` | Optional AI features: the packing agent, the Excel import agent, and the document, insurance, and closet photo readers. `neon deploy` writes these after `aiGateway` is enabled in `neon.ts`. When they are unset, suggestions use the scored list, Excel imports use the built-in table detector, and forms are filled in by hand |
| `PACKING_AGENT_MODEL` | Optional gateway model id for clothing suggestions. Defaults to `gemini-3-flash` |
| `DOCUMENT_AGENT_MODEL` | Optional model for reading documents, insurance policies, and receipts. Must accept images and PDFs. Defaults to `gemini-3-flash` |
| `CLOSET_AGENT_MODEL` | Optional model for reading closet photos. Must accept images. Defaults to `gemini-3-flash` |
| `BUDGET_IMPORT_AGENT_MODEL` | Optional model for turning an uploaded Excel workbook into budget tables. Defaults to `gemini-3-flash` |
| `PLANNER_AGENT_MODEL` | Optional model for the trip planner. It must call tools over several steps, so it defaults to `claude-sonnet-5-5` (the gateway's Gemini models can't) |
| `PLANNER_DAILY_RUNS` | Optional. Plans and Ask Packstork questions one person may start in a day. Defaults to 10 |
| `TAVILY_API_KEY` | Optional. Lets the trip planner search the web for real prices and booking pages ([tavily.com](https://tavily.com), free plan of 1,000 searches a month). Without it, prices are the model's estimates, each marked as one |

`npm run build` generates the Prisma client, applies pending migrations, and then builds the app. `npm run start` serves that build.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check without emitting |
| `npm test` | Unit tests in `src/lib/*.test.ts` |
| `npx tsx --env-file=.env.local scripts/seed-demo.mjs` | Demo users (`alex@example.com`, `sam@example.com`, `jordan@example.com`, password `password123`), a past trip, and an upcoming trip with a pending invite |
| `node scripts/build-flight-data.mjs` | Regenerates the airport and airline data behind flight autocomplete |
| `node scripts/build-visa-data.mjs` | Regenerates the entry requirements behind a trip's visa notes, from the Passport Index CSV |

## Production

A single VPS can run `npm run build` and `npm run start` behind HTTPS. Set `AUTH_URL` to that public `https` origin and `AUTH_SECRET` to a long random string.

Password sign-up and password reset send email, so set the `SMTP_*` variables before opening registration. Google sign-in does not need SMTP.

Leave `S3_*` unset to store files on disk. Set `UPLOADS_DIR` to a folder outside the release directory, and back it up with the database. Bind Postgres to localhost and use a password other than the local Compose default. The Compose file publishes `5432` on `127.0.0.1` only. Point the reverse proxy at the app and send `X-Real-IP` so sign-in rate limits see the visitor address. `GET /api/health` checks the database.

To send to-do reminders, have a cron job call `POST /api/cron/reminders` every 15 minutes with your `CRON_SECRET`.

If you run your own copy, put your name, contact email and country in `src/lib/legal.ts`, and change the policy text in `src/legal` to match the services you use.

[`deploy/README.md`](deploy/README.md) walks through the setup behind [packstork.com](https://packstork.com): nginx in front, the app under systemd, release-by-release deploys with `deploy/deploy.sh`, and nightly backups with `deploy/backup.sh`.
