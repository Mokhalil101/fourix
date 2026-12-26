<p align="center"><img src="docs/banner.svg" alt="FOURIX: Connect. Think. Win." width="100%"></p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-000?logo=nextdotjs" alt="Next.js 15">
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Supabase-Postgres-3FCF8E?logo=supabase&logoColor=white" alt="Supabase">
  <img src="https://img.shields.io/badge/deploy-Vercel-000?logo=vercel" alt="Vercel">
</p>
<p align="center">
  <a href="https://fourix.vercel.app/">
    <img src="https://img.shields.io/badge/▶_Play_FOURIX-Live_Demo-FF3D81?style=for-the-badge" alt="Play FOURIX">
  </a>
  <br>
  <a href="https://fourix.vercel.app/">fourix.vercel.app</a>
</p>
**FOURIX** is a web-based Connect Four game with a neon arcade look: play the AI, a friend on the same device, or someone online.

## Screenshots

| Main menu | Board | Victory |
|:---:|:---:|:---:|
| <img src="docs/menu.png" width="380"> | <img src="docs/board.png" width="220"> | <img src="docs/win.png" width="180"> |

## Features

- 🤖 **Single player** with four levels: Easy, Medium, Hard, Impossible (minimax, alpha-beta pruning, transposition table, in a Web Worker)
- 🎮 **Local multiplayer** with keyboard, mouse, touch and controllers via the Web Gamepad API (DualShock 4 / DualSense mapping)
- 🌐 **Online multiplayer** with private room codes, server-validated moves, rematch and rejoin
- 👤 **Optional accounts** with profile and saved statistics; guests can play without one
- ✨ Animations, sound effects, generated music and configurable controls

## Controls

| Action | Keyboard | Controller |
|---|---|---|
| Choose column | `A` `D` / `←` `→` | D-pad / left stick |
| Drop disc | `S` / `↓` or `1`–`7` | ✕ |
| Pause (local and AI) | `Esc` | Options |

## Getting started

```bash
git clone https://github.com/Mokhalil101/fourix.git
cd fourix
npm install
npm run dev
```

Open `http://localhost:3000`. AI and local modes work without any setup.

## Online mode and accounts

1. Create a **new** Supabase project.
2. In the SQL Editor run the files in `supabase/migrations` in order: `001`, `002`, `003`.
3. Add these variables (in `.env.local`, or in Vercel → Settings → Environment Variables):

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Project URL |
| `SUPABASE_ANON_KEY` | anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key (**never commit it**) |

4. In Supabase → Authentication → URL Configuration, set **Site URL** to your site.

## Deployment

Import the repository in [Vercel](https://vercel.com/new), add the variables above and deploy.

## Project structure

```
src/
├── ai/          # minimax, evaluation, difficulty
├── engine/      # game rules shared by client and server
├── app/         # pages and /api/game
├── components/  # board and UI
└── lib/         # storage, sound, gamepad, accounts
supabase/migrations/   # database schema and Row Level Security
tests/                 # automated tests
public/                # logo, icons and the classic HTML version
```

## Tests

```bash
npm test
npm run build
```
