# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex, Cursor, Copilot…) working in this repository.
Humans: start with [CONTRIBUTING.md](CONTRIBUTING.md), which covers the same ground in more detail.

## What this is

MhorPorn SaPhanBun (หมอพรสะพานบุญ): a transparent donation app **prototype**. Donors pick a project, and the
foundation can spend the money only after more than 60% of that project's donors agree. Everyone can follow each baht
from the transfer to the checked receipt. All data is made up, no real money moves, and each device still keeps its
own data (there is no shared database yet).
Stack: TypeScript 7, React 19, Vite 8, Vitest, Capacitor 8 (Android). No backend yet.

## Commands

| Task                                       | Command                                          |
| ------------------------------------------ | ------------------------------------------------ |
| Dev server                                 | `npm run dev`                                    |
| Rule tests                                 | `npm test`                                       |
| Bilingual docs check                       | `npm run check:docs`                             |
| Type check + web build → `dist/`           | `npm run build`                                  |
| Type check + Android assets → `android/`   | `npm run build:android`                          |
| Debug APK                                  | `cd android && ./gradlew assembleDebug` (JDK 21) |

Run `npm test`, `npm run check:docs` and `npm run build:android` before you say a change is done. For UI changes, look
at the screens at 320px and 390px wide.

## Where things live

- `src/domain/`: every rule, as pure functions with no UI or storage. `flow.ts` decides who may do what and when,
  `vote.ts` counts votes, `ledger.ts` hash-chains the book, `key.ts` makes merit keys.
- `src/state/`: `store.tsx` (runs commands one at a time and saves), `select.ts` (read helpers), `seed.ts` (demo data).
- `src/pages/`, `src/components/`: screens. `src/auth/device.ts`: remembers whose device this is.
- `src/native/device.ts`: the only file that talks to Capacitor. `src/config.ts`: the app name, used everywhere.
- `.github/workflows/`: `ci.yml` checks every PR; `android.yml` builds the signed APK and publishes a release by hand.

## Rules (and why)

1. **Never commit keystores, `google-services.json`, `.env*` or real donor data.** Why: the repository is public; a
   signing key lets anyone ship fake updates, and donor data is protected by law (PDPA).
2. **Rules belong in `src/domain/`, and every change to one needs tests for the allowed and the denied case.** Screens
   call `run(...)`; they never change money or votes themselves. Why: these functions are the promise to donors.
3. **Money is whole satang.** Never use fractional baht. The book is append-only: a refund adds a line, it never
   edits or removes one. Why: rounding errors and edited history both destroy trust.
4. **A vote passes only above 60% of _all_ eligible donors.** Silence is not consent, and exactly 60% fails.
5. **A phone number is contact information, not proof of identity.** It is not verified, so never use it to open an
   account, and never reveal whether a number was used before. Refunds go only to the account the money came from.
6. **Never put the merit key on the merit slip**, in the public book or in a URL. Why: people share slips, and anyone
   with the key can vote as that donor.
7. **Design for older people:** text at least 16px (18px body), touch targets at least 48px, numbered sections, a
   label on every number, no meaning carried by colour alone. No letter-spacing on Thai text.
8. **Everything on GitHub is bilingual: Thai first, then English.**
   - README.md, CONTRIBUTING.md, SECURITY.md: one file each, English under `<a id="english"></a>`, same headings in
     both languages (`npm run check:docs` enforces this in CI).
   - PR and issue bodies: Thai, `---`, English. PR/issue templates and label descriptions are bilingual.
   - PR titles and commit subjects: `English / ไทย`, imperative, under ~72 characters. If both do not fit, English
     subject and Thai as the first body line. Commit bodies: Thai, then English. PRs are squash-merged.
   - English only: branch names, label names, CI job names and this file. Code comments here are in Thai.
   Why: teammates who are not strong in English must be able to follow every change; separate translations drift.
9. **Say "prototype" and "made-up data" wherever the app or its docs could look real.** Why: it must never be mistaken
   for a foundation that is collecting money.
10. **Do not weaken the repository protection.** Keep `ci.yml` least-privilege, without secrets or deploy steps; keep
    actions pinned to full commit SHAs, the Gradle wrapper check, and the `check-build` job. Keep `android.yml`
    manual-only, because it can read the signing key. Why: the repository is public.
11. **Ask the maintainer before anything hard to undo or visible to others**: running `android.yml` (it publishes a
    release), changing Firebase, creating or replacing a signing key, pushing, force-pushing, deleting files or
    branches, and merging pull requests. Explain what will happen and wait for a yes; approval for one action does not
    cover the next.

## Workflow

- Never commit to `main`. Branch as `feature/…`, `fix/…`, `docs/…` or `chore/…`, then open a pull request.
- One topic per PR. Fill in the PR template (Thai, then English), with screenshots for UI changes.
