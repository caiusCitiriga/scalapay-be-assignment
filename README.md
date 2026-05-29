# Scalapay Products Service

A NestJS REST API that manages products for an e-commerce platform, backed by MySQL via Sequelize. Built as part of the Scalapay back-end engineering assignment.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Option A – Docker (recommended)](#option-a--docker-recommended)
  - [Option B – Local Setup](#option-b--local-setup)
- [Environment Variables](#environment-variables)
- [Authentication](#authentication)
- [API Reference](#api-reference)
  - [Auth](#auth)
  - [Products](#products)
- [Response Envelope](#response-envelope)
- [Rate Limiting](#rate-limiting)
- [Running Tests](#running-tests)
- [Test Coverage](#test-coverage)
- [Project Structure](#project-structure)

---

## Features

**Assignment requirements:**

- Full products CRUD — create, list (paginated), get by ID, update stock, delete
- Sequelize model with `id`, `productToken` (unique), `name`, `price` (decimal), `stock` (integer)
- Input validation via `class-validator` on every request body and query param
- Meaningful HTTP error codes and messages for all failure scenarios
- TypeScript throughout, with strict typing

**Added on top of the requirements:**

- **JWT authentication** — all product endpoints are protected; a test user is automatically seeded on startup so you can start making authenticated requests right away without any manual DB setup
- **Global response envelope** — every response, success or error, is wrapped in a consistent `{ data, statusCode, message? }` shape
- **Rate limiting** — 10 requests per 60-second window per client, applied globally
- **Helmet** — security headers set on every response
- **Swagger UI** — interactive API docs available at `/swagger` (can be toggled off via env var)
- **Docker setup** — a `docker-compose.yml` spins up the API and a MySQL 8 container together, with a healthcheck so the app only starts once the database is ready; data is persisted via a named volume

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | NestJS 11 |
| ORM | Sequelize + sequelize-typescript |
| Database | MySQL 8 |
| Auth | JWT (`@nestjs/jwt`) + bcrypt |
| Validation | class-validator + class-transformer |
| Docs | @nestjs/swagger |
| Tests | Jest + Supertest |
| Runtime | Node.js 22 |

---

## Getting Started

### Option A – Docker (recommended)

The only prerequisite is having Docker and Docker Compose installed.

```bash
# Clone the repo, then:
docker compose up --build
```

That's it. Compose will:
1. Pull MySQL 8 and wait for it to be healthy
2. Build the NestJS image (multi-stage, production-optimised)
3. Start the API on port `3000`

The app will be available at `http://localhost:3000`. Swagger UI is at `http://localhost:3000/swagger`.

To stop and keep your data:
```bash
docker compose down
```

To stop and wipe the database volume:
```bash
docker compose down -v
```

---

### Option B – Local Setup

**Prerequisites:** Node.js 22+, a running MySQL instance.

```bash
npm install
```

Create a `.env` file in the project root (or copy the example below) and fill in your database details:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=test
DB_USERNAME=root
DB_PASSWORD=root
JWT_SECRET=super_secret
TEST_USERNAME=scalapay_test
TEST_PASSWORD=scalapay_test
GATEWAY_PORT=3000
GATEWAY_ALLOWED_REST_ORIGINS=*
GATEWAY_ACCEPT_UNKNOWN_ORIGINS=true
ENABLE_SWAGGER=true
```

Make sure the target database exists, then start the server:

```bash
# Development (watch mode)
npm run start:dev

# Production build
npm run build
npm run start:prod
```

Sequelize runs with `synchronize: true`, so the `products` and `users` tables are created automatically on first boot — no migrations to run.

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DB_HOST` | MySQL host | `localhost` |
| `DB_PORT` | MySQL port | `3306` |
| `DB_NAME` | Database name | `test` |
| `DB_USERNAME` | Database user | `root` |
| `DB_PASSWORD` | Database password | `root` |
| `JWT_SECRET` | Secret used to sign and verify JWT tokens. Change this in any real environment. | `super_secret` |
| `TEST_USERNAME` | Username for the test account seeded automatically on startup | `scalapay_test` |
| `TEST_PASSWORD` | Password for that test account | `scalapay_test` |
| `GATEWAY_PORT` | Port the HTTP server listens on | `3000` |
| `GATEWAY_ALLOWED_REST_ORIGINS` | Comma-separated list of allowed CORS origins. Use `*` to allow all. | `*` |
| `GATEWAY_ACCEPT_UNKNOWN_ORIGINS` | When `true`, requests with no `Origin` header are allowed (handy for curl / Postman). Set to `false` to enforce strict origin checking. | `true` |
| `ENABLE_SWAGGER` | Set to `false` to disable the Swagger UI | `true` |

> **Note on `DB_HOST` with Docker:** the `docker-compose.yml` overrides `DB_HOST` to `db` (the MySQL service name) automatically, so you don't need to change your `.env` when running via Compose.

---

## Authentication

All product endpoints require a valid JWT passed as a Bearer token. The easiest way to get one is through `POST /api/auth/token`.

A test user (`scalapay_test` / `scalapay_test` by default) is seeded automatically every time the app starts, so you can authenticate immediately without touching the database.

```bash
curl -X POST http://localhost:3000/api/auth/token \
  -H "Content-Type: application/json" \
  -d '{"username": "scalapay_test", "password": "scalapay_test"}'
```

Copy the token from the response and include it on all subsequent requests:

```bash
curl http://localhost:3000/api/products/all \
  -H "Authorization: Bearer <your_token_here>"
```

Alternatively, paste the token into the Swagger UI via the **Authorize** button at the top of the page.

---

## API Reference

All routes are prefixed with `/api`. Every response is wrapped in the [response envelope](#response-envelope) described below.

---

### Auth

#### `POST /api/auth/token` — Sign in

Public endpoint — no token needed. Returns a JWT on successful authentication.

**Request body:**

```json
{
  "username": "scalapay_test",
  "password": "scalapay_test"
}
```

**Success `200`:**

```json
{
  "data": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "statusCode": 200
}
```

**Errors:**

| Status | When |
|---|---|
| `401` | Wrong username or password |
| `500` | Unexpected server error |

---

#### `GET /api/auth/me` — Get current user

Returns the authenticated user's ID. Handy for verifying a token is valid.

**Headers:** `Authorization: Bearer <token>`

**Success `200`:**

```json
{
  "data": 1,
  "statusCode": 200
}
```

**Errors:**

| Status | When |
|---|---|
| `401` | Missing or invalid token |

---

### Products

All product endpoints require `Authorization: Bearer <token>`.

---

#### `GET /api/products/all` — List products (paginated)

**Query params:**

| Param | Type | Default | Description |
|---|---|---|---|
| `limit` | number | `20` | How many items to return |
| `offset` | number | `0` | How many items to skip |

```bash
curl "http://localhost:3000/api/products/all?limit=5&offset=0" \
  -H "Authorization: Bearer <token>"
```

**Success `200`:**

```json
{
  "data": {
    "rows": [
      {
        "id": 1,
        "productToken": "SKU-BLUE-TSHIRT-001",
        "name": "Blue T-Shirt",
        "price": "29.990",
        "stock": 100
      }
    ],
    "count": 1
  },
  "statusCode": 200
}
```

`count` is the total number of records in the database (before pagination), which you can use to calculate page counts on the client side.

**Errors:**

| Status | When |
|---|---|
| `401` | Missing or invalid token |
| `500` | Unexpected server error |

---

#### `GET /api/products/:id` — Get a single product

```bash
curl http://localhost:3000/api/products/1 \
  -H "Authorization: Bearer <token>"
```

**Success `200`:**

```json
{
  "data": {
    "id": 1,
    "productToken": "SKU-BLUE-TSHIRT-001",
    "name": "Blue T-Shirt",
    "price": "29.990",
    "stock": 100
  },
  "statusCode": 200
}
```

**Errors:**

| Status | When |
|---|---|
| `400` | `:id` is not a valid integer |
| `401` | Missing or invalid token |
| `404` | No product with that ID |
| `500` | Unexpected server error |

---

#### `POST /api/products` — Create a product

**Request body:**

| Field | Type | Constraints |
|---|---|---|
| `name` | string | required |
| `productToken` | string | required, must be unique across all products |
| `price` | string | required, decimal with 1–3 decimal digits (e.g. `"9.9"` or `"199.990"`) |
| `stock` | integer | required, >= 0 |

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Blue T-Shirt",
    "productToken": "SKU-BLUE-TSHIRT-001",
    "price": "29.990",
    "stock": 100
  }'
```

**Success `201`:**

```json
{
  "data": {
    "id": 1,
    "productToken": "SKU-BLUE-TSHIRT-001",
    "name": "Blue T-Shirt",
    "price": "29.990",
    "stock": 100
  },
  "statusCode": 201
}
```

**Errors:**

| Status | When |
|---|---|
| `400` | Validation failure — missing fields, wrong types, invalid decimal, negative stock |
| `400` | A product with the same `productToken` already exists |
| `401` | Missing or invalid token |
| `500` | Unexpected server error |

---

#### `PATCH /api/products/:id` — Update stock

Only the `stock` field is updatable through this endpoint.

**Request body:**

| Field | Type | Constraints |
|---|---|---|
| `stock` | integer | required, >= 0 |

```bash
curl -X PATCH http://localhost:3000/api/products/1 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"stock": 50}'
```

**Success `200`:**

```json
{
  "data": {
    "id": 1,
    "productToken": "SKU-BLUE-TSHIRT-001",
    "name": "Blue T-Shirt",
    "price": "29.990",
    "stock": 50
  },
  "statusCode": 200
}
```

**Errors:**

| Status | When |
|---|---|
| `400` | `:id` is not a valid integer, `stock` is missing, or `stock` is negative |
| `401` | Missing or invalid token |
| `404` | No product with that ID |
| `500` | Unexpected server error |

---

#### `DELETE /api/products/:id` — Delete a product

```bash
curl -X DELETE http://localhost:3000/api/products/1 \
  -H "Authorization: Bearer <token>"
```

**Success `200`:**

```json
{
  "data": true,
  "statusCode": 200
}
```

**Errors:**

| Status | When |
|---|---|
| `400` | `:id` is not a valid integer |
| `401` | Missing or invalid token |
| `404` | No product with that ID |
| `500` | Unexpected server error |

---

## Response Envelope

Every response — success or error — comes wrapped in the same shape:

```json
{
  "data": "<payload>",
  "statusCode": 200,
  "message": "only present on non-2xx responses"
}
```

This is applied globally by `BaseResponseInterceptor`, so the structure is always predictable regardless of which endpoint you hit. All Swagger response schemas reflect this wrapper.

---

## Rate Limiting

A global throttle of **10 requests per 60 seconds** per client is enforced using `@nestjs/throttler`. Requests that go over this limit get a `429 Too Many Requests` response. This applies to all endpoints including auth.

---

## Running Tests

```bash
# Unit + integration tests
npm test

# Watch mode
npm run test:watch

# With coverage report
npm run test:cov

# End-to-end tests
npm run test:e2e
```

No running database is needed for any of these — all external dependencies (Sequelize models, JwtService, etc.) are fully mocked.

---

## Test Coverage

**133 tests across 15 test suites — all passing.**

| | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| **Overall** | **100%** | **91%** | **100%** | **100%** |

The branch gap (91%) comes from a small number of defensive catch-block paths and constructor side-effects that are intentionally hard to trigger in unit tests without disproportionate complexity. Every meaningful path is covered.

Here's what each suite tests:

**Products module**

| Suite | What it covers |
|---|---|
| `products.controller.spec.ts` | All five controller actions; correct delegation to `ProductsService`; correct HTTP exception mapping (`404`, `400`, `500`) |
| `products.service.spec.ts` | All five service methods; plain-object serialisation via `toJSON()`; `DuplicatedProductError` on unique constraint; `ProductNotFoundError` on null result; `GenericProductError` on DB failure |
| `products-repo.service.spec.ts` | Sequelize repo layer; `findAndCountAll` pagination arguments; `update`+`findByPk` sequence for stock updates; `boolean` return value from `destroy` |
| `products.integration.spec.ts` | Full HTTP layer via Supertest; routing, `ValidationPipe`, `ParseIntPipe`, and `BaseResponseInterceptor` envelope — without a live DB or auth guard |

**Auth module**

| Suite | What it covers |
|---|---|
| `auth.controller.spec.ts` | JWT-string return on success; `UnauthorizedException` mapping for both `UserNotFoundError` and `InvalidCredentialsError`; `sub` extraction in `GET /auth/me` |
| `auth.service.spec.ts` | Full sign-in flow; bcrypt failure path; JWT signing failure path; constructor-time test-user seeding (both "exists" and "missing" branches) |
| `jwt-auth.guard.spec.ts` | Public-route bypass; missing/invalid token rejection; origin allowlist enforcement; unknown-origin flag; `req.user` population on valid token |
| `users-repo.service.spec.ts` | `getByUsername` and `create` |
| `auth.utils.spec.ts` | Salt uniqueness; hashing determinism across same/different salts; `isValidPassword` correctness |

**Core**

| Suite | What it covers |
|---|---|
| `base-response.interceptor.spec.ts` | Envelope wrapping for 2xx (no message), 3xx, and 5xx responses |
| `pagination.model.spec.ts` | `sanitizeLimit` and `sanitizeOffset` with `0`, `NaN`, `Infinity`, `-Infinity`, and `undefined` inputs |
| `config.spec.ts` | Missing env vars throw; type coercions (port → number, flag → boolean) |
| `user.decorator.spec.ts` | `@ReqUser()` extracts `req.user` correctly |
| `error.utils.spec.ts` | `getMessageError` handles both `Error` instances and non-error thrown values |
| `base-response.model.spec.ts` | `BaseResponseDto` shape |

**End-to-end (`npm run test:e2e`)**

`test/products.e2e-spec.ts` boots the full auth and products stack — real `JwtModule`, real `JwtAuthGuard`, real `ValidationPipe`, real `BaseResponseInterceptor` — with only the database repos swapped out for mocks, so no live MySQL instance is needed.

The setup phase calls `POST /api/auth/token` using a real bcrypt-hashed password and a real JWT secret, obtaining an actual signed token. That same token is then used across every subsequent request, making these tests as close to real HTTP traffic as possible without a running database.

| Test | What it verifies |
|---|---|
| `POST /api/auth/token` | Returns a properly structured JWT (three dot-separated segments) |
| `GET /api/products/all` | Authenticated request returns the paginated list in the response envelope |
| `POST /api/products` | Authenticated request creates a product and returns it with `201` |
| `GET /api/products/:id` | Authenticated request returns the correct product by ID |
| `PATCH /api/products/:id` | Authenticated request updates stock and returns the full updated product |
| `DELETE /api/products/:id` | Authenticated request deletes the product and returns `true` |
| `GET /api/products/all` (no token) | Unauthenticated request is rejected with `403` |

---

## Project Structure

```
src/
├── main.ts                            # Bootstrap (Helmet, CORS, ValidationPipe, Swagger)
├── app.module.ts                      # Root module (Sequelize, Throttler, Auth, Products)
├── core/
│   ├── base/
│   │   └── base-response.model.ts     # Global response DTO + Swagger helper decorators
│   ├── config/
│   │   └── config.ts                  # Typed env-var accessor (throws on missing vars)
│   ├── decorators/
│   │   ├── public-route.decorator.ts  # @Public() — skips JWT guard on a route
│   │   └── user.decorator.ts          # @ReqUser() — extracts req.user in controllers
│   ├── interceptors/
│   │   └── base-response.interceptor.ts
│   └── models/
│       └── pagination.model.ts
└── modules/
    ├── auth/
    │   ├── auth.controller.ts
    │   ├── dto/sign-in.dto.ts
    │   ├── guards/jwt-auth.guard.ts   # Verifies JWT + enforces origin allowlist
    │   ├── models/user.model.ts       # Sequelize User model
    │   └── services/
    │       ├── auth/auth.service.ts   # Sign-in logic + test-user seeding
    │       └── users-repo/users-repo.service.ts
    └── products/
        ├── products.controller.ts
        ├── dtos/
        │   ├── create-product.dto.ts
        │   ├── update-product.dto.ts
        │   └── product-response.dto.ts  # Swagger response type
        ├── models/product.model.ts       # Sequelize Product model
        └── services/
            ├── products.service.ts       # Business logic layer
            └── products-repo.service.ts  # DB access layer
```

<p style="text-align:center">Made with ❤️ by Caius Citiriga</p>