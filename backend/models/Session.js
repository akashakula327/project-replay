import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    startedAt: {
      type: Date,
      default: Date.now
    },

    endedAt: Date,

    completed: {
      type: [String],
      default: []
    },

    blockers: {
      type: [String],
      default: []
    },

    nextSteps: {
      type: [String],
      default: []
    },

    notes: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active"
    }
  },

  { timestamps: true }
);

sessionSchema.index(
  { projectId: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "active"
    }
  }
);

export default mongoose.model(
  "Session",
  sessionSchema
);