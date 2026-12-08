import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema({
  user_id: {
    type: String,
  },
  meetingCode: {
    type: String,
    required: [true, "Meeting code is required"],
  },
  role: {
    type: String,
    enum: ["hosted", "joined"],
    default: "joined",
  },
  date: {
    type: Date,
    default: Date.now,
    required: true,
  },
});

meetingSchema.index({ user_id: 1, date: -1 });

export default mongoose.model("meetings", meetingSchema);
