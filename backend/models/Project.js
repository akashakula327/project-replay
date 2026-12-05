import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    owner: {
      type: String,
      required: true
    },

    repo: {
      type: String,
      required: true
    },

    githubUrl: {
      type: String,
      required: true
    },

    description: {
      type: String,
      default: ""
    },

    branch: {
      type: String,
      default: "main"
    },

    lastSyncedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Project", projectSchema);