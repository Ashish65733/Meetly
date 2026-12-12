import express from "express";
import { createServer } from "node:http";
import { connectToSocket } from "./controllers/socketManager.js";
import userRouter from "./routes/user.route.js";
import roomRouter from "./routes/room.route.js";
import cors from "cors";

const app = express();
const server = createServer(app);
const io = connectToSocket(server);

app.use(cors());
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: true, limit: "40kb" }));

app.use("/api/user", userRouter);
app.use("/api/rooms", roomRouter);

app.get("/test", (req, res) => {
  res.json({ Hello: "world" });
});

export default server;
