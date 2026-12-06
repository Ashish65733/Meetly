// ─────────────────────────────────────────────────────────────────────────────
// Settings for the video-call feature. Nothing here runs; it is just config.
// ─────────────────────────────────────────────────────────────────────────────

// STUN server = a public "what is my public IP/port?" service. Two browsers
// behind different routers use it to discover addresses they can reach each
// other on. (If both sit behind strict firewalls you would also need a TURN
// server that relays the media; that is a paid/self-hosted add-on.)
export const ICE_SERVERS = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

// Socket.IO lives on the backend ORIGIN (http://localhost:3000), while axios
// uses VITE_API_BASE_URL which ends with "/api". So we strip the path.
// Set VITE_SOCKET_URL only if your socket server is somewhere else.
const apiBase = import.meta.env.VITE_API_BASE_URL;

export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ??
  (apiBase
    ? new URL(apiBase, window.location.origin).origin
    : window.location.origin);
