# Chat App

Real-time WebSocket chat scaffold. An npm workspaces monorepo — no Nx, no Turborepo.

```
.
├── client/   # Vite + React + TypeScript
├── server/   # Node + ws (raw WebSocket, no socket.io)
├── package.json
└── .gitignore
```

## Running it

From the repo root:

```bash
npm install
npm run dev
```

`npm install` installs dependencies for both `client` and `server` workspaces in one pass.

`npm run dev` uses `concurrently` to start both dev servers side by side:
- **server** — `tsx watch src/index.ts`, listening on `ws://localhost:3001`
- **client** — Vite dev server on `http://localhost:5173`

Open `http://localhost:5173` in a browser. The client connects to `/ws`, which Vite's dev proxy forwards to the server's WebSocket port (see `client/vite.config.ts`). Open the page in two tabs and send a message from one — it broadcasts to every connected client, including the sender, over the same round-trip. This has been verified end-to-end (both directly against the server and through the Vite proxy).

## How it fits together

- **Server** (`server/src/index.ts`): a plain `http.createServer()` with a `WebSocketServer` attached. Connected sockets are tracked in a `Set`; any incoming `{ text }` message is stamped with a server-side `timestamp` and broadcast to all connected clients. Single global room — no per-room logic yet.
- **Client hook** (`client/src/hooks/useChatSocket.ts`): opens the socket on mount, closes it on unmount, and exposes `status` (`'connecting' | 'open' | 'closed'`), `messages`, and `send(text)`. Reconnection/backoff is intentionally left as `TODO` comments for you to implement.
- **Message shape**: `{ type: 'message', text: string, sender?: string, timestamp: number }`, defined independently in `client/src/types.ts` and `server/src/types.ts` — duplicated by hand rather than pulled from a shared workspace package, per the "keep it simple" call. If they drift, update both.

## Explicitly not implemented (yet)

By design, as learning exercises:
- Reconnection / exponential backoff
- Message ordering, dedup, or optimistic sends
- Rooms, presence, typing indicators
- Auth of any kind
