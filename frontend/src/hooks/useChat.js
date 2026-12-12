import { useCallback, useEffect, useRef, useState } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// STEP 5: chat. Messages travel through the SERVER (not peer-to-peer):
//   me ── "chat-message"(text) ──► server (adds my name) ──► everyone in the room
// The server also keeps history and replays it to people who join later.
// ─────────────────────────────────────────────────────────────────────────────
export function useChat({ socket }) {
  const [messages, setMessages] = useState([]);
  const [unread, setUnread] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const isOpenRef = useRef(false); // the listener below must see the latest value

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    const onMessage = (text, sender, senderSocketId) => {
      const own = senderSocketId === socket.id;
      setMessages((prev) => [...prev, { id: prev.length, sender, text, own }]);
      // Count it as unread only if it is from someone else and the panel is closed.
      if (!own && !isOpenRef.current) setUnread((n) => n + 1);
    };
    socket.on("chat-message", onMessage);
    return () => socket.off("chat-message", onMessage);
  }, [socket]);

  const sendMessage = useCallback(
    (text) => {
      const clean = text.trim();
      if (clean) socket.emit("chat-message", clean); // the server adds my name
    },
    [socket],
  );

  const toggleChat = useCallback(() => {
    setIsOpen((open) => !open);
    setUnread(0);
  }, []);

  return { messages, unread, isOpen, toggleChat, sendMessage };
}
