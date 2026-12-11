# CLAUDE.md – Birthday & Gifting App

## About this project
A personal birthday and occasion calendar for the UK. Users add the people in their life, get reminded
in time to buy a gift, get AI help choosing a gift from a curated product catalogue, and get a
personalised message to send on the day.

The project pivoted in December 2026 from a broader "gifting platform" (Secret Santa, universal
wishlists, creator storefronts). Those ideas are PARKED. Do not build them unless asked.

## About us (the developers)
- Two developers build this together: **Ian** (project owner) and **Ed**. Both work across the whole
  project. Ed is currently focusing on the **gift finder** (Ian built the base for him to build on).
- Ian is a beginner-to-intermediate developer (CS degree, some Python/web/API/database experience).
- Whoever you're working with wants to UNDERSTAND what's built. Before writing code for a new feature,
  explain the plan briefly and wait for their OK. Explain new concepts in plain English as you go.
- Keep changes small and focused: one feature or fix at a time.
- The other developer may have pushed changes: always pull before starting, and see `ROADMAP.md` for
  who is working on what.

## Tech stack
- Next.js (App Router) + React + TypeScript
- Tailwind CSS
- GitHub for version control; VS Code as editor
- Database + auth: **Supabase** (Postgres, email magic-link login), chosen Dec 2026. Project region:
  London. Both developers are members of its Supabase organization.
- Email and AI provider are NOT chosen yet. Propose options with trade-offs (cost, simplicity for a
  beginner) before adding any of them.

## Product decisions (agreed)
- Personal tool: the user tracks everyone themselves. Friends do NOT add their own birthdays.
- Web-first (installable web app). A native phone app may come later.
- Low friction: a user can try the app (add people, try the gift finder) before signing up.
  Sign-up is needed to save across devices and get reminders; prefer email magic-link, no passwords.
- Market: UK first (GBP, UK occasions), designed so other countries can be added later.

## Version 1 scope
1. **People**: quick-add (name, date, relationship – about 10 seconds); year of birth optional.
   Profile fields: relationship, age range, interests, free-text notes (e.g. "wants to get into
   climbing"), saved gift ideas, gift history ("I bought this").
2. **Occasions**: birthdays plus other occasions per person (anniversary, Christmas, Eid, Diwali,
   Mother's/Father's Day, etc.).
3. **Lists / filters**: user-created lists such as "Christmas", "Eid", "Family", "Work". A person can be
   in many lists. A list can be tied to an occasion so the user sees everyone they need to buy for.
4. **Home screen**: who's next, with a countdown, and two primary actions: Wish and Gift.
5. **Reminders** (email first):
   - 10 days before an occasion (time to choose and receive a delivery), linking to the gift finder.
   - On the day, with an AI-personalised message ready to send.
6. **AI gift finder** (see rules below).
7. **AI birthday message**: drafted from relationship + tone (funny, heartfelt, short); one-tap share
   to WhatsApp; remember what was sent before.

## AI gift finder rules
- Recommends ONLY products from our own catalogue. Never invent products, prices or URLs.
- Input: the person's profile + budget + occasion + vibe (practical, fun, thoughtful, treat).
- The AI returns catalogue product IDs + a one-line reason each. Our code MUST validate every ID
  against the catalogue before showing it; drop anything invalid.
- Show 3 picks; actions: "Show different ones", "Save idea", "I bought this" (don't suggest again).
- Catalogue: 50 products for v1. For now use PLACEHOLDER products (clearly marked as placeholders)
  with these fields: id, name, image, url, priceBand, interests, ageRange, vibe, suitableFor.
  Price bands: under £15, £15–£30, £30–£60, £60+.

## Amazon / affiliate constraints
- We are NOT yet in Amazon Associates. Catalogue uses plain links for now; affiliate tags will be
  added later (keep the tag in ONE config value so it's easy to switch on).
- Amazon affiliate links must NOT appear in emails. Emails link to our app, never directly to Amazon.
- Show price BANDS, not exact prices (Amazon is strict about displaying outdated prices).
- No live Amazon product API at launch (it requires an approved account with recent sales).

## Design direction
Modern, slightly futuristic, but simple and uncluttered. Premium feel, not childish or
Christmas-themed. One screen, one job. Generous whitespace, large clear typography, restrained colour
(e.g. dark theme with a single accent), subtle motion. Mobile-first layouts.

## Git workflow (always follow)
Two developers now share this repo, so `main` is the shared, always-working version. Nobody commits
to `main` directly: every change goes through a branch and a pull request (decided Dec 2026).

1. **Start:** `git checkout main`, `git pull`, then `git checkout -b feature/short-name`
   (or `fix/short-name`, `chore/short-name` for docs/tooling). One feature or fix per branch.
2. **Work:** small, detailed commits with clear messages (what changed and why).
3. **Before every push**, run `npm run build` (first: it also generates the page types),
   `npx tsc --noEmit`, `npm run lint` and `npm test`, and only push if they all pass.
4. **Open a pull request** into `main` (`gh pr create`): what changed, why, and how it was tested.
   Update `ROADMAP.md` in the same pull request if the change finishes or starts something.
5. **Review:** the other developer looks it over. Merge on GitHub once they approve. Claude never
   merges a pull request unless the person it's working with explicitly asks.
6. **After merging:** `git checkout main`, `git pull`. GitHub's "Delete branch" button after a merge
   is fine (the work is safe in `main`).
- If `main` changed while you were working: `git pull origin main` on your branch (a merge, not a
  rebase, so no force-push is ever needed). Fix any conflicts, re-run the checks, push.
- Never run destructive commands (`git push --force`, `git reset --hard`, deleting branches or files)
  without explaining the risk and getting the OK of whoever you're working with first.
- Secrets (API keys etc.) go in `.env.local`, which must stay in `.gitignore`. Never commit secrets.
  The repo is public on GitHub, so anything committed can be seen by anyone.

## Parked ideas (not in scope)
Secret Santa, shared wishlists, creator storefronts, group money pooling, native app, live Amazon API.