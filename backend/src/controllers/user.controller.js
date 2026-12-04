import userModel from "../models/user.model.js";
import bcrypt from "bcrypt";
import httpStatus from "http-status";
import crypto from "crypto";

const USERNAME_RE = /^[A-Za-z0-9_]{4,20}$/;
const MIN_PASSWORD_LENGTH = 6;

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

export const addToActivity = async (req, res) => {};
export const getAllActivity = async (req, res) => {};
