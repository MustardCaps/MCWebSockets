import { useEffect, useRef, useState, useCallback } from 'react';
import type { Message } from '../types';

export type ConnectionStatus = 'connecting' | 'open' | 'closed';

const WS_URL = `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}/ws`;

export function useChatSocket() {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [messages, setMessages] = useState<Message[]>([]);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const socket = new WebSocket(WS_URL);
    socketRef.current = socket;
    setStatus('connecting');

    socket.onopen = () => setStatus('open');

    socket.onmessage = (event) => {
      const message: Message = JSON.parse(event.data);
      setMessages((prev) => [...prev, message]);
    };

    socket.onclose = () => setStatus('closed');

    // TODO: handle onerror + trigger reconnection with exponential backoff.
    // TODO: on unexpected close (not caused by unmount), schedule a reconnect attempt.

    return () => {
      socket.close();
      socketRef.current = null;
    };
  }, []);

  const send = useCallback((text: string) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return;

    const message: Pick<Message, 'text'> = { text };
    socket.send(JSON.stringify(message));

    // TODO: optimistic local append + reconciliation/dedup once the server
    // echoes the message back, if we don't want to rely purely on broadcast.
  }, []);

  return { status, messages, send };
}
