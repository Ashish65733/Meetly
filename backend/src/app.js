import express from "express";
import { createServer } from "node:http";
import { connectToSocket } from "./controllers/socketManager.js";
import userRouter from "./routes/user.route.js";
import roomRouter from "./routes/room.route.js";
import cors from "cors";
import mongoose from "mongoose";

const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: true, limit: "40kb" }));

// Cheap "is the server up?" check. The frontend polls it while a sleeping free-tier
// host wakes up. ready is false until the database connection is open.
app.get("/api/health", (req, res) => {
  res.json({ ok: true, ready: mongoose.connection.readyState === 1 });
});

app.use("/api/user", userRouter);
app.use("/api/rooms", roomRouter);

export default server;
