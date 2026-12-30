# ❤️ VIRAJ NEW YEAR 2027 SURPRISE

A premium, cinematic, fully animated New Year 2027 wishing website — with personalized
visitor greetings, a birthday surprise popup, and two password-protected VIP wishes
(Mama & Brother) secured by a server-side Netlify Function.

## ✨ Visitor journey
1. **Loading screen** (progress ring) →
2. **Welcome screen** — "HAPPY NEW YEAR 2027 · A Special Surprise Awaits You!", fireworks,
   golden particles, mandatory **name input** + "Open My Surprise ✨" button
   (two discreet 🔒 VIP links at the bottom)
3. **Personalized greeting** — "Happy New Year, [NAME]! ❤️" with animated wishes for
   Happiness, Success, Good Health, Friendship & Wonderful Memories —
   signed **"With love, VIRAJ ❤️"** + WhatsApp share
4. **Birthday surprise popup** (only after the greeting) — "🎁 ONE MORE THING!
   14 JANUARY IS MY BIRTHDAY! 🎂 Don't forget to wish me! Your friend, Viraj ❤️"
   with an animated CSS cake, flickering candles and golden confetti
5. **3-2-1 countdown → celebration page** — giant glowing 2027, fireworks, confetti,
   friend wish cards with WhatsApp share, replay + music controls

## 🔐 VIP wishes (server-secured)
Two completely separate, password-protected sections:

| Vault | Name shown | Animation |
|---|---|---|
| VIP 1 | **ABHINIT DWIVEDI** (Mama) | Golden envelope opening |
| VIP 2 | **RITIK** (Brother) | Purple/gold gift box opening |

**Security model:**
- Passwords are **never** in frontend code/bundles — they live only in Netlify
  environment secrets: `MAMA_PASSWORD` and `BROTHER_PASSWORD`
- `netlify/functions/vip-verify.mjs` verifies server-side with a timing-safe
  comparison; VIP messages are returned **only** on success
- Rate limiting: 5 attempts per IP per 5 minutes, then HTTP 429
- Generic error messages only — no secret leakage in responses or logs
- Frontend URLs/JS cannot reveal messages — there is no message data client-side

### Setting the passwords in Netlify
Site settings → Environment variables → add:
- `MAMA_PASSWORD` = your Mama password
- `BROTHER_PASSWORD` = your Brother password

(For local testing: create `.env.local` with the same two keys — it is git-ignored.)

## 🛠 Tech
React 19 + TypeScript + Vite + framer-motion + Netlify Functions. No database needed.

## ▶️ Run locally
```bash
npm install
MAMA_PASSWORD=xxx BROTHER_PASSWORD=yyy npm run dev   # VIP testing needs the secrets
npm run dev                                          # normal flow works without them
```

## 🧪 Verify
```bash
npm run build    # typecheck + production build
npm test         # 17 tests: greeting data, WhatsApp links, VIP auth (correct/wrong/
                 # cross-vault/rate-limit/secret-leak), name sanitization
```

## 🚀 Deploy to Netlify
1. Push this repo to GitHub → Netlify → "Import from Git"
   (`netlify.toml` is pre-configured: build `npm run build`, publish `dist`,
   functions directory, SPA redirects)
2. Add the two environment secrets (`MAMA_PASSWORD`, `BROTHER_PASSWORD`)
3. Deploy — VIP unlock works automatically at `/.netlify/functions/vip-verify`

## ✏️ Customizing
- Friend cards: edit `src/data/friends.ts` (name, unique wish, emoji, theme)
- VIP messages: edit `MESSAGES` inside `netlify/functions/vip-verify.mjs`
- Birthday date text: `src/components/BirthdayPopup.tsx`
- Sender name: search for "VIRAJ" across components
