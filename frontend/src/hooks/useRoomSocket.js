import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { SOCKET_URL } from "../config/rtc";

// ─────────────────────────────────────────────────────────────────────────────
// STEP 1 of the system: the SIGNALING connection.
//
// WebRTC sends audio/video directly between browsers (peer-to-peer), but
// browsers first have to exchange a few small messages ("I'm here", "here is
// my offer", "here is my network address"). They cannot send those to each
// other yet, so they go through our Socket.IO server. That is "signaling".
//
// This hook only does three things:
//   1. creates ONE socket object (not connected yet)
//   2. connects it when we call join()
//   3. tells the server which room we are in ("join-call") as soon as connected
// Other hooks (usePeerMesh, useChat) receive this socket and add their own
// listeners to it.
// ─────────────────────────────────────────────────────────────────────────────
export function useRoomSocket(roomId) {
  // autoConnect:false -> the other hooks get time to attach their listeners
  // BEFORE the server starts sending events (e.g. old chat messages).
  const [socket] = useState(() => io(SOCKET_URL, { autoConnect: false }));

  useEffect(() => {
    // Fires every time we (re)connect. The room id is the room code in the URL.
    const onConnect = () => socket.emit("join-call", roomId);
    socket.on("connect", onConnect);

    // Cleanup when the page closes: leave the room and free the connection.
    return () => {
      socket.off("connect", onConnect);
      socket.disconnect();
    };
  }, [socket, roomId]);

  const join = useCallback(() => socket.connect(), [socket]);
  const leave = useCallback(() => socket.disconnect(), [socket]);

  return { socket, join, leave };
}
