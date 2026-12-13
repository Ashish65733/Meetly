import userModel from "../models/user.model.js";
import meetingModel from "../models/meeting.model.js";
import Room from "../models/room.model.js";
import bcrypt from "bcrypt";
import httpStatus from "http-status";
import crypto from "crypto";

const USERNAME_RE = /^[A-Za-z0-9_]{4,20}$/;
const MIN_PASSWORD_LENGTH = 6;
const MAX_NAME_LENGTH = 60;
// Activity (meeting history)
const ROOM_CODE_RE = /^[a-z0-9][a-z0-9-]{2,31}$/;
const ROLES = ["hosted", "joined"];
const DEDUPE_WINDOW_MS = 60_000; // same room twice within a minute = one entry
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// Use : Never send the hash or the token back as part of the profile.
const publicUser = (user) => ({ name: user.name, username: user.username });

export const login = async (req, res) => {
  const username =
    typeof req.body.username === "string" ? req.body.username.trim() : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";

  if (!username || !password) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "All fields are required" });
  }

  try {
    const user = await userModel.findOne({ username });

    const valid = user ? await bcrypt.compare(password, user.password) : false;
    if (!valid) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Invalid username or password" });
    }

    const token = crypto.randomBytes(20).toString("hex");
    user.token = token;
    await user.save();

    return res
      .status(httpStatus.OK)
      .json({ message: "Login successful", token, user: publicUser(user) });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

