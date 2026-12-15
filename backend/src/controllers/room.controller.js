import httpStatus from "http-status";
import {
  MAX_TITLE_LENGTH,
  MAX_UPCOMING,
  MESSAGES,
  RESERVED_CODES,
  ROOM_CODE_RE,
  cancelPending,
  cleanTitle,
  countUpcoming,
  createRoom,
  generateCode,
  listUpcoming,
  normalizeCode,
  parseScheduledFor,
  resolveRoom,
  updateUpcoming,
} from "../services/roomService.js";

const toPublic = (room) => ({
  code: room.code,
  status: room.status,
  title: room.title ?? "",
  scheduledFor: room.scheduledFor ?? null,
});

// POST /api/rooms   (logged-in users only)   { code?, title?, scheduledFor? }
// ...With scheduledFor it is a scheduled meeting.
export const create = async (req, res) => {
  try {
    let title = "";
    let scheduledFor = null;
    if (req.body?.scheduledFor != null) {
      const parsed = parseScheduledFor(req.body.scheduledFor);
      if (parsed.error)
        return res
          .status(httpStatus.BAD_REQUEST)
          .json({ message: parsed.error });
      scheduledFor = parsed.date;

      title = cleanTitle(req.body.title);
      if (title.length > MAX_TITLE_LENGTH) {
        return res.status(httpStatus.BAD_REQUEST).json({
          message: `Title must be at most ${MAX_TITLE_LENGTH} characters.`,
        });
      }
      if ((await countUpcoming(req.user._id)) >= MAX_UPCOMING) {
        return res.status(httpStatus.BAD_REQUEST).json({
          message: `You can have up to ${MAX_UPCOMING} upcoming meetings. Cancel one to add another.`,
        });
      }
    }
    const requested = normalizeCode(req.body?.code);
    if (
      (requested && !ROOM_CODE_RE.test(requested)) ||
      RESERVED_CODES.has(requested)
    ) {
      return res.status(httpStatus.BAD_REQUEST).json({
        message: "Meeting codes are 3-32 letters, numbers or dashes.",
      });
    }

    // Auto-generated codes retry on the (very unlikely) collision.
    for (let attempt = 0; attempt < (requested ? 1 : 5); attempt++) {
      const code = requested || generateCode();
      const { room, conflict } = await createRoom({
        code,
        hostUserId: req.user._id,
        title,
        scheduledFor,
      });
      if (room) {
        return res.status(httpStatus.CREATED).json({ room: toPublic(room) });
      }
      if (conflict && requested) {
        return res.status(httpStatus.CONFLICT).json({
          message: "That meeting code has already been used. Pick another one.",
        });
      }
    }
    return res.status(httpStatus.CONFLICT).json({
      message: "Couldn't generate a free meeting code. Please try again.",
    });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

// GET /api/rooms/:code   (public; token optional)
// Lets the client ask "can I join this?" before it opens a camera or a socket.
export const status = async (req, res) => {
  try {
    const code = normalizeCode(req.params.code);
    if (!ROOM_CODE_RE.test(code)) {
      return res.json({
        code,
        state: "not_found",
        joinable: false,
        message: MESSAGES.not_found,
      });
    }

    const { state, doc } = await resolveRoom(code);
    const isHost = !!(
      req.user &&
      doc &&
      String(doc.hostUserId) === String(req.user._id)
    );

    // A pending room can only be entered by its host (that's how it starts).
    const joinable = state === "live" || (state === "not_started" && isHost);

    return res.json({
      code,
      state,
      joinable,
      isHost,
      title: doc?.title ?? "",
      scheduledFor: doc?.scheduledFor ?? null,
      message: joinable ? null : MESSAGES[state],
    });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

// GET /api/rooms/scheduled   (logged-in users only)
// The caller's upcoming scheduled meetings, soonest first.
export const upcoming = async (req, res) => {
  try {
    const rooms = await listUpcoming(req.user._id);
    return res.json({ rooms: rooms.map(toPublic) });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

// PATCH /api/rooms/:code   (host only)   { title?, scheduledFor? }
// Edit a scheduled meeting that hasn't started yet.
export const update = async (req, res) => {
  try {
    const code = normalizeCode(req.params.code);
    const patch = {};

    if (req.body?.title !== undefined) {
      const title = cleanTitle(req.body.title);
      if (title.length > MAX_TITLE_LENGTH) {
        return res.status(httpStatus.BAD_REQUEST).json({
          message: `Title must be at most ${MAX_TITLE_LENGTH} characters.`,
        });
      }
      patch.title = title;
    }
    if (req.body?.scheduledFor !== undefined) {
      const parsed = parseScheduledFor(req.body.scheduledFor);
      if (parsed.error)
        return res
          .status(httpStatus.BAD_REQUEST)
          .json({ message: parsed.error });
      patch.scheduledFor = parsed.date;
    }
    if (!Object.keys(patch).length) {
      return res
        .status(httpStatus.BAD_REQUEST)
        .json({ message: "Nothing to update." });
    }

    const room = await updateUpcoming(code, req.user._id, patch);
    if (!room) {
      return res.status(httpStatus.NOT_FOUND).json({
        message:
          "This meeting can't be edited. It may have started, ended or been cancelled.",
      });
    }
    return res.json({ room: toPublic(room) });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

// DELETE /api/rooms/:code   (host only)
// Cancels a meeting that hasn't started. The code can't be used again.
export const cancel = async (req, res) => {
  try {
    const room = await cancelPending(
      normalizeCode(req.params.code),
      req.user._id,
    );
    if (!room) {
      return res.status(httpStatus.NOT_FOUND).json({
        message:
          "This meeting can't be cancelled. It may have started or already ended.",
      });
    }
    return res.json({ message: "Meeting cancelled" });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};
