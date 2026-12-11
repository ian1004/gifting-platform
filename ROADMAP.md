# Roadmap

Where the project is, and what's left to build. Last updated **11 December 2026**.

The full scope and the rules live in [`CLAUDE.md`](./CLAUDE.md). This file is the plain-English
progress report: what exists, how it fits together, and what comes next, in order.

**Legend:** ✅ done · 🟡 done in a temporary form · ⬜ not started

---

## At a glance

| Phase | What | Status |
| --- | --- | --- |
| 0 | Project setup, design basics, data shapes | ✅ |
| 1 | People, occasions, lists, home screen | ✅ |
| 2 | Gift finder (catalogue + AI picks) | 🟡 works, with copy-and-paste instead of a live AI |
| 3 | Birthday message writer (the Wish button) | ⬜ **next** |
| 4 | Accounts and a database (save across devices) | ⬜ |
| 5 | Connect a real AI (replace copy-and-paste) | ⬜ |
| 6 | Email reminders | ⬜ |
| 7 | Real product catalogue and Amazon affiliate links | ⬜ (your friend can start any time) |
| 8 | Launch preparation | ⬜ |

---

## What's done

### Phase 0: Foundations ✅ (2–6 Dec)

- Next.js + React + TypeScript + Tailwind app, running on port 3001 (3000 is used by another project).
- Design system: dark charcoal, one soft gold accent, Inter font, pill-shaped buttons, glowing cards.
  Building blocks in `components/ui/` (Button, Card, Input, Select, Textarea, PillChoice).
- Data shapes for everything the app stores (`lib/types.ts`): people, occasions, lists, gift ideas, gift history.
- Automated tests with Vitest (105 tests so far), plus pre-push checks: build, type check, lint, tests.

### Phase 1: The calendar ✅ (6 Dec)

- **People:** quick-add in about 10 seconds (`/people/new`): name, birthday, relationship; year optional.
  Profile page to edit everything: age range, interests, notes.
- **Occasions:** birthdays; personal dates such as anniversaries and graduations; and UK calendar occasions
  (Christmas, Valentine's, Mother's/Father's Day, Eid al-Fitr, Eid al-Adha, Diwali), with their dates
  worked out each year. Eid and Diwali are marked "may move by a day".
- **Lists:** user-made groups (Family, Work, Christmas…). A person can be in many lists. A list can be tied
  to an occasion, and then `/occasions/christmas` shows everyone you need to buy for.
- **Home screen:** who's next, with a countdown, and the two main actions, **Wish** and **Gift**.
- **Saving:** everything is stored in the browser (localStorage). No account needed to try the app.

### Phase 2: Gift finder 🟡 (6–11 Dec)

- **Catalogue:** 50 *placeholder* products in a spreadsheet, `catalogue/products.csv` (see
  `catalogue/README.md`). The app checks every row when it builds, and any mistake stops the build with
  a clear message. Prices are shown only as bands (Under £15, £15–£30, £30–£60, £60+).
- **Affiliate switch:** one setting in `lib/config.ts`, currently off.
- **Gift finder** (`/people/[id]/gift`):
  1. Choose budget, occasion and vibe.
  2. The app builds a prompt from the person's profile (without their name) and a shortlist of suitable
     catalogue products. You copy it into Claude.
  3. You paste Claude's reply back. The app keeps only products from the shortlist (anything invented
     is dropped) and shows 3 picks, each with a one-line reason.
  4. **Show different ones** (new prompt without the gifts already shown), **Save idea**, and
     **I bought this** (never suggested to that person again).
- **Profile:** new **Saved ideas** and **Gift history** sections.

**Why "temporary":** the copy-and-paste step stands in for a real AI call, so there are no API costs while
building. Phase 5 replaces just that step. The prompt, the answer checking and the screens stay.

---

## What's next

### Phase 3: Birthday message writer ⬜ (next)