export const register = async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const username =
    typeof req.body.username === "string" ? req.body.username.trim() : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";

  if (!name || !username || !password) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "All fields are required" });
  }
  if (!USERNAME_RE.test(username)) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message:
        "Username must be 4-20 characters: letters, numbers or underscore",
    });
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    });
  }

  try {
    const existingUser = await userModel.findOne({ username });
    if (existingUser) {
      return res
        .status(httpStatus.CONFLICT)
        .json({ message: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await userModel.create({
      name,
      username,
      password: hashedPassword,
    });

    return res
      .status(httpStatus.CREATED)
      .json({ message: "User registered successfully" });
  } catch (err) {
    // Two simultaneous sign-ups can both pass findOne; the unique index catches it.
    if (err?.code === 11000) {
      return res
        .status(httpStatus.CONFLICT)
        .json({ message: "Username already exists" });
    }
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

// GET /me  (requireAuth) -> current user, used by the client to restore a session
export const me = async (req, res) => {
  return res.status(httpStatus.OK).json({ user: publicUser(req.user) });
};

// PATCH /me  (requireAuth) { name } -> update the display name
export const updateProfile = async (req, res) => {
  const name =
    typeof req.body.name === "string"
      ? req.body.name.trim().replace(/\s+/g, " ")
      : "";
  if (!name) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Name can't be empty" });
  }
  if (name.length > MAX_NAME_LENGTH) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: `Name must be at most ${MAX_NAME_LENGTH} characters` });
  }

  try {
    req.user.name = name;
    await req.user.save();
    return res
      .status(httpStatus.OK)
      .json({ message: "Profile updated", user: publicUser(req.user) });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

// POST /change-password  (requireAuth) { currentPassword, newPassword }
export const changePassword = async (req, res) => {
  const currentPassword =
    typeof req.body.currentPassword === "string"
      ? req.body.currentPassword
      : "";
  const newPassword =
    typeof req.body.newPassword === "string" ? req.body.newPassword : "";

  if (!currentPassword || !newPassword) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "All fields are required" });
  }
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    });
  }
  if (newPassword === currentPassword) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "New password must be different from the current one" });
  }

  try {
    // 400, not 401: a 401 would make the client think the login expired.
    if (!(await bcrypt.compare(currentPassword, req.user.password))) {
      return res
        .status(httpStatus.BAD_REQUEST)
        .json({ message: "Current password is incorrect" });
    }
    req.user.password = await bcrypt.hash(newPassword, 10);
    await req.user.save();
    return res.status(httpStatus.OK).json({ message: "Password changed" });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

// DELETE /me  (requireAuth) { password } -> removes the account and its history,
// and closes meetings it created that have not started yet.
export const deleteAccount = async (req, res) => {
  const password =
    typeof req.body?.password === "string" ? req.body.password : "";
  if (!password) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "Enter your password to confirm" });
  }

  try {
    if (!(await bcrypt.compare(password, req.user.password))) {
      return res
        .status(httpStatus.BAD_REQUEST)
        .json({ message: "Password is incorrect" });
    }

    await meetingModel.deleteMany({ user_id: String(req.user._id) });
    await Room.updateMany(
      { hostUserId: req.user._id, status: "pending" },
      {
        $set: {
          status: "ended",
          endedAt: new Date(),
          endReason: "host-deleted",
        },
      },
    );
    await userModel.deleteOne({ _id: req.user._id });

    return res.status(httpStatus.OK).json({ message: "Account deleted" });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

export const logout = async (req, res) => {
  try {
    req.user.token = undefined;
    await req.user.save();
    return res.status(httpStatus.OK).json({ message: "Logged out" });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

const publicMeeting = (m) => ({
  id: String(m._id),
  meetingCode: m.meetingCode,
  role: m.role ?? "joined",
  date: m.date,
});

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toPositiveInt = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

// POST /add-to-activity  (requireAuth)
// body: { meetingCode, role?: "hosted" | "joined" }
// Called by the client when the user actually joins a room.
export const addToActivity = async (req, res) => {
  const meetingCode =
    typeof req.body.meetingCode === "string"
      ? req.body.meetingCode.trim().toLowerCase()
      : "";
  const role = req.body.role ?? "joined";

  if (!ROOM_CODE_RE.test(meetingCode)) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "A valid meeting code is required" });
  }
  if (!ROLES.includes(role)) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: 'Role must be "hosted" or "joined"' });
  }

  try {
    const user_id = String(req.user._id);

    // Double clicks / page reloads should not create duplicate rows.
    const recent = await meetingModel.findOne({
      user_id,
      meetingCode,
      date: { $gte: new Date(Date.now() - DEDUPE_WINDOW_MS) },
    });
    if (recent) {
      return res
        .status(httpStatus.OK)
        .json({ message: "Already recorded", meeting: publicMeeting(recent) });
    }

    const meeting = await meetingModel.create({ user_id, meetingCode, role });
    return res
      .status(httpStatus.CREATED)
      .json({ message: "Activity recorded", meeting: publicMeeting(meeting) });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

// GET /get-all-activity  (requireAuth)
// query: q, role=hosted|joined, from, to (ISO dates), sort=newest|oldest, page, limit
// -> { meetings, total, page, pages, counts: { all, hosted, joined } }
// `counts` ignore the filters so the UI can show totals on its filter chips.
export const getAllActivity = async (req, res) => {
  const { role, from, to } = req.query;
  const q =
    typeof req.query.q === "string"
      ? req.query.q.trim().toLowerCase().slice(0, 32)
      : "";
  const sortDir = req.query.sort === "oldest" ? 1 : -1;
  const page = toPositiveInt(req.query.page, 1);
  const limit = Math.min(
    toPositiveInt(req.query.limit, DEFAULT_LIMIT),
    MAX_LIMIT,
  );

  if (role && !ROLES.includes(role)) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: 'Role must be "hosted" or "joined"' });
  }

  const fromDate = from ? new Date(from) : null;
  const toDate = to ? new Date(to) : null;
  if (
    (fromDate && Number.isNaN(fromDate.getTime())) ||
    (toDate && Number.isNaN(toDate.getTime()))
  ) {
    return res
      .status(httpStatus.BAD_REQUEST)
      .json({ message: "from/to must be valid dates" });
  }

  try {
    const base = { user_id: String(req.user._id) };
    const filter = { ...base };

    // Old rows have no role, so "joined" means "anything that is not hosted".
    if (role === "hosted") filter.role = "hosted";
    if (role === "joined") filter.role = { $ne: "hosted" };
    if (q) filter.meetingCode = { $regex: escapeRegExp(q), $options: "i" };
    if (fromDate || toDate) {
      filter.date = {};
      if (fromDate) filter.date.$gte = fromDate;
      if (toDate) filter.date.$lte = toDate;
    }

    const [meetings, total, all, hosted] = await Promise.all([
      meetingModel
        .find(filter)
        .sort({ date: sortDir, _id: sortDir })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      meetingModel.countDocuments(filter),
      meetingModel.countDocuments(base),
      meetingModel.countDocuments({ ...base, role: "hosted" }),
    ]);

    return res.status(httpStatus.OK).json({
      meetings: meetings.map(publicMeeting),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      counts: { all, hosted, joined: all - hosted },
    });
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};
