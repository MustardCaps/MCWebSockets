import { createServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import type { Message } from './types.js';

const PORT = 3001;

const httpServer = createServer();
const wss = new WebSocketServer({ server: httpServer });

// Single global room for now — no per-room tracking yet.
const clients = new Set<WebSocket>();

wss.on('connection', (socket) => {
  clients.add(socket);
  console.log(`Client connected (${clients.size} total)`);

  socket.on('message', (raw) => {
    let text: string;
    try {
      const parsed = JSON.parse(raw.toString());
      text = parsed.text;
    } catch {
      return;
    }
    if (typeof text !== 'string' || text.length === 0) return;

    const message: Message = {
      type: 'message',
      text,
      timestamp: Date.now(),
    };
    broadcast(message);
  });

  socket.on('close', () => {
    clients.delete(socket);
    console.log(`Client disconnected (${clients.size} total)`);
  });
});

function broadcast(message: Message) {
  const payload = JSON.stringify(message);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

httpServer.listen(PORT, () => {
  console.log(`WebSocket server listening on ws://localhost:${PORT}`);
});
