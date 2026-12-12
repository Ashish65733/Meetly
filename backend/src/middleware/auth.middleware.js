import httpStatus from "http-status";
import userModel from "../models/user.model.js";

// Expects:  Authorization: Bearer <token>
// Looks the token up on the user document (set at login) and attaches the user.
export const requireAuth = async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res
      .status(httpStatus.UNAUTHORIZED)
      .json({ message: "Authentication required" });
  }

  try {
    const user = await userModel.findOne({ token });
    if (!user) {
      return res
        .status(httpStatus.UNAUTHORIZED)
        .json({ message: "Session expired. Please sign in again." });
    }

    req.user = user;
    return next();
  } catch (err) {
    return res
      .status(httpStatus.INTERNAL_SERVER_ERROR)
      .json({ message: `Something went wrong : ${err.message}` });
  }
};

// Same lookup as requireAuth, but never rejects: a missing or stale token just
// means "guest". Used by public endpoints that behave differently for hosts.
export const optionalAuth = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme === "Bearer" && token) {
    try {
      req.user = (await userModel.findOne({ token })) || undefined;
    } catch {
      req.user = undefined;
    }
  }
  next();
};
