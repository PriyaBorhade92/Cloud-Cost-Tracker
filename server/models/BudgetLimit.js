const mongoose = require("mongoose");

const budgetLimitSchema = new mongoose.Schema(
  {
    environment: {
      type: String,
      required: [true, "Environment is required"],
      unique: true,
      enum: {
        values: ["dev", "staging", "prod"],
        message: "Environment must be dev, staging, or prod",
      },
    },
    monthlyCapUsd: {
      type: Number,
      required: [true, "Monthly budget cap is required"],
      min: [1, "Monthly budget cap must be at least $1"],
    },
    alertThresholdPercent: {
      type: Number,
      default: 80,
      min: [1, "Threshold must be at least 1%"],
      max: [100, "Threshold cannot exceed 100%"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BudgetLimit", budgetLimitSchema);