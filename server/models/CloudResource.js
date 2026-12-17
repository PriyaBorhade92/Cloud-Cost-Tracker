const mongoose = require("mongoose");

const cloudResourceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Resource name is required"],
      trim: true,
      maxlength: [80, "Resource name cannot exceed 80 characters"],
    },
    provider: {
      type: String,
      required: [true, "Cloud provider is required"],
      enum: {
        values: ["AWS", "GCP", "Azure"],
        message: "Provider must be AWS, GCP, or Azure",
      },
    },
    serviceType: {
      type: String,
      required: [true, "Service type is required"],
      enum: {
        values: ["Compute", "Database", "Storage", "Networking"],
        message: "Service type must be Compute, Database, Storage, or Networking",
      },
    },
    environment: {
      type: String,
      required: [true, "Environment is required"],
      enum: {
        values: ["dev", "staging", "prod"],
        message: "Environment must be dev, staging, or prod",
      },
    },
    ownerTeam: {
      type: String,
      required: [true, "Owner team is required"],
      trim: true,
    },
    monthlyCostUsd: {
      type: Number,
      required: [true, "Monthly cost in USD is required"],
      min: [0, "Monthly cost cannot be negative"],
    },
    status: {
      type: String,
      enum: {
        values: ["Active", "Idle", "Terminated"],
        message: "Status must be Active, Idle, or Terminated",
      },
      default: "Active",
    },
  },
  { timestamps: true }
);

cloudResourceSchema.index({ environment: 1, status: 1 });

module.exports = mongoose.model("CloudResource", cloudResourceSchema);