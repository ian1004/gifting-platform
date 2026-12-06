# Birthday & Gifting App

A personal birthday and occasion calendar for the UK. Add the people in your life, get reminded in
time to buy a gift, get AI help choosing one from a curated catalogue, and get a personalised
message to send on the day.

Project scope, product decisions and working rules live in [`CLAUDE.md`](./CLAUDE.md).

## Tech stack

Next.js (App Router), React, TypeScript, Tailwind CSS.

## Running locally

```bash
npm install     # first time only
npm run dev     # start the dev server at http://localhost:3001
```

Other commands:

- `npm run lint`: check the code for common problems
- `npm test`: run the automated tests (`npm run test:watch` re-runs them as you edit)
- `npm run build`: build the production version
- `npm start`: run the production build

## Secrets

API keys go in `.env.local`, which git ignores. Never commit secrets.
