## Matching Ground Frontend (MVP)

Minimal Next.js UI that integrates with the Matching Ground backend APIs + WebSockets.

### Prereqs
- Node.js 20+
- Backend running (default `http://localhost:8000`)

### Setup
1. Install deps

```bash
cd frontend
npm install
```

2. Configure env

```bash
cp .env.example .env.local
```

3. Run the dev server

```bash
npm run dev
```

Then open `http://localhost:3000`.

### Pages (MVP)
- `/auth/signup`: start signup (email/password)
- `/auth/verify`: verify email with token
- `/auth/login`: login, stores tokens in `localStorage`
- `/dashboard`: protected shell home
- `/settings/location`: GET/PUT geolocation
- `/agent`: agent REST + optional websocket
- `/matches`: suggest candidates, send request, list requests, accept/reject, list matches
- `/matches/[matchId]`: match chat (history + websocket + typing)
- `/notifications`: list notifications

### Backend integration
Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` (defaults to `http://localhost:8000`).

### WebSockets
This UI connects to:
- Agent: `/ws/conversation?token=<access>`
- Match chat: `/ws/matches/{matchId}?token=<access>`

### Manual test flow
1. Sign up → verify → login
2. Set geolocation (`/settings/location`)
3. Suggest candidates (`/matches`) → send request
4. In a second browser session: login as recipient → accept request
5. Open match chat (`/matches/[matchId]`) and send messages (REST + WS will display)
6. Check `/notifications`
