import mongoose, { Schema } from "mongoose";

// One document per meeting code. A code is used exactly once:
//   pending -> live -> ended      (ended is final, the code is never reusable)
const roomSchema = new Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  hostUserId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  status: {
    type: String,
    enum: ["pending", "live", "ended"],
    default: "pending",
    index: true,
  },
  createdAt: { type: Date, default: Date.now },
  startedAt: { type: Date },
  endedAt: { type: Date },
  endReason: { type: String }, // host-left | expired | server-restart
});

const Room = mongoose.model("Room", roomSchema);

export default Room;
