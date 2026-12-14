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
  title: {
    type: String,
    trim: true,
    maxlength: 80,
  }, // scheduled meetings only
  scheduledFor: { type: Date, index: true }, // set for scheduled meetings, empty for instant ones
  createdAt: { type: Date, default: Date.now },
  startedAt: { type: Date },
  endedAt: { type: Date },
  endReason: { type: String }, // host-left | expired | server-restart | cancelled | host-deleted
});

const Room = mongoose.model("Room", roomSchema);

export default Room;
