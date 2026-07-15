import { useState } from 'react';
import { useChatSocket } from './hooks/useChatSocket';
import './App.css';

const STATUS_LABEL: Record<string, string> = {
  connecting: 'Connecting…',
  open: 'Connected',
  closed: 'Disconnected',
};

function App() {
  const { status, messages, send } = useChatSocket();
  const [draft, setDraft] = useState('');

  const handleSend = () => {
    const text = draft.trim();
    if (!text) return;
    send(text);
    setDraft('');
  };

  return (
    <div className="chat-app">
      <header className="chat-header">
        <h1>WebSocket Chat</h1>
        <span className={`status status-${status}`}>
          <span className="status-dot" />
          {STATUS_LABEL[status]}
        </span>
      </header>

      <ul className="message-list">
        {messages.map((message, i) => (
          <li key={i} className="message">
            <span className="message-time">
              {new Date(message.timestamp).toLocaleTimeString()}
            </span>
            <span className="message-text">{message.text}</span>
          </li>
        ))}
      </ul>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message…"
          disabled={status !== 'open'}
        />
        <button type="submit" disabled={status !== 'open' || !draft.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

export default App;
