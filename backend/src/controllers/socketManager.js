import { Server } from "socket.io";
import userModel from "../models/user.model.js";
import {
  MAX_CHAT_HISTORY,
  MAX_PARTICIPANTS,
  MAX_WAITING,
  createLiveRoom,
  deleteLiveRoom,
  getLiveRoom,
  publicParticipant,
} from "../services/roomRegistry.js";
import {
  MESSAGES,
  ROOM_CODE_RE,
  claimAsLive,
  markEnded,
  normalizeCode,
  resolveRoom,
} from "../services/roomService.js";

// Who has to wait for the host's approval before entering a live meeting?
//   "guests"   -> only people who are not logged in   (default, per the rules)
//   "everyone" -> every non-host, even logged-in users
export const WAITING_ROOM_FOR = "guests";

const MAX_CHAT_LENGTH = 2000;

// Display names come from the client for guests, so clean them up.
const cleanName = (raw) =>
  typeof raw === "string"
    ? raw
        .replace(/[\u0000-\u001f\u007f]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 40)
    : "";

/*
  PROTOCOL (client <-> server)

  client -> server
    join-call({ code, name }, ack)   ack: { ok, status: "admitted"|"waiting", role, selfId } | { ok:false, reason, message }
    admit-guest(id, ack)             host only
    decline-guest(id, ack)           host only
    leave-call()                     host leaving ends the meeting for everyone
    signal(toId, message)            WebRTC signalling, admitted members only
    chat-message(text)               admitted members only (sender name is set by the server)

  server -> client
    join-request { id, name, requestedAt }   to the host
    request-cancelled(id)                    to the host (guest left while waiting)
    waiting:admitted { role, selfId }        to a guest the host accepted
    join-declined { message }                to a guest the host declined
    user-joined(joinedId, allIds, people)    to admitted members
    user-left(id)                            to admitted members
    meeting-ended { reason, message }        to everyone (admitted + waiting)
    chat-message(text, senderName, senderId)
*/
export const connectToSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      allowedHeaders: ["*"],
      credentials: true,
    },
  });

  // ---- Identity comes from the login token, never from what the client claims.
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    socket.data.user = null;
    if (typeof token === "string" && token) {
      try {
        socket.data.user = (await userModel.findOne({ token })) || null;
      } catch {
        socket.data.user = null; // treat as guest
      }
    }
    next();
  });

  const emitTo = (ids, event, ...args) =>
    ids.forEach((id) => io.to(id).emit(event, ...args));

  // Let an approved socket into the call and tell everyone.
  const admit = (room, socket, info) => {
    room.waiting.delete(socket.id);
    room.participants.set(socket.id, info);
    socket.data.roomCode = room.code;

    const ids = [...room.participants.keys()];
    const people = [...room.participants.values()].map(publicParticipant);
    emitTo(ids, "user-joined", socket.id, ids, people);

    // Late joiners see the chat so far.
    for (const m of room.messages) {
      io.to(socket.id).emit("chat-message", m.data, m.sender, m.senderId);
    }
  };

  // Host left -> the meeting is over for everybody and the code is closed forever.
  const endMeeting = (room, reason = "host-left") => {
    if (getLiveRoom(room.code) !== room) return; // already ended
    deleteLiveRoom(room.code); // sync, so nobody can slip in while the DB write runs

    const ids = [...room.participants.keys(), ...room.waiting.keys()];
    for (const id of ids) {
      const s = io.sockets.sockets.get(id);
      if (s) s.data.roomCode = null;
    }
    emitTo(ids, "meeting-ended", {
      reason,
      message: "The host ended the meeting.",
    });

    markEnded(room.code, reason).catch((err) =>
      console.error(`Failed to close room ${room.code}:`, err.message),
    );
  };

  // Used by both "leave-call" and "disconnect".
  const removeSocket = (socket) => {
    const code = socket.data.roomCode;
    if (!code) return;
    socket.data.roomCode = null;

    const room = getLiveRoom(code);
    if (!room) return;

    if (room.hostSocketId === socket.id) return endMeeting(room, "host-left");

    if (room.waiting.delete(socket.id)) {
      io.to(room.hostSocketId).emit("request-cancelled", socket.id);
    } else if (room.participants.delete(socket.id)) {
      emitTo([...room.participants.keys()], "user-left", socket.id);
    }
  };

  io.on("connection", (socket) => {
    socket.data.roomCode = null;

    // ---------------------------------------------------------- join
    socket.on("join-call", async (payload, ack) => {
      const reply = typeof ack === "function" ? ack : () => {};
      const fail = (reason, message = MESSAGES[reason]) =>
        reply({ ok: false, reason, message });

      if (socket.data.roomCode || socket.data.joining)
        return fail("already_in_meeting", "You're already in a meeting.");
      socket.data.joining = true;

      try {
        const code = normalizeCode(payload?.code);
        if (!ROOM_CODE_RE.test(code)) return fail("not_found");

        const user = socket.data.user;
        const name = user
          ? cleanName(user.name) || "Host"
          : cleanName(payload?.name);
        if (!name) return fail("invalid_name", "Please enter your name.");

        const { state, doc } = await resolveRoom(code);
        if (!socket.connected) return; // left while we were checking

        if (state === "not_found" || state === "ended") return fail(state);

        const isHost = !!user && String(doc.hostUserId) === String(user._id);
        const info = {
          id: socket.id,
          name,
          userId: user ? String(user._id) : null,
          isHost,
        };

        // ---- Room was created but isn't running: only its host can start it.
        if (state === "not_started") {
          if (!isHost) return fail("not_started");

          const claimed = await claimAsLive(code, user._id);
          if (!claimed)
            return fail(
              "host_already_connected",
              "This meeting is already being started.",
            );
          if (!socket.connected) {
            await markEnded(code, "host-left");
            return;
          }

          const room = createLiveRoom({
            code,
            hostSocketId: socket.id,
            hostUserId: user._id,
            hostName: name,
          });
          socket.data.roomCode = code;
          reply({
            ok: true,
            status: "admitted",
            role: "host",
            selfId: socket.id,
          });
          emitTo(
            [socket.id],
            "user-joined",
            socket.id,
            [socket.id],
            [publicParticipant(room.participants.get(socket.id))],
          );
          return;
        }

        // ---- state === "live"
        const room = getLiveRoom(code);
        if (!room) return fail("ended");

        // The host is already inside (another tab); the code can't have two hosts.
        if (isHost)
          return fail(
            "host_already_connected",
            "You're already hosting this meeting in another tab.",
          );

        const needsApproval = !user || WAITING_ROOM_FOR === "everyone";

        if (!needsApproval) {
          if (room.participants.size >= MAX_PARTICIPANTS)
            return fail("room_full", "This meeting is full.");
          reply({
            ok: true,
            status: "admitted",
            role: "participant",
            selfId: socket.id,
          });
          admit(room, socket, info);
          return;
        }

        // ---- Waiting room
        if (room.waiting.size >= MAX_WAITING)
          return fail(
            "waiting_room_full",
            "Too many people are waiting to join. Try again shortly.",
          );

        const requestedAt = Date.now();
        room.waiting.set(socket.id, { id: socket.id, name, requestedAt });
        socket.data.roomCode = code;
        reply({ ok: true, status: "waiting", selfId: socket.id });
        io.to(room.hostSocketId).emit("join-request", {
          id: socket.id,
          name,
          requestedAt,
        });
      } catch (err) {
        console.error("join-call failed:", err);
        fail("server_error", "Something went wrong. Please try again.");
      } finally {
        socket.data.joining = false;
      }
    });

    // ---------------------------------------------------------- host decisions
    const hostRoom = (socket) => {
      const room = socket.data.roomCode && getLiveRoom(socket.data.roomCode);
      return room && room.hostSocketId === socket.id ? room : null;
    };

    socket.on("admit-guest", (id, ack) => {
      const reply = typeof ack === "function" ? ack : () => {};
      const room = hostRoom(socket);
      if (!room) return reply({ ok: false, reason: "forbidden" });

      const waiting = room.waiting.get(id);
      const guest = io.sockets.sockets.get(id);
      if (!waiting || !guest) {
        room.waiting.delete(id);
        return reply({ ok: false, reason: "gone" }); // cancelled or disconnected meanwhile
      }
      if (room.participants.size >= MAX_PARTICIPANTS)
        return reply({ ok: false, reason: "room_full" });

      io.to(id).emit("waiting:admitted", { role: "participant", selfId: id });
      admit(room, guest, {
        id,
        name: waiting.name,
        userId: guest.data.user ? String(guest.data.user._id) : null,
        isHost: false,
      });
      reply({ ok: true });
    });

    socket.on("decline-guest", (id, ack) => {
      const reply = typeof ack === "function" ? ack : () => {};
      const room = hostRoom(socket);
      if (!room) return reply({ ok: false, reason: "forbidden" });

      if (!room.waiting.delete(id)) return reply({ ok: false, reason: "gone" });

      const guest = io.sockets.sockets.get(id);
      if (guest) guest.data.roomCode = null;
      io.to(id).emit("join-declined", {
        message: "The host declined your request to join.",
      });
      reply({ ok: true });
    });

    // ---------------------------------------------------------- leaving
    socket.on("leave-call", () => removeSocket(socket));
    socket.on("disconnect", () => removeSocket(socket));

    // ---------------------------------------------------------- in-call traffic
    socket.on("signal", (toId, message) => {
      const room = socket.data.roomCode && getLiveRoom(socket.data.roomCode);
      // Both ends must be admitted members of the same meeting.
      if (
        !room ||
        !room.participants.has(socket.id) ||
        !room.participants.has(toId)
      )
        return;
      // Clients send JSON strings (see usePeerMesh); keep the payload small.
      if (
        message == null ||
        (typeof message === "string" && message.length > 20000)
      )
        return;
      io.to(toId).emit("signal", socket.id, message);
    });

    socket.on("chat-message", (text) => {
      const room = socket.data.roomCode && getLiveRoom(socket.data.roomCode);
      const me = room && room.participants.get(socket.id);
      if (!me || typeof text !== "string") return;

      const data = text.trim().slice(0, MAX_CHAT_LENGTH);
      if (!data) return;

      room.messages.push({ data, sender: me.name, senderId: socket.id });
      if (room.messages.length > MAX_CHAT_HISTORY) room.messages.shift();

      emitTo(
        [...room.participants.keys()],
        "chat-message",
        data,
        me.name,
        socket.id,
      );
    });
  });

  return io;
};
