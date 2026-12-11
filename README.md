# Birthday & Gifting App

A personal birthday and occasion calendar for the UK. Add the people in your life, get reminded in
time to buy a gift, get AI help choosing one from a curated catalogue, and get a personalised
message to send on the day.

Project scope, product decisions and working rules live in [`CLAUDE.md`](./CLAUDE.md).
What's built so far and what comes next: [`ROADMAP.md`](./ROADMAP.md).

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Vitest for tests.

## Getting started

### 1. Install the tools (once)

- [Node.js](https://nodejs.org), the LTS version (20.9 or newer). This also installs `npm`.
- [Git](https://git-scm.com). Macs usually have it already.

### 2. Download and set up the project (once)

```bash
git clone https://github.com/ian1004/gifting-platform.git
cd gifting-platform
npm install       # downloads the libraries the app uses (takes a minute)
```

Then set up the secret settings file (being added in Phase 4; the app runs without it for now):

```bash
cp .env.example .env.local
```

Fill in the two values from the Supabase dashboard (Project Settings → API Keys). You need to be a
member of the project's Supabase organization: ask Ian for an invite. `.env.local` is ignored by git,
so the values never get committed.

### 3. Run the app

```bash
npm run dev
```

Then open **http://localhost:3001**. Leave the terminal open while you use the app; press
`Ctrl + C` to stop it. The page updates by itself when the code changes.

### Getting the latest changes

```bash
git pull          # get the newest code
npm install       # only strictly needed if package.json changed, but always safe
npm run dev
```

### Good to know

- **Your data is saved in your own browser.** The app starts empty on each computer and in each
  browser; add a few people to try it. (Accounts and syncing across devices come later.)
- **Useful pages:** `/` home · `/people` everyone · `/people/new` quick-add · `/lists` lists ·
  `/people/<id>/gift` gift finder · `/catalogue` products (temporary) ·
  `/styleguide` the design building blocks (temporary).
- **Port 3001** is used on purpose (3000 is taken by another project). Change it in the `dev` and
  `start` scripts in `package.json` if needed.

## Commands

- `npm run lint`: check the code for common problems
- `npm test`: run the automated tests (`npm run test:watch` re-runs them as you edit)
- `npm run build`: build the production version
- `npm start`: run the production build

## Secrets

API keys go in `.env.local`, which git ignores. Never commit secrets.
