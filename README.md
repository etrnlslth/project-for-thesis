# Startup Store MVP

A production-style ecommerce MVP for a small startup, built as a fast AI-assisted full-stack project.

## Stack

- Next.js 14 (App Router, TypeScript)
- Prisma ORM
- SQLite (default local database)
- JWT cookie auth
- Zod validation

## Features

- Landing page
- Product listing with category filtering and search
- Product details page
- Shopping cart (client-side local storage)
- Checkout form + order creation
- User registration/login/logout
- Profile page with update flow
- Order history
- Admin panel
- Product create/edit/delete with stock management
- Basic order management (status update)
- Contact/support form

## Project Structure

- `src/app` - pages and API routes
- `src/components` - reusable UI components
- `src/lib` - shared server/client helpers (auth, prisma, validation, utils)
- `prisma/schema.prisma` - database models
- `prisma/seed.ts` - sample data seeding

## Environment

Copy `.env.example` to `.env` and set values:

```bash
cp .env.example .env
```

Required env vars:

- `DATABASE_URL` (default uses SQLite file)
- `JWT_SECRET`

## Setup & Run

```bash
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
npm run dev
```

Open http://localhost:3000

## Demo Accounts

After seeding:

- Admin
  - Email: `admin@startupstore.dev`
  - Password: `admin12345`
- Customer
  - Email: `customer@example.com`
  - Password: `password123`

## API Highlights

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/users/me`
- `PATCH /api/users/me`
- `GET /api/products`
- `POST /api/products` (admin)
- `PATCH /api/products/:id` (admin)
- `DELETE /api/products/:id` (admin)
- `POST /api/orders/checkout`
- `GET /api/orders`
- `GET /api/admin/orders` (admin)
- `PATCH /api/admin/orders/:id` (admin)
- `POST /api/support`

## Notes

- Product prices are stored in cents.
- Cart state is stored in browser local storage.
- This codebase is intentionally MVP-oriented for speed and practicality.
