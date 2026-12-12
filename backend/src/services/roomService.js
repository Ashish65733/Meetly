import crypto from "node:crypto";
import Room from "../models/room.model.js";
import { hasLiveRoom } from "./roomRegistry.js";

// A room that was created but whose host never showed up is closed after this.
export const PENDING_TTL_MS = 30 * 60 * 1000;

export const ROOM_CODE_RE = /^[a-z0-9][a-z0-9-]{2,31}$/;
export const normalizeCode = (raw) =>
  typeof raw === "string" ? raw.trim().toLowerCase() : "";

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const chunk = () =>
  Array.from(crypto.randomBytes(3), (b) => ALPHABET[b % ALPHABET.length]).join(
    "",
  );
export const generateCode = () => `${chunk()}-${chunk()}-${chunk()}`;

export const MESSAGES = {
  not_found: "This meeting doesn't exist. Check the code and try again.",
  ended: "This meeting has ended.",
  not_started:
    "This meeting hasn't started yet. Please wait for the host to start it.",
};

// Create a brand-new room. Only called for logged-in users (route is guarded).
// Returns { room } or { conflict: true } when the code was ever used before.
export async function createRoom({ code, hostUserId }) {
  try {
    const room = await Room.create({ code, hostUserId, status: "pending" });
    return { room };
  } catch (err) {
    if (err && err.code === 11000) return { conflict: true };
    throw err;
  }
}

export async function markEnded(code, reason) {
  await Room.updateOne(
    { code, status: { $ne: "ended" } },
    { $set: { status: "ended", endedAt: new Date(), endReason: reason } },
  );
}

// Host starts a pending room. Atomic, so two tabs can't both become host.
// Returns the updated doc, or null if it wasn't pending (or isn't theirs).
export function claimAsLive(code, hostUserId) {
  return Room.findOneAndUpdate(
    { code, status: "pending", hostUserId },
    { $set: { status: "live", startedAt: new Date() } },
    { new: true },
  );
}

// Every room is either: not_found | ended | not_started | live.
// "live" means a host is connected right now (checked against the registry).
export async function resolveRoom(code) {
  const doc = await Room.findOne({ code });
  if (!doc) return { state: "not_found", doc: null };

  if (doc.status === "ended") return { state: "ended", doc };

  if (doc.status === "pending") {
    if (Date.now() - new Date(doc.createdAt).getTime() > PENDING_TTL_MS) {
      await markEnded(code, "expired");
      return { state: "ended", doc };
    }
    return { state: "not_started", doc };
  }

  // status === "live" in the DB but nobody is hosting it in memory:
  // the server restarted (or the host vanished). Close it for good.
  if (!hasLiveRoom(code)) {
    await markEnded(code, "server-restart");
    return { state: "ended", doc };
  }
  return { state: "live", doc };
}

// On boot nothing can be live yet, so close whatever the last run left open.
export async function endStaleLiveRooms() {
  await Room.updateMany(
    { status: "live" },
    {
      $set: {
        status: "ended",
        endedAt: new Date(),
        endReason: "server-restart",
      },
    },
  );
}
