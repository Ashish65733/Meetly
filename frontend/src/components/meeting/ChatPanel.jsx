import { useEffect, useRef, useState } from "react";

export default function ChatPanel({ messages, onSend, onClose }) {
  const [text, setText] = useState("");
  const endRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <aside className="flex h-full w-full flex-col rounded-2xl bg-surface-container-lowest sm:w-80">
      <div className="flex items-center justify-between border-b border-outline-variant/40 px-4 py-3">
        <h2 className="text-title-md">Chat</h2>
        <button
          type="button"
          onClick={onClose}
          className="text-label-md text-on-surface-variant">
          Close
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <p className="text-body-md text-on-surface-variant">
            No messages yet
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={m.own ? "text-right" : ""}>
            <p className="text-label-sm text-on-surface-variant">
              {m.own ? "You" : m.sender}
            </p>
            <p className="text-body-md wrap-break-word text-on-surface">
              {m.text}
            </p>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <form
        className="flex gap-2 border-t border-outline-variant/40 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          onSend(text);
          setText("");
        }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message"
          aria-label="Message"
          className="h-10 min-w-0 flex-1 rounded-lg border border-outline-variant px-3 text-body-md focus:outline-none focus:ring-2 focus:ring-primary-container/30"
        />
        <button
          type="submit"
          className="rounded-lg bg-primary-container px-4 text-label-lg text-on-primary">
          Send
        </button>
      </form>
    </aside>
  );
}
