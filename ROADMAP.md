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
| 3 | Birthday message writer (the Wish button) | 🟡 works, with copy-and-paste instead of a live AI |
| 4 | Accounts and a database (save across devices) | 🟡 **in progress** (Supabase set up) |
| 5 | Connect a real AI (replace copy-and-paste) | ⬜ |
| 6 | Email reminders | ⬜ |
| 7 | Real product catalogue and Amazon affiliate links | ⬜ (can start any time) |
| 8 | Launch preparation | ⬜ |

## Who's working on what

| Who | Working on |
| --- | --- |
| Ian | Phase 4: accounts and a database (Supabase) |
| Ed | The gift finder: building on the base from Phase 2 (`app/people/[id]/gift/`, `lib/giftFinder/`, `catalogue/`) |

Update this table when you start something new, so neither of you builds the same thing twice.

---

## What's done

### Phase 0: Foundations ✅ (2–6 Dec)

- Next.js + React + TypeScript + Tailwind app, running on port 3001 (3000 is used by another project).
- Design system: dark charcoal, one soft gold accent, Inter font, pill-shaped buttons, glowing cards.
  Building blocks in `components/ui/` (Button, Card, Input, Select, Textarea, PillChoice).
- Data shapes for everything the app stores (`lib/types.ts`): people, occasions, lists, gift ideas, gift history.
- Automated tests with Vitest (119 tests so far), plus pre-push checks: build, type check, lint, tests.
- Git: every change goes through a branch and a pull request into `main`, reviewed by the other
  developer (since 11 Dec, when Ed joined; see `CLAUDE.md`).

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

- **Catalogue:** 110 *placeholder* products in a spreadsheet, `catalogue/products.csv` (see
  `catalogue/README.md`). The app checks every row when it builds, and any mistake stops the build with
  a clear message. Prices are shown only as bands (Under £15, £15–£30, £30–£60, £60+).
- **Affiliate switch:** one setting in `lib/config.ts`, currently off.
- **Gift finder** (`/people/[id]/gift`):
  1. A pop-up quiz asks five quick multiple-choice questions about the person (all can be skipped), then
     for anything else in your own words. It can save the answers to their profile. Then choose budget and
     occasion. The questions are in `lib/giftFinder/quiz.ts`.
  2. The app builds a prompt from the person's profile (without their name) and the catalogue products
     that match the quiz answers, best first (`lib/giftFinder/match.ts`). **Ask Claude** opens a Claude chat with it already typed in (or copy it yourself).
     For Eid and Diwali it explains the gifting customs, and alcohol is never offered for Eid
     (or when you say to avoid it).
  3. You paste Claude's reply back. The app keeps only products from the shortlist (anything invented
     is dropped) and shows up to 3 picks, each with a one-line reason. If few products match, it points to
     budgets with more.
  4. **Show different ones** (new prompt without the gifts already shown), **Save idea**, and
     **I bought this** (never suggested to that person again).
- **Profile:** new **Saved ideas** and **Gift history** sections.

**Why "temporary":** the copy-and-paste step stands in for a real AI call, so there are no API costs while
building. Phase 5 replaces just that step. The prompt, the answer checking and the screens stay.

### Phase 3: Message writer 🟡 (11 Dec)

- **Message writer** (`/people/[id]/wish`, the Wish button):
  1. Choose the occasion, a tone (Funny, Heartfelt, Short) and, optionally, something to mention.
  2. Copy the prompt into Claude. It includes the relationship, interests, notes and any milestone
     ("turning 31", "10th anniversary"), plus your last 3 messages to them so Claude doesn't repeat itself.
  3. Paste the reply. Three options appear.
  4. Pick one, edit it, then **Send on WhatsApp** (opens WhatsApp with the text; you choose the chat) or **Copy**.
- **Names never reach Claude:** Claude writes `[NAME]` and the app puts the first name back in. The name is
  also swapped out of notes and past messages before they go into the prompt.
- **Messages sent:** tapping Send or Copy records the message (we can't see whether it was really sent).
  The profile has a new **Messages sent** section.
- Shared building blocks for both AI features: the prompt box (`components/ai/`) and JSON reading (`lib/ai/`).

---

## What's next

### Phase 4: Accounts and a database 🟡 (in progress)

Today the data lives in one browser: clearing it, or switching phone or laptop, loses everything.
- ✅ **Chosen:** Supabase for the database and login. Project created (London region) on 11 Dec; the app
  connects with the two values in `.env.local` (see `.env.example`). Ed to be invited to the Supabase organization.
- Sign up with an **email magic link** (no passwords).
- Keep "try before signing up": what you added before signing up moves into your new account.
- Needed before reminders, because a server can't email you about data that only exists in your browser.

### Phase 5: Connect a real AI ⬜

- **Decide first:** which AI provider, and a monthly spending limit.
- Replace the copy-and-paste steps in the gift finder and message writer with a button. Only that step
  changes: the prompts (`lib/giftFinder/prompt.ts`, `lib/messages/prompt.ts`) and answer checks stay.
- The key goes in `.env.local` and the calls are made on the server, never in the browser.
- Needed before reminders: the on-the-day email must come with a message already written.

### Phase 6: Email reminders ⬜

- **Decide first:** which email service.
- 10 days before an occasion: "Time to choose a gift", linking to the gift finder in our app.
- On the day: a ready-written message to send.
- Rule: emails link to **our app only**, never directly to Amazon.
- Needs a scheduled job that runs every day on the server.

### Phase 7: Real catalogue and affiliate links ⬜

This can happen in parallel with the phases above.
- Replace the 110 placeholder products with real ones (how many real ones to launch with is still to be agreed) in the same spreadsheet. The build checks them.
- Real product images, with permission to use them.
- Join Amazon Associates, then switch the affiliate tag on in `lib/config.ts`.
- No live Amazon product API at launch: it needs an approved account with recent sales.

### Phase 8: Launch preparation ⬜

- Installable web app (add to home screen on a phone).
- Delete the temporary pages `/catalogue` and `/styleguide`.
- Privacy policy and UK GDPR basics. The app stores details about other people (friends' birthdays and
  notes), and notes are sent to an AI.
- Hosting and a domain name.

---

## Small known gaps (to pick up along the way)

- The **Gift** button on an occasion page (e.g. Christmas) doesn't preselect that occasion in the gift
  finder; it starts on the person's soonest occasion.
- Undoing **I bought this** doesn't bring back a saved idea that buying removed.
- There's no way yet to save your **own** gift idea in words (e.g. "concert tickets"). The data shape
  supports it, but there's no screen for it.
- A person's notes are sent to Claude in full when you use the gift finder (the message writer hides
  their first name in notes, but not other names or details).
- The "Saved" status on the Wish screen appears after Copy or Send, but WhatsApp may still be closed without
  sending: the app can't tell.

---

## Decisions still open

| Decision | Needed by | Notes |
| --- | --- | --- |
| Database | ✅ Supabase | Postgres, free tier, London region |
| Login / auth | ✅ Supabase | Email magic links built in |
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
| `lib/giftFinder/` | Builds the gift prompt (`prompt.ts`) and checks the AI's answer (`answer.ts`). |
| `lib/messages/` | The same for the message writer. |
| `lib/ai/`, `components/ai/` | Shared by both AI features: reading JSON from replies, the prompt box. |
| `catalogue/` | The product spreadsheet and its instructions. |
