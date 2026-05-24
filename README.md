# InvestLens — Node.js / Express Backend

A complete REST API for the **InvestLens AI Product Interest Analyzer** frontend.

---

## Stack

| Layer        | Choice                    |
|--------------|---------------------------|
| Runtime      | Node.js 18+               |
| Framework    | Express 4                 |
| Database     | SQLite via `better-sqlite3` |
| Auth         | JWT (jsonwebtoken)        |
| Passwords    | bcryptjs                  |
| Validation   | express-validator         |
| AI           | Anthropic API (optional, falls back to deterministic mock) |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — at minimum set JWT_SECRET

# 3. Seed demo data
npm run seed

# 4. Start the server
npm run dev      # development (nodemon)
npm start        # production
```

The server starts on **http://localhost:3000** (configurable via `PORT`).

### Demo accounts (password: `demo1234`)
| Email | Role |
|-------|------|
| admin@demo.com | admin |
| priya@demo.com | investor |
| rahul@demo.com | investor |

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | HTTP port |
| `JWT_SECRET` | *(required)* | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | `7d` | JWT expiry |
| `DB_PATH` | `./data/investlens.db` | SQLite file path |
| `ANTHROPIC_API_KEY` | *(optional)* | Enables real AI generation/ranking |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed origins |

---

## API Reference

### Auth

| Method | Path | Auth | Body | Description |
|--------|------|------|------|-------------|
| `POST` | `/api/auth/signup` | — | `{ name, email, password, role? }` | Register. `role` defaults to `investor` |
| `POST` | `/api/auth/login` | — | `{ email, password }` | Returns `{ token, user }` |
| `GET` | `/api/auth/me` | ✅ | — | Returns current user |

---

### Products

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/products` | optional | List products. Query: `category`, `city`, `areaType`, `published` |
| `GET` | `/api/products/meta` | — | Returns `{ categories[], cities[] }` |
| `GET` | `/api/products/:id` | optional | Get single product |
| `POST` | `/api/products` | admin | Create product manually |
| `PUT` | `/api/products/:id` | admin | Update product fields |
| `DELETE` | `/api/products/:id` | admin | Delete product + its reviews |
| `POST` | `/api/products/:id/toggle-publish` | admin | Flip published flag |
| `POST` | `/api/products/generate` | admin | AI-generate a product draft |

#### POST /api/products/generate
```json
{
  "category": "Agriculture",
  "city": "Nashik",
  "areaType": "rural"
}
```
Returns a **draft** object (not yet saved). POST the draft to `/api/products` to publish.

---

### Reviews

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/products/:productId/reviews` | — | Reviews for one product |
| `POST` | `/api/products/:productId/reviews` | investor | Leave a review (one per product) |
| `GET` | `/api/reviews/mine` | investor | All of the current investor's reviews |
| `PUT` | `/api/reviews/:id` | investor | Edit own review |
| `DELETE` | `/api/reviews/:id` | investor / admin | Delete review |

After every review write the AI ranking re-runs and updates `urban_score` / `rural_score` on the product.

#### POST /api/products/:productId/reviews
```json
{
  "rating": 5,
  "interestLevel": "High",
  "city": "Nashik",
  "areaType": "rural",
  "comment": "Strong unit economics."
}
```

---

### Compare List

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/api/compare` | ✅ | Get compare list (max 3 products) |
| `POST` | `/api/compare/:productId` | ✅ | Add product |
| `DELETE` | `/api/compare/:productId` | ✅ | Remove one product |
| `DELETE` | `/api/compare` | ✅ | Clear all |

---

### Admin

All routes require admin role.

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/admin/stats` | Counts: users, products, reviews |
| `GET` | `/api/admin/users` | All users |
| `PATCH` | `/api/admin/users/:id/role` | Change user role |
| `DELETE` | `/api/admin/users/:id` | Delete user |
| `POST` | `/api/admin/reset-demo` | Wipe all data and restore seed data |

---

## AI Integration

Two flows use AI:

1. **Generate** (`POST /api/products/generate`) — admin picks a category + location, the AI returns a structured product idea.
2. **Rank** (triggered after every review write) — the AI reads all reviews for a product and updates `urban_score` and `rural_score`.

When `ANTHROPIC_API_KEY` is **not** set, both flows use a fast deterministic mock that mirrors the original frontend logic. Set the key to upgrade to real Anthropic Haiku calls.

---

## Project Structure

```
invest-insight-backend/
├── config/
│   └── database.js          # SQLite connection + schema
├── src/
│   ├── app.js               # Express app factory
│   ├── server.js            # HTTP server entry point
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productsController.js
│   │   ├── reviewsController.js
│   │   ├── compareController.js
│   │   └── adminController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── reviews.js
│   │   ├── compare.js
│   │   └── admin.js
│   ├── middleware/
│   │   ├── auth.js          # JWT authenticate / requireRole / optionalAuth
│   │   └── errorHandler.js  # validate / notFound / errorHandler
│   └── lib/
│       ├── aiService.js     # generateProductIdea + rankProduct
│       └── seed.js          # npm run seed
├── data/                    # SQLite database (auto-created)
├── .env.example
└── package.json
```

---

## Connecting the Frontend

Replace `useStore` Zustand calls with `fetch` calls to the API. A simple example:

```ts
// src/lib/api.ts
const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export async function apiFetch(path: string, opts: RequestInit = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(BASE + path, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
  });
  if (!res.ok) throw await res.json();
  return res.json();
}
```
