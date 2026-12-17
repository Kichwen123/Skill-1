import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Skill name is required"],
      trim: true,
      minlength: [2, "Skill name must be at least 2 characters"],
      maxlength: [50, "Skill name cannot exceed 50 characters"],
    },
  },
  { timestamps: true }
);

// One user cannot add the same skill twice
skillSchema.index({ user: 1, name: 1 }, { unique: true });

const Skill = mongoose.model("Skill", skillSchema);
export default Skill;