import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 24,
      default: null,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
    },
    oauthProvider: {
      type: String,
      enum: ["google", "github"],
      required: true,
    },
    oauthId: {
      type: String,
      required: true,
    },
    profilePic: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

userSchema.index(
  { username: 1 },
  {
    unique: true,
    partialFilterExpression: { username: { $type: "string" } },
  },
);
userSchema.index({ email: 1 });
userSchema.index({ oauthProvider: 1, oauthId: 1 }, { unique: true });

export default mongoose.model("User", userSchema);
