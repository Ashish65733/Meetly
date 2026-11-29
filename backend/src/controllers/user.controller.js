import userModel from "../models/user.model.js";
import bcrypt from "bcrypt";
import httpStatus from "http-status";
import crypto from "crypto";

export const login = async (req, res) => {
  let { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const user = await userModel.findOne({ username });
    if (!user) {
      return res.status(NOT_FOUND).json({ message: "User not found" });
    }

    if (bcrypt.compareSync(password, user.password)) {
      let token = crypto.randomBytes(20).toString("hex");

      user.token = token;
      await user.save();

      return res
        .status(httpStatus.OK)
        .json({ message: "Login successful", token });
    }

    return res
      .status(httpStatus.UNAUTHORIZED)
      .json({ message: "Invalid password" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

export const register = async (req, res) => {
  let { name, username, password } = req.body;

  if (!name || !username || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  try {
    const existingUser = await userModel.findOne({ username });
    if (existingUser) {
      return res
        .status(httpStatus.FOUND)
        .json({ message: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      name,
      username,
      password: hashedPassword,
    });

    return res
      .status(httpStatus.CREATED)
      .json({ message: "User registered successfully" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};
export const addToActivity = async (req, res) => {};
export const getAllActivity = async (req, res) => {};
