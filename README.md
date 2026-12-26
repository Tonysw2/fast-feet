# Fast Feet

Fast Feet is a REST API for a delivery company. Admins manage couriers, recipients and orders, and couriers pick up and deliver the orders near them.

This is a course project (Rocketseat).

## Table of Contents

- [Features](#features)
- [Technologies](#technologies)
- [Architecture](#architecture)
- [Installation and Setup](#installation-and-setup)
- [Tests](#tests)
- [Environment Variables](#environment-variables)

## Features

- **Access Control:** Sign in with CPF and password, with separate permissions for admins and couriers.
- **Courier, Recipient and Order Management:** Admins can create, list, edit and delete all of them.
- **Nearby Orders:** Couriers can list the waiting orders within 50 km of their location.
- **Delivery Flow:** Orders go from waiting to picked up, and then to delivered or returned. Only the courier who picked up an order can deliver or return it.
- **Proof of Delivery:** A photo is required to mark an order as delivered.
- **Notifications:** A notification is saved for the recipient every time the order status changes.

## Technologies

- **Language:** TypeScript
- **Framework:** NestJS
- **ORM:** Prisma
- **Database:** PostgreSQL
- **File Storage:** Cloudflare R2
- **Authentication:** JWT (RS256) with Passport
- **Tools and Libraries:**
  - Zod
  - Vitest
  - Supertest
  - Docker
  - Biome

## Architecture

The project follows Clean Architecture and Domain-Driven Design (DDD) concepts:

- `src/core`: shared building blocks, such as entities, domain events and error handling
- `src/domain`: business rules and use cases, split into `delivery` and `notification`
- `src/infra`: NestJS controllers, database, authentication and storage

When the status of an order changes, the `delivery` domain emits an event. Subscribers listen to it and call the `notification` use case, so the order use cases do not deal with notifications.

## Installation and Setup

### Prerequisites

- Node.js
- pnpm 10
- Docker

### Running the API

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Create a `.env` file with the [environment variables](#environment-variables).
3. Start the database:
   ```bash
   docker compose up -d
   ```
4. Generate the Prisma client and run the migrations:
   ```bash
   pnpm prisma generate
   pnpm prisma migrate deploy
   ```
5. Create a sample admin and courier (see `prisma/seed.ts` for the credentials):
   ```bash
   pnpm prisma db seed
   ```
6. Start the development server:
   ```bash
   pnpm start:dev
   ```

The API runs at `http://localhost:3000`.

## Tests

There are 57 test files: 32 with unit tests and 25 with end-to-end tests.

```bash
# unit tests
pnpm test

# end-to-end tests
pnpm test:e2e
```

The end-to-end tests need the database running, and each file uses its own database schema. They also need the [environment variables](#environment-variables), but the R2 values can be placeholders.

## Environment Variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | With the Docker database: `postgresql://fastfeet:fastfeet@localhost:5432/fastfeet` |
| `JWT_SECRET_KEY` | RSA private key, encoded in base64 |
| `JWT_PUBLIC_KEY` | RSA public key, encoded in base64 |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account that owns the R2 bucket |
| `AWS_BUCKET_NAME` | R2 bucket name |
| `AWS_ACCESS_KEY_ID` | R2 access key |
| `AWS_SECRET_ACCESS_KEY` | R2 secret key |

To generate the JWT keys:

```bash
openssl genrsa -out private.pem 2048
openssl rsa -in private.pem -pubout -out public.pem
openssl base64 -A -in private.pem
openssl base64 -A -in public.pem
```

Do not commit the `.pem` files.
