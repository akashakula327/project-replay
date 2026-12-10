import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300
    },

    description: {
      type: String,
      default: "",
      maxlength: 5000
    },

    status: {
      type: String,
      enum: ["todo", "in_progress", "done"],
      default: "todo"
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },

    dueDate: Date,

    completedAt: Date
  },

  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);