import crypto from "node:crypto";
import Room from "../models/room.model.js";
import { hasLiveRoom } from "./roomRegistry.js";

// A room whose host never showed up is closed this long after it was due to start:
// after creation for an instant meeting, after the scheduled time for a scheduled one.
export const PENDING_TTL_MS = 30 * 60 * 1000;

export const MAX_TITLE_LENGTH = 80;
export const MAX_UPCOMING = 50; // scheduled meetings one host can have open at once
export const MAX_SCHEDULE_AHEAD_MS = 365 * 24 * 60 * 60 * 1000;
const CLOCK_SKEW_MS = 60 * 1000; // lets "right now" through when clocks differ a little

export const pendingDeadline = (doc) =>
  new Date(doc.scheduledFor ?? doc.createdAt).getTime() + PENDING_TTL_MS;

export const ROOM_CODE_RE = /^[a-z0-9][a-z0-9-]{2,31}$/;
// Words the router uses as paths, so they can't be meeting codes.
export const RESERVED_CODES = new Set(["scheduled"]);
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

// "  Team   sync " -> "Team sync". Empty string means "no title".
export const cleanTitle = (raw) =>
  typeof raw === "string" ? raw.trim().replace(/\s+/g, " ") : "";

// Accepts an ISO string or a timestamp. Returns { date } or { error }.
export function parseScheduledFor(raw) {
  const date = new Date(raw);
  if (raw == null || raw === "" || Number.isNaN(date.getTime())) {
    return { error: "Pick a valid date and time." };
  }
  const now = Date.now();
  if (date.getTime() < now - CLOCK_SKEW_MS)
    return { error: "Pick a time in the future." };
  if (date.getTime() > now + MAX_SCHEDULE_AHEAD_MS) {
    return { error: "Meetings can be scheduled up to a year ahead." };
  }
  return { date };
}

// Create a brand-new room. Only called for logged-in users (route is guarded).
// Returns { room } or { conflict: true } when the code was ever used before.
export async function createRoom({ code, hostUserId, title, scheduledFor }) {
  try {
    const room = await Room.create({
      code,
      hostUserId,
      status: "pending",
      ...(scheduledFor ? { scheduledFor, title: title || undefined } : {}),
    });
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
    if (Date.now() > pendingDeadline(doc)) {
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

// ---- scheduled meetings (all of these are host-only and pending-only) ----

// Not yet expired: still inside the "host can show up" window.
const stillOpen = () => ({ $gte: new Date(Date.now() - PENDING_TTL_MS) });

export const countUpcoming = (hostUserId) =>
  Room.countDocuments({
    hostUserId,
    status: "pending",
    scheduledFor: stillOpen(),
  });

export const listUpcoming = (hostUserId) =>
  Room.find({ hostUserId, status: "pending", scheduledFor: stillOpen() })
    .sort({ scheduledFor: 1 })
    .limit(MAX_UPCOMING);

// patch: { title?, scheduledFor? }. Returns the updated doc or null.
export const updateUpcoming = (code, hostUserId, patch) =>
  Room.findOneAndUpdate(
    { code, hostUserId, status: "pending", scheduledFor: stillOpen() },
    { $set: patch },
    { new: true },
  );

// Cancelling closes the code for good, like any ended meeting.
export const cancelPending = (code, hostUserId) =>
  Room.findOneAndUpdate(
    { code, hostUserId, status: "pending" },
    { $set: { status: "ended", endedAt: new Date(), endReason: "cancelled" } },
    { new: true },
  );