The **Wish** button. Draft a message from the relationship and a tone (funny, heartfelt, short).
- Same free copy-and-paste approach as the gift finder for now.
- One-tap share to WhatsApp.
- Remember what was sent before, so next year's message isn't the same.

### Phase 4: Accounts and a database ⬜

Today the data lives in one browser: clearing it, or switching phone or laptop, loses everything.
- **Decide first:** which database and which login service. Compare cost and how easy each is for a
  beginner (per `CLAUDE.md`).
- Sign up with an **email magic link** (no passwords).
- Keep "try before signing up": what you added before signing up moves into your new account.
- Needed before reminders, because a server can't email you about data that only exists in your browser.

### Phase 5: Connect a real AI ⬜

- **Decide first:** which AI provider, and a monthly spending limit.
- Replace the copy-and-paste steps in the gift finder and message writer with a button.
- The key goes in `.env.local` and the calls are made on the server, never in the browser.
- Needed before reminders: the on-the-day email must come with a message already written.

### Phase 6: Email reminders ⬜

- **Decide first:** which email service.
- 10 days before an occasion: "Time to choose a gift", linking to the gift finder in our app.
- On the day: a ready-written message to send.
- Rule: emails link to **our app only**, never directly to Amazon.
- Needs a scheduled job that runs every day on the server.

### Phase 7: Real catalogue and affiliate links ⬜

Your friend can own this, and it can happen in parallel with the phases above.
- Replace the 50 placeholder products with real ones in the same spreadsheet. The build checks them.
- Real product images, with permission to use them.
- Join Amazon Associates, then switch the affiliate tag on in `lib/config.ts`.
- No live Amazon product API at launch: it needs an approved account with recent sales.

### Phase 8: Launch preparation ⬜

- Installable web app (add to home screen on a phone).
- Delete the temporary pages `/catalogue` and `/styleguide`.
- Privacy policy and UK GDPR basics. The app stores details about other people (friends' birthdays and
  notes), and notes are sent to an AI.
- Hosting and a domain name.
- Switch the Git workflow back to branches and pull requests (`CLAUDE.md` says to do this at launch,
  or when a second developer joins).

---

## Small known gaps (to pick up along the way)

- The **Gift** button on an occasion page (e.g. Christmas) doesn't preselect that occasion in the gift
  finder; it starts on the person's soonest occasion.
- Undoing **I bought this** doesn't bring back a saved idea that buying removed.
- There's no way yet to save your **own** gift idea in words (e.g. "concert tickets"). The data shape
  supports it, but there's no screen for it.
- A person's notes are sent to Claude in full when you use the gift finder.

---

## Decisions still open

| Decision | Needed by | Notes |
| --- | --- | --- |
| Database | Phase 4 | Free tier, simple for a beginner |
| Login / auth | Phase 4 | Must support email magic links |
| AI provider | Phase 5 | Cost per request, monthly limit |
| Email service | Phase 6 | Free tier, UK delivery |
| Hosting | Phase 4–8 | Needs scheduled jobs for reminders |

## Parked (not planned)

Secret Santa, shared wishlists, creator storefronts, group money pooling, native phone app, live Amazon API.

---

## How the code is organised (quick map)

| Folder | What's in it |
| --- | --- |
| `app/` | The pages. Each folder is a web address, e.g. `app/people/[id]/gift/` is `/people/<id>/gift`. |
| `components/` | Reusable screen pieces: `ui/` basics, `person/`, `lists/`, `catalogue/`. |
| `lib/` | The logic, with no screens: dates, occasions, lists, storage, gift ideas and history. Tests sit next to each file (`*.test.ts`). |
| `lib/catalogue/` | Reads and checks the product spreadsheet, and builds product links. |
| `lib/giftFinder/` | Builds the AI prompt (`prompt.ts`) and checks the AI's answer (`answer.ts`). |
| `catalogue/` | The product spreadsheet and its instructions. |
