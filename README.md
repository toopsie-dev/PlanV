# PlanV

**PlanV: Smart Planner System**  
**Plan it. Own it. Win it.**

PlanV is a smart planning system that helps you organize tasks, schedules, and goals in one place. This personal web app tracks daily activities, reusable checklists, item notes, reminders, and completion history.

## Features

- Personal account with secure password hashing and signed sessions
- Empty first-run setup with no default categories, templates, or activities
- Categories and reusable checklist templates
- Archive and restore templates
- Fresh checklist runs that preserve template and history data
- Item statuses, notes, and progress tracking
- Timezone-aware dates and reminders
- Daily, weekly, monthly, and custom-day recurrence
- Dashboard reminders and a daily scheduled job
- Completed-run history and search
- JSON data export
- Responsive desktop and mobile interface

## Stack

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS 4 with a custom daisyUI theme
- PostgreSQL on Neon Free
- Prisma ORM
- date-fns and date-fns-tz for timezone-aware scheduling
- Vercel Cron for reminder processing
- Vitest for unit tests

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the values. Prisma CLI reads `.env`; Next.js also supports `.env.local`, but using `.env` avoids migration configuration issues:

   ```bash
   DATABASE_URL="your-neon-connection-string"
   AUTH_SECRET="a-secure-random-value-of-at-least-32-characters"
   CRON_SECRET="a-different-secure-random-value"
   ```

3. Generate the Prisma client and apply the database migration:

   ```bash
   npm run db:generate
   npm run db:deploy
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`. On first visit, create the planner account. The planner starts empty.

> Prisma migrations target PostgreSQL. SQLite is intentionally not used because it is not persistent on Vercel serverless hosting.

## Free hosting deployment

### 1. Neon

Create a free PostgreSQL project in [Neon](https://neon.com). Copy its pooled connection string into `DATABASE_URL`.

### 2. Vercel

Import the repository into Vercel and configure:

- `DATABASE_URL`
- `AUTH_SECRET`
- `CRON_SECRET`

Run `npm run db:deploy` against the production database before opening the deployed app. Then deploy the Next.js app.

The included `vercel.json` runs `/api/cron/reminders` once daily. Vercel Cron sends the `CRON_SECRET` as a Bearer token. For manual testing:

```bash
curl -H "Authorization: Bearer your-cron-secret" https://your-app.vercel.app/api/cron/reminders
```

## Data and backup

Use **Settings → Export JSON** regularly. The export contains your profile, templates, checklist history, item notes, and recurrence rules.

## Available scripts

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript checks
npm run test         # Run unit tests
npm run db:generate  # Generate Prisma client
npm run db:deploy    # Apply committed migrations
npm run db:seed      # Optional seed using SEED_EMAIL and SEED_PASSWORD
```

## Free-tier notes

Neon Free and Vercel Hobby are sufficient for a low-traffic personal planner. Free plans and limits can change, so monitor usage and keep exports. Neon may suspend compute after inactivity and resume it when the app is accessed.
