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

**Trips and people.** Create a trip with dates and a home currency. Admins invite travelers by email or share a join link. Anyone with a Packstork account can join from that link. Travelers see pending invites in the app and get notified when a trip changes.

**Plan a trip with Packstork.** The new trip page has a carousel with two ways to start: Plan it with Packstork, or Fill it in yourself (the name, dates, countries and currency). The arrows, the tabs, the arrow keys or a swipe switch between them, and what you typed in either stays. Plan it with Packstork asks who's going (adults, and children with their ages) and where from (with airport suggestions as you type, also for a city or country typed in Hebrew, Russian or another script, which Google names in English to find its airports), exact dates or a window and how many nights, a few places to compare (or what you're after), the purpose (ski, an event, a city break and more), and a budget per person, for the group, or as price levels. A planner agent then puts together three complete plans for each place (Budget, Balanced and Comfort), one agent per place running side by side: flights or trains there and back, a stay for every night, getting from the airport, and what the purpose needs (for a ski trip: the pass, gear and a transfer to the resort). Each line has a link to book it (with a Tavily key, a stay links straight to its own Booking.com page with your dates filled in; without one, to a Booking.com search for it) and a price, marked as found online (with its source) or as an estimate (shown with a ~), and each plan shows its total and the cost per person in the budget's currency. While it works, the page shows what it is weighing for the brief, each web search, and each plan as soon as it is ready. With an AeroDataBox key, the planner looks up the airlines' real nonstop schedules for the travel days and only names flights that run (a flight it couldn't check says so). Rooms aren't checked, so each stay says so and links to the place's other stays on Booking.com for the same nights. In each plan the flights share one card and the transfers another, the way there and the way back marked apart; each kind of line has its schedule colour, and each link shows its site's logo (a flight, its airline's), fetched and cached by the server. Plans show one at a time: the place buttons, the arrows, the plan names above, the arrow keys or a swipe move between them. Change the brief reopens the form with your answers filled in, to change them and plan again. Create this trip turns a plan into a trip: its places, its flights, stays, car and transfers as ideas marked "Not booked yet", a budget plan from the prices, and to-dos to book each part and get insurance. Nothing is booked for you. The planner needs the AI gateway; with a Tavily key it also searches the web for real prices, and without the gateway it gives search links with your dates filled in.

**Copy a trip.** Copy any trip to new dates from its banner, or start a new trip from an earlier one on the new trip page. Choose what comes along: places and plans, bookings, to-dos, the shared packing list, and the budget plan. Everything dated moves by the same number of days. Copied flights, trains and stays arrive as ideas marked "Not booked yet", since the new dates aren't booked; tap Booked it once they are. Expenses, documents, confirmation numbers, seats, ticked boxes, and other travelers stay with the original, and whoever copies it is the new trip's admin.

**A link for family.** Admins can make a read-only link from the Share dialog for people who aren't on the trip. It opens without an account and shows the route, flights, stays, and each day's plans, with no money, documents, notes, confirmation numbers, seats, or addresses. A new link stops the old one, and admins can turn it off. Visitors can switch its language from the top of the page. The page isn't indexed by search engines.

**Places.** Add destinations with dates and notes. Search places with Google Maps, then see them on the trip map. Flights and stays sit alongside those destinations, with confirmation numbers and the travelers on each flight. The flight form suggests airports and airlines as you type, from bundled OurAirports and OpenFlights data, and Look up fills the airline, airports, terminals, and scheduled local times from a flight number and date through AeroDataBox. Each flight is one leg. When a flight number stops on the way (QF1 flies Sydney → Singapore, then Singapore → London), Look up adds every leg as its own flight, or only the leg you are on, and the schedule shows the stop or layover between them. Flights show the airline's logo and, when looked up, the flying time. Trains, buses, ferries, and car hire are bookings of their own too, with the operator, route, times, confirmation number, seats, the travelers on board, and an optional cost. While travelers use the app, Packstork checks upcoming flights against the airline's schedule (once a day, every 3 hours in the last two days) and notifies everyone on a flight when its times or terminals change.

**Weather.** Each destination loads a daily forecast from [Open-Meteo](https://open-meteo.com/): temperature, rain, wind, and conditions. Past dates use the archive; upcoming dates use the forecast.

**Schedule.** Lay the days out as a timeline or a board and add activities with times, places, notes, and tags. A plan or activity can run all day or repeat on chosen days of the week. While the trip is on, its home page opens on Today: the next thing on the plan with a countdown, what's on now, tonight's stay, today's weather, and the next flight with a reminder when online check-in usually opens.

**Ask Packstork.** Every trip has an assistant tab. What's missing lists, without AI, the nights with no stay, flights with no ride to or from the airport, ideas still not booked within a month of the trip, and a trip with no insurance. Ask for anything else in your own words ("a cheaper stay for the last three nights", "a day trip on a day off", "rain on Thursday: what can we do indoors?"). The assistant reads the trip's places, dates and bookings (never names or emails), searches the web and checks flight schedules when it can, and suggests changes: stays, flights, transport, activities, to-dos and budget rows, each with a price, a link and why. Nothing changes until someone on the trip ticks the changes they want and adds them; they arrive as ideas marked "Not booked yet" and everyone on the trip is notified. Proposals are checked against the trip's dates and places before they're shown. Questions count toward the same daily limit as the planner (`PLANNER_DAILY_RUNS`).

**Booked or not yet.** A flight, train or stay is either booked or an idea that nobody has booked yet (a copied booking, or part of a plan from the trip planner). Ideas show "Not booked yet" on the schedule and stays pages, with a Book link and price estimate when there is one, and a Booked it button. Until then they stay off the family link, the calendar feed, the Today card, flight-change alerts and the offline copy.

**Calendar feed.** Turn on a private calendar link in your profile and subscribe to it from Google Calendar, Apple Calendar, or Outlook. It lists every trip you're on, your booked flights and trains, stay check-ins and check-outs, and each day's plans, and your calendar app picks up changes by itself. Anyone with the link can read it, so the profile can give it a new address or turn it off.

**Money.** Track planned and actual expenses in the trip currency, with exchange rates when someone pays in another currency. Split a cost equally, by exact amounts, or by percent, then record settlements so balances stay current. Budget sheets cover flights, lodging, cars, and custom tables, and a row can become a real expense when it is paid. Attach a receipt photo or PDF to an expense; with the AI gateway configured, Packstork reads the merchant, total, currency, date, and category from it and fills the form in. On Settle up, whoever owes money sees buttons to pay straight away, from the PayPal.me, Bit, and PayBox details the other traveler saved on their profile, after "Pay with", each showing just the service's own wordmark on its colour (the name is read out by screen readers and shown on hover). Only the options a traveler saved are shown, and each one can be hidden from Settle up on its own. PayPal.me opens with the amount filled in. Bit and PayBox take a payment link on the app's own domain, which opens directly, or a phone number. When one of them is empty and the profile phone is an Israeli mobile, the profile offers that number to fill it in. Neither app accepts a recipient or an amount in a link, so a phone number button opens the app (Bit on Android, PayBox through its own app link; on an iPhone, Bit's App Store page, where Open launches it) and copies the number to paste in.

**Documents and insurance.** Keep passports and other personal documents on your account, then attach the ones a trip needs. Trip files and insurance policies (provider, dates, policy number, and an optional receipt) stay with the group. Images and PDFs are both accepted, and PDFs open in the browser's viewer to read or print. A trip's countries follow its places: adding or moving a place adds its country, found from its spot on the map, and a trip with places but no countries gets them the next time it opens. The Documents page also shows what each country on the trip asks of each traveler's passport (visa-free and for how long, ETA, e-visa, visa on arrival, or a visa), from the passports saved on their profile or else their home country. It warns when your passport runs out less than six months after the trip, and links to IATA's Travel Centre to check the official rules. The rules come from the MIT-licensed [Passport Index dataset](https://github.com/ilyankou/passport-index-dataset), bundled with the app. With the AI gateway configured, Packstork reads the document number and dates from an upload, and fills in an insurance policy's provider, type, number, dates, insured travelers, and premium from the policy file.

**Closet and packing.** Build a closet of clothes with temperature ranges, weather, and activities, or upload a photo and let Packstork fill in the item. Packstork suggests what to pack from the forecast and the day’s plans. With the Neon AI Gateway configured, a packing agent chooses from the closet and explains each piece; otherwise a weather-and-activity score does the same job. Check items into luggage, and keep a shared list of things everyone should bring. Each person picks which of their own bags a shared item goes in (or leaves it on their default bag), and checking it packs their copy there.

**To-dos and reminders.** Keep a trip to-do list for things like setting up an eSIM or buying insurance. A to-do is for everyone, where each person ticks off their own, or for one traveler, and is due a number of days before the trip, so it moves when the dates do. On the due day, at 9:00 in each person's own time zone (taken from their browser), Packstork reminds whoever hasn't done it yet in the bell and with a push alert. You can add earlier nudges (1 week, 2 weeks or 1 month before the due date), and anyone still not done gets one last nudge on the first day of the trip. Each reminder goes out once; if several were missed, only the latest is sent. Ticking a to-do off stops the rest. A cron job on the server calls `POST /api/cron/reminders` every 15 minutes to send them. The trip home page shows what's due soon.

**Account.** Sign in with Google or with email and password. Accounts are for people aged 16 and over (`src/lib/age.ts`): sign-up checks the birth date, and a new Google account gives one before it can use the app. Your profile holds a photo, contact details, and home country, which is used for destination flags. Confirmation and password-reset emails use a branded HTML template with a plain-text fallback.

**Privacy and terms.** Anyone can read the Privacy Policy and Terms of Use at `/privacy` and `/terms`, in all six languages. Each language's text is in `src/legal`, and a test checks that they all have the same sections, links and facts. If you run your own copy, put your own name, contact email and country in `src/lib/legal.ts`, and change the text to match the services you use.

**Install it.** Packstork is a progressive web app. Install it from the profile page, which shows the browser's own install dialog where there is one and says how to add it to the home screen on an iPhone. It then opens in its own window, with shortcuts to Trips and Closet. A service worker (`public/sw.js`) keeps Next's built files on the device so the app opens quickly, shows an offline page when there's no connection, and delivers push notifications. Alerts are turned on once per device from the bell, which reads the device's subscription back on every visit and can turn them off again. Each notice is stored in all six languages, so the bell follows the app's language when it's read; names and titles inside a notice keep their own direction. Notices from before that are matched to their message the first time the bell loads them. Pages and API responses are never cached, so nobody's trips stay on a shared device. The one exception is the offline copy: while you're signed in, Packstork keeps a read-only copy of trips that are on or start within two weeks (days, plans, stays, and the documents attached to them, up to 30 MB) in the browser's storage, and refreshes it every 15 minutes. Offline, the offline page shows those trips. Signing out, or another person signing in, deletes it. The worker is only registered in production builds.

## Stack

- [Next.js](https://nextjs.org) 16 and React 19
- PostgreSQL with [Prisma](https://www.prisma.io) 7
- [Auth.js](https://authjs.dev) (email and password, plus Google)
- Tailwind CSS and Base UI
- Optional AI features through the [Neon AI Gateway](https://neon.com) and the AI SDK
- Uploads in `./uploads` locally, or any S3-compatible store such as Cloudflare R2. A file is deleted with the record that uses it (or when it is replaced), including when a trip or account is deleted
- Installable as an app (PWA), with an offline page and optional push notifications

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

[`deploy/README.md`](deploy/README.md) walks through the setup behind [packstork.com](https://packstork.com): nginx in front, the app under systemd, release-by-release deploys with `deploy/deploy.sh`, and nightly backups with `deploy/backup.sh`.
