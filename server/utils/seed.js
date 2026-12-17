require("dotenv").config();
const mongoose = require("mongoose");
const CloudResource = require("../models/CloudResource");
const BudgetLimit = require("../models/BudgetLimit");

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    await CloudResource.deleteMany();
    await BudgetLimit.deleteMany();

    await BudgetLimit.insertMany([
      { environment: "dev", monthlyCapUsd: 300, alertThresholdPercent: 80 },
      { environment: "staging", monthlyCapUsd: 600, alertThresholdPercent: 80 },
      { environment: "prod", monthlyCapUsd: 2000, alertThresholdPercent: 85 },
    ]);

    await CloudResource.insertMany([
      {
        name: "prod-k8s-worker-pool",
        provider: "AWS",
        serviceType: "Compute",
        environment: "prod",
        ownerTeam: "Platform",
        monthlyCostUsd: 1120,
        status: "Active",
      },
      {
        name: "prod-postgres-primary",
        provider: "AWS",
        serviceType: "Database",
        environment: "prod",
        ownerTeam: "Core API",
        monthlyCostUsd: 640,
        status: "Active",
      },
      {
        name: "staging-ml-gpu-node",
        provider: "GCP",
        serviceType: "Compute",
        environment: "staging",
        ownerTeam: "AI Ops",
        monthlyCostUsd: 490,
        status: "Idle",
      },
      {
        name: "dev-s3-logs-bucket",
        provider: "AWS",
        serviceType: "Storage",
        environment: "dev",
        ownerTeam: "DevOps",
        monthlyCostUsd: 85,
        status: "Active",
      },
    ]);

    console.log("Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Seed Error:", error.message);
    process.exit(1);
  }
};

seedData();