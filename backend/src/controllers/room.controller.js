import httpStatus from "http-status";
import {
  MESSAGES,
  ROOM_CODE_RE,
  createRoom,
  generateCode,
  normalizeCode,
  resolveRoom,
} from "../services/roomService.js";

// POST /api/rooms   (logged-in users only)
// Creates a meeting and makes the caller its host. The meeting only goes live
// once the host actually enters it.
export const create = async (req, res) => {
  try {
    const requested = normalizeCode(req.body?.code);
    if (requested && !ROOM_CODE_RE.test(requested)) {
      return res
        .status(httpStatus.BAD_REQUEST)
        .json({
          message: "Meeting codes are 3-32 letters, numbers or dashes.",
        });
    }

    // Auto-generated codes retry on the (very unlikely) collision.
    for (let attempt = 0; attempt < (requested ? 1 : 5); attempt++) {
      const code = requested || generateCode();
      const { room, conflict } = await createRoom({
        code,
        hostUserId: req.user._id,
      });
      if (room) {
        return res
          .status(httpStatus.CREATED)
          .json({ room: { code, status: room.status } });
      }
      if (conflict && requested) {
        return res.status(httpStatus.CONFLICT).json({
          message: "That meeting code has already been used. Pick another one.",
        });
      }
    }
    return res
      .status(httpStatus.CONFLICT)
      .json({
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
      message: joinable ? null : MESSAGES[state],
    });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};
