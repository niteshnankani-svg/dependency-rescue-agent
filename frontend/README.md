# Legal RAG v2 — front end

Chat UI for the Legal RAG v2 API (BNS, BNSS, BSA, DPDP Act 2023).
Next.js (App Router) · TypeScript · Tailwind CSS. No secrets live here.

> This folder is a self-contained Next.js app. The older static showcase files
> (`build.mjs`, `showcase.js`, …) next to it belong to the repo-root `npm run build`
> and are not used by this app.

## Run locally

1. Start the back end (default `http://localhost:8000`).
2. In a terminal:

   ```bash
   cd frontend
   npm install
   NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev
   ```

   Or copy `.env.example` to `.env.local`, edit it, and run `npm run dev`.
3. Open <http://localhost:3000>.

The header dot shows **Online** when `GET /health` answers `{"status":"ok"}`.
The back end must allow this site's origin in CORS (e.g. `http://localhost:3000`).

Other scripts: `npm run build`, `npm start`, `npm run typecheck`, `npm test`.

## Deploy on Vercel

1. Push this repo to GitHub.
2. On vercel.com click **Add New… → Project**, then **Import** your GitHub repo.
3. Under **Root Directory** click **Edit**, choose `frontend`, click **Continue**.
   (Framework Preset should read *Next.js*; leave build settings alone.)
4. Open **Environment Variables**, add `NEXT_PUBLIC_API_URL` = your public API URL
   (e.g. `https://api.example.com`, no trailing slash), click **Add**.
5. Click **Deploy**.

Things to know:

- The API URL is baked in at **build time**. After changing it, redeploy
  (**Deployments → ⋯ → Redeploy**).
- Use an `https://` API URL: browsers block an `http://` API called from an `https://` site.
- Add your Vercel domain to the API's CORS allowed origins.

## How it works

| File | Role |
| --- | --- |
| `src/lib/api.ts` | `askQuestion()` and `getHealth()`; maps 422 / 404 / 5xx / network to a typed `ApiError` |
| `src/lib/types.ts` | Types matching the API exactly |
| `src/lib/richtext.ts` | Parses answer text: paragraphs, lists, **bold**, `[BNS-318]` citations |
| `src/lib/storage.ts` | Saves messages and `conversation_id` in `localStorage` |
| `src/hooks/useChat.ts` | Chat state; sends the stored `conversation_id`; on 404 starts a new conversation and resends |
| `src/components/ChatPage.tsx` | Page: header, message list, composer |
| `MessageList`, `MessageBubble` | Transcript, typing indicator, errors |
| `CitationChip`, `SourcesList` | Clickable citations that highlight the matching source |
| `Composer` | Enter sends, Shift+Enter adds a line; disabled while waiting |
| `HealthDot` | Online / offline indicator (re-checks every 30 s) |

Behaviour notes: questions under 3 characters can't be sent (the server's 422 message is
shown if it rejects one); "New conversation" clears the chat and the stored id.
