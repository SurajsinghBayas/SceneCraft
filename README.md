# SceneCraft

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://typescriptlang.org)
[![Firebase](https://img.shields.io/badge/Auth-Firebase-FFCA28?logo=firebase)](https://firebase.google.com)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791?logo=postgresql)](https://postgresql.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

**Create stunning animated explainers by describing what you want.** Get clean, frame-safe visuals and download them in HD — fast.

---

## How It Works

1. **Describe** — type what you want to explain in plain language
2. **Generate** — SceneCraft produces clean, animated visual explainers
3. **Download** — export your creation in HD, ready to share

---

## Features

- **Natural language input** — no design skills required; just describe the concept
- **Frame-safe animations** — visuals are generated to be clean and presentation-ready
- **HD export** — download finished explainers at high resolution
- **Studio editor** — refine and customize generated scenes before export
- **User accounts** — sign in with Google via Firebase, save and revisit your creations
- **Drag-and-drop organization** — reorder scenes with dnd-kit

---

## Tech Stack

| Layer      | Technology                                    |
|------------|-----------------------------------------------|
| Framework  | Next.js 15 (App Router)                       |
| Language   | TypeScript                                    |
| Auth       | Firebase (Google OAuth)                       |
| Database   | PostgreSQL via Drizzle ORM                    |
| State      | Zustand                                       |
| UI         | Tailwind CSS, Lucide Icons, Sonner toasts     |
| DnD        | dnd-kit                                       |

---

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Apply database migrations
npm run db:migrate

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
app/
├── api/           # API routes
├── login/         # Authentication pages
├── signup/
├── studio/        # Scene editor
└── profile/       # User profile
components/        # Shared UI components
drizzle/           # Database schema and migrations
lib/               # Utilities and config
```

---

## Environment Variables

See `.env.example` for all required configuration values, including Firebase credentials and database connection string.

---

Built by [Suraj Bayas](https://github.com/SurajsinghBayas)