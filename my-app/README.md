This is the animated Next.js frontend for the Sarvam voice lead qualification backend.

## Getting Started

From workspace root (recommended), run both backend and frontend:

```bash
npm install
npm --prefix my-app install
npm run dev
```

Or from this folder, run only frontend:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Backend Integration

- Frontend runs on `http://localhost:3000`
- Voice API runs in this app via Next.js route handlers (`app/api/voice/respond/route.ts`)
- No external proxy is required for production voice calls

## Sarvam Integration On Vercel

The conversation flow now uses a native Next.js API route at `/api/voice/respond`.
For production voice to work, set these environment variables in Vercel for `my-app`:

- `SARVAM_API_KEY` (required)
- `SARVAM_BASE_URL` (optional, default `https://api.sarvam.ai`)
- `SARVAM_STT_MODEL` (optional, default `saaras:v3`)
- `SARVAM_STT_MODE` (optional, default `transcribe`)
- `SARVAM_CHAT_MODEL` (optional, default `sarvam-m`)
- `SARVAM_TTS_MODEL` (optional, default `bulbul:v3`)
- `SARVAM_DEFAULT_LANGUAGE_CODE` (optional, default `en-IN`)
- `SARVAM_DEFAULT_SPEAKER` (optional, default `shubh`)

After adding env vars, redeploy the app.

## Main Files

- `app/page.tsx` — voice recording UI and API integration
- `next.config.ts` — rewrite/proxy config for backend routes
