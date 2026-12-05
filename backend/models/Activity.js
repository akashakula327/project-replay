import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    externalId: {
      type: String,
      required: true
    },

    type: {
      type: String,
      enum: ["commit", "issue", "pull_request", "ci"],
      required: true
    },

    title: {
      type: String,
      required: true
    },

    author: {
      type: String,
      default: "Unknown"
    },

    occurredAt: {
      type: Date,
      required: true
    },

    sourceUrl: String,

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },

  { timestamps: true }
);

activitySchema.index(
  { projectId: 1, type: 1, externalId: 1 },
  { unique: true }
);

export default mongoose.model(
  "Activity",
  activitySchema
);