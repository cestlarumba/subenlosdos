# Decisions

Newest at the bottom. Format: context → decision → why → alternatives rejected.

---

## 2026-12-19 — App type: mobile-first PWA
- **Decision:** One web app, installable as a PWA. No native/app-store builds.
- **Why:** Install from the browser (iOS Safari "Add to Home Screen", Android Chrome "Install"). Same URL works on desktop. PWA bits (manifest + service worker) added from day one; cost is small, retrofitting navigation/layout later is not.
- **Constraints adopted:** in-app navigation (no browser back button in installed iOS app), safe-area insets, cache app shell only, online-only data, explicit update prompt.

## 2026-12-19 — Hosting + backend: Cloudflare Pages + Supabase ("option B")
- **Decision:** Static frontend on Cloudflare Pages; Supabase for Postgres, Auth and RLS.
- **Why:** Domain is already on Cloudflare → no cross-provider DNS. Free, preview URL per PR. Supabase gives auth, an auto-generated API and row-level security with almost no backend code.
- **Rejected:**
  - *A — Vercel + Supabase:* works fine, but adds a provider and DNS-only (grey-cloud) record juggling for no gain. Vercel Hobby is non-commercial only (fine here, but irrelevant now).
  - *C — all Cloudflare (Pages + Workers + D1 + Access):* never pauses, but means hand-writing an API, and Cloudflare Access login is clunky inside an installed PWA (redirect to another domain, sessions max ~1 month).
- **Known limit:** Supabase free projects pause after 7 days without activity. Mitigation: Cloudflare Cron Trigger Worker that queries the DB every few days.

## 2026-12-19 — Auth: Google + email OTP code, invite-only
- **Decision:** Google OAuth as primary, 6-digit email OTP as fallback. Public signups disabled; the 4 users are invited.
- **Why:** Sessions persist (refresh tokens rotate, no expiry by default) → log in once per device. Google = one tap, no email rate limits. OTP covers the case where the OAuth redirect misbehaves in an installed iOS PWA.
- **Rejected:** *Magic links* — on iOS the link opens in Safari, whose storage is separate from the installed PWA, so the app stays logged out.
- **Known limit:** Supabase's built-in SMTP sends only a few emails/hour. Fine for 4 users; if it bites, plug in a free SMTP provider.

## 2026-12-19 — Permissions: single admin writes
- **Decision:** All signed-in users read everything; only the admin creates/edits/deletes. Enforced via RLS on `profiles.role`.
- **Why:** Avoids concurrent/duplicate entries; simplest model for 4 people.

## 2026-12-19 — Scope of v1
- Set-score logging, match history, multiple stats (W/L, set/game differential, partner chemistry, streaks, superlatives).
- **Deferred:** push notifications (work on Android and iOS 16.4+ installed PWAs, not needed yet), El Sorteo randomizer extras, offline entry.
