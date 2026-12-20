# PokeSearch

A Pokédex app with a REST API backend and a plain HTML/CSS/JS frontend. Users
register, log in, and manage their own Pokémon; admins can view, edit, and
delete every user's Pokémon.

- **Backend** (`backend`) — Express + Prisma + MySQL, runs on port 3000
- **Frontend** (`frontend`) — pure HTML/CSS/JS, served on port 5173

---

## Features

- JWT auth: register, log in, protected API routes
- Per-user Pokémon ownership (each entry has a `userId`)
- Admins can view, edit, and delete any user's Pokémon
- Sprite image upload (JPEG, PNG, WEBP, SVG; max 5 MB) stored under the
  creator's folder, even when an admin edits
- Search with filters, pagination, categories
- Welcome email on registration (Mailtrap sandbox)
- Zod request validation and Swagger API docs

---

## Prerequisites

- Node.js 18+
- MySQL running locally (default port 3306)

---

## 1. Database setup

Create the database in MySQL:

```sql
CREATE DATABASE pokesearch_mysql;
```

---

## 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file (or confirm the existing one):

```env
PORT=3000
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/pokesearch_mysql"
DATABASE_USER="USER"
DATABASE_PASSWORD="PASSWORD"
DATABASE_NAME="pokesearch_mysql"
DATABASE_HOST="localhost"
DATABASE_PORT=3306
CORS_ORIGIN="http://localhost:5173"
JWT_SECRET="your-long-random-secret"

# Welcome email (Mailtrap sandbox)
MAILTRAP_HOST=sandbox.smtp.mailtrap.io
MAILTRAP_PORT=2525
MAILTRAP_USER=your-mailtrap-user
MAILTRAP_PASS=your-mailtrap-pass
MAIL_FROM="PokéApp <no-reply@pokesearch.com>"
```

> `JWT_SECRET` is required — the server refuses to start without it.

Run database migrations:

```bash
npx prisma migrate dev
npx prisma generate
```

Seed the database (optional):

```bash
npx prisma db seed
```

Start the API:

```bash
npm run dev       # development (watch mode)
# or
npm start         # production
```

