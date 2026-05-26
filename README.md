# CampusCompass

CampusCompass is a production-oriented MVP for Track B: College Discovery Platform. It helps students browse colleges, compare 2-3 options, save colleges, and revisit saved comparison sets.

## Tech Stack

- Next.js App Router, React, TypeScript
- TailwindCSS
- Next.js API Routes
- PostgreSQL with Prisma ORM
- Signed HTTP-only cookie authentication
- Zod validation
- TanStack Query for client-side API caching

## Features

- College listing with backend search, filters, and pagination
- College detail page with overview, courses, placements, and reviews
- Compare colleges with persisted local selection and saved comparison sets
- Signup, login, logout, protected saved page, and saved colleges

## Project Structure

```txt
app/             Next.js routes, API routes, app shell
components/      Reusable UI and layout components
features/        Feature-level screens and workflows
hooks/           Client state and data hooks
lib/             Prisma, auth, API response, utilities
services/        Database/business query services
validators/      Zod schemas
types/           Shared TypeScript types
constants/       App constants
prisma/          Prisma schema and seed data
```

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

3. Set `DATABASE_URL` to a PostgreSQL database and set a long `AUTH_SECRET`.

4. Run migrations and seed data:

```bash
npm run prisma:migrate
npm run prisma:seed
```

5. Start the app:

```bash
npm run dev
```

Demo account after seeding:

```txt
student@campuscompass.dev
Password@123
```

## Useful Commands

```bash
npm run typecheck
npm run lint
npm run build
npm run prisma:generate
```

## Environment Variables

```txt
DATABASE_URL
AUTH_SECRET
NEXT_PUBLIC_APP_URL
```

## Deployment: Vercel + Neon

1. Create a Neon PostgreSQL project and copy the pooled connection string.
2. Add `DATABASE_URL`, `AUTH_SECRET`, and `NEXT_PUBLIC_APP_URL` in Vercel project settings.
3. Deploy the repository to Vercel.
4. Run Prisma migration against Neon:

```bash
npx prisma migrate deploy
```

5. Seed the production database only if mock data is required:

```bash
npm run prisma:seed
```

The `build` script runs `prisma generate` before `next build`, which keeps Vercel deployments compatible with Prisma Client generation.
