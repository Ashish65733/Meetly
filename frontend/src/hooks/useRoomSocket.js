import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { SOCKET_URL } from "../config/rtc";
import { tokenStorage } from "../utils/tokenStorage";

// ─────────────────────────────────────────────────────────────────────────────
// STEP 1 of the system: the SIGNALING connection.
//
// WebRTC sends audio/video directly between browsers (peer-to-peer), but
// browsers first have to exchange a few small messages ("I'm here", "here is
// my offer", "here is my network address"). They cannot send those to each
// other yet, so they go through our Socket.IO server. That is "signaling".
//
// This hook only creates ONE socket object and lets us connect it later:
//   * autoConnect:false  -> other hooks attach their listeners first, and we
//                           only connect once the user presses Join.
//   * reconnection:false -> a dropped connection means you are out of the
//                           meeting (a new socket would not be admitted anyway),
//                           so we report it instead of silently retrying.
//   * auth               -> sends the login token so the SERVER knows if you
//                           are a logged-in user (can be host) or a guest.
// Asking to join a room is done by useMeetingSession, not here.
// ─────────────────────────────────────────────────────────────────────────────
export function useRoomSocket() {
  const [socket] = useState(() =>
    io(SOCKET_URL, {
      autoConnect: false,
      reconnection: false,
      auth: (cb) => cb({ token: tokenStorage.get() ?? undefined }),
    }),
  );

  // Page closed: free the connection (the server then removes us from the room).
  useEffect(() => () => socket.disconnect(), [socket]);

  const connect = useCallback(() => socket.connect(), [socket]);

  return { socket, connect };
}