API runs at [http://localhost:3000/api](http://localhost:3000/api).
Swagger docs at [http://localhost:3000/api/docs](http://localhost:3000/api/docs).

### Seeded demo accounts

Both use the password `password1!`.

| Role  | Username | Email                 |
| ----- | -------- | --------------------- |
| Admin | `admin`  | admin@demo.test       |
| User  | `ash`    | ash.ketchum@gmail.com |

---

## 3. Frontend setup

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

> No build step — plain HTML/CSS/JS served by `npx serve`.

---

## Authentication

All `/api/pokemon` and `/api/categories` routes require a Bearer token.

1. `POST /api/auth/register` to create an account.
2. `POST /api/auth/login` to get a token.
3. Send `Authorization: Bearer <token>` on every protected request.

The frontend stores the token in `localStorage` and the user id, username, and
role in `sessionStorage`.

---

## API endpoints

### Auth

| Method | Path                 | Description             | Auth |
| ------ | -------------------- | ----------------------- | ---- |
| `POST` | `/api/auth/register` | Create an account       | No   |
| `POST` | `/api/auth/login`    | Log in, returns a token | No   |

**POST /api/auth/register body**:

```json
{
  "username": "ash",
  "email": "ash.ketchum@gmail.com",
  "password": "password1!"
}
```

**POST /api/auth/login body**:

```json
{
  "identifier": "ash",
  "password": "password1!"
}
```

Login response:

```json
{
  "message": "Login successful",
  "token": "<jwt>",
  "data": { "id": 2, "username": "ash", "email": "...", "role": "USER" }
}
```

### Pokémon

All routes require a Bearer token. Regular users see their own Pokémon plus the
seeded set; admins see and manage every user's Pokémon.

| Method   | Path                  | Description                     |
| -------- | --------------------- | ------------------------------- |
| `GET`    | `/api/pokemon`        | List Pokémon (paginated)        |
| `GET`    | `/api/pokemon/search` | Search with filters (see below) |
| `GET`    | `/api/pokemon/:name`  | Get one Pokémon by name         |
| `POST`   | `/api/pokemon`        | Create a new Pokémon            |
| `PATCH`  | `/api/pokemon/:name`  | Update a Pokémon                |
| `DELETE` | `/api/pokemon/:name`  | Delete a Pokémon                |

**Search query params** (`GET /api/pokemon/search`):

| Param             | Type             | Description                          |
| ----------------- | ---------------- | ------------------------------------ |
| `name`            | string           | Partial name match                   |
| `category`        | string           | Partial category name match          |
| `categoryId`      | number           | Exact category ID                    |
| `isCustom`        | `true` / `false` | Filter by custom flag                |
| `minHeightMeters` | number           | Minimum height                       |
| `maxHeightMeters` | number           | Maximum height                       |
| `minWeightKg`     | number           | Minimum weight                       |
| `maxWeightKg`     | number           | Maximum weight                       |
| `page`            | number           | Page number (default 1)              |
| `pageSize`        | number           | Items per page (default 10, max 100) |

**POST /api/pokemon** — sent as `multipart/form-data` so a sprite image can be
attached. Fields:

| Field            | Type    | Notes                                       |
| ---------------- | ------- | ------------------------------------------- |
| `name`           | string  | Required, unique                            |
| `categoryId`     | number  | Required, must exist                        |
| `baseExperience` | number  | Default 0                                   |
| `heightMeters`   | number  | Default 0                                   |
| `weightKg`       | number  | Default 0                                   |
| `hp`             | number  | Default 0                                   |
| `attack`         | number  | Default 0                                   |
| `defense`        | number  | Default 0                                   |
| `typesText`      | string  | Default "Normal"                            |
| `abilitiesText`  | string  | Default "None"                              |
| `movesText`      | string  | Default "Tackle"                            |
| `isCustom`       | boolean | Default true                                |
| `sprite`         | file    | Optional image (JPEG, PNG, WEBP, SVG, 5 MB) |

`PATCH /api/pokemon/:name` takes the same fields, all optional (at least one
required). An admin may edit another user's Pokémon; the uploaded sprite still
lands in the **creator's** folder (e.g. `/pokemon_sprites/2/...`), not the
admin's.

Uploaded sprites are served statically at `/pokemon_sprites/<userId>/<file>`.

### Categories

| Method | Path                  | Description                       |
| ------ | --------------------- | --------------------------------- |
| `GET`  | `/api/categories`     | List all categories (paginated)   |
| `GET`  | `/api/categories/:id` | Get one category with its Pokémon |

---

## Project structure

```
TPM_BE_MiniProject3_Kenji Luman_8/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema (User, Category, PokemonEntry)
│   │   ├── migrations/         # Migration history
│   │   └── seed.js             # Seed users, categories, Pokémon
│   └── src/
│       ├── app.js              # Express app setup
│       ├── server.js           # Entry point
│       ├── config/             # Config and Swagger
│       ├── controllers/        # Route handlers (auth, pokemon, category)
│       ├── middlewares/        # Auth, validation, error handling
│       ├── routes/             # Route definitions
│       ├── utils/              # Prisma client, file upload, mailer, helpers
│       ├── validators/         # Zod schemas
│       └── pokemon_sprites/    # Uploaded sprites, grouped by userId
├── frontend/
│   ├── index.html              # Home (grid, search, add modal)
│   ├── detail.html             # Pokémon detail (edit, delete modals)
│   ├── login.html              # Login page
│   ├── register.html           # Register page
│   ├── css/                    # style.css, auth.css
│   ├── public/                 # Icons, favicon
│   └── src/
│       ├── home.js             # Home boot, search, add wiring
│       ├── detail.js           # Detail boot, edit, delete wiring
│       ├── auth.js             # Login/register form handling
│       ├── nav.js              # Navbar and logout
│       ├── api/                # auth.js, pokemon.js API calls
│       ├── data/state.js       # Shared state
│       ├── ui/                 # renderHome, renderDetail, renderModal, renderNav, redirect
│       └── utils/              # api.js (fetch wrapper), helpers.js
└── pokesearch_api.postman_collection.json
```

---

## Tech stack

| Part            | Technology                     |
| --------------- | ------------------------------ |
| Backend runtime | Node.js + Express 5            |
| ORM             | Prisma 7                       |
| Database        | MySQL                          |
| Auth            | JWT (jsonwebtoken) + bcryptjs  |
| File upload     | Multer                         |
| Email           | Nodemailer (Mailtrap sandbox)  |
| Validation      | Zod                            |
| Rate limiting   | express-rate-limit             |
| API docs        | Swagger UI                     |
| Frontend        | HTML / CSS / JS (no framework) |
