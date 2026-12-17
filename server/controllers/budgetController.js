const BudgetLimit = require("../models/BudgetLimit");
const CloudResource = require("../models/CloudResource");

// @desc    Get budget limits and current spend summary per environment
// @route   GET /api/budgets/summary
const getBudgetSummary = async (req, res, next) => {
  try {
    const spendAggregation = await CloudResource.aggregate([
      { $match: { status: { $ne: "Terminated" } } },
      {
        $group: {
          _id: "$environment",
          totalSpendUsd: { $sum: "$monthlyCostUsd" },
          resourceCount: { $sum: 1 },
          idleSpendUsd: {
            $sum: {
              $cond: [{ $eq: ["$status", "Idle"] }, "$monthlyCostUsd", 0],
            },
          },
        },
      },
    ]);

    const budgets = await BudgetLimit.find().lean();
    const spendMap = Object.fromEntries(
      spendAggregation.map((item) => [item._id, item])
    );

    const summary = ["dev", "staging", "prod"].map((env) => {
      const budget = budgets.find((b) => b.environment === env) || {
        monthlyCapUsd: 0,
        alertThresholdPercent: 80,
      };
      const spendData = spendMap[env] || {
        totalSpendUsd: 0,
        resourceCount: 0,
        idleSpendUsd: 0,
      };

      const utilizationPercent =
        budget.monthlyCapUsd > 0
          ? Number(((spendData.totalSpendUsd / budget.monthlyCapUsd) * 100).toFixed(1))
          : 0;

      let alertStatus = "Healthy";
      if (budget.monthlyCapUsd > 0) {
        if (utilizationPercent >= 100) alertStatus = "Exceeded";
        else if (utilizationPercent >= budget.alertThresholdPercent) alertStatus = "Warning";
      }

      return {
        environment: env,
        monthlyCapUsd: budget.monthlyCapUsd,
        alertThresholdPercent: budget.alertThresholdPercent,
        totalSpendUsd: spendData.totalSpendUsd,
        idleSpendUsd: spendData.idleSpendUsd,
        resourceCount: spendData.resourceCount,
        utilizationPercent,
        alertStatus,
      };
    });

    res.status(200).json({ data: summary });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or update budget limit for an environment
// @route   PUT /api/budgets/:environment
const upsertBudgetLimit = async (req, res, next) => {
  try {
    const { environment } = req.params;
    const { monthlyCapUsd, alertThresholdPercent } = req.body;

    const updated = await BudgetLimit.findOneAndUpdate(
      { environment },
      { environment, monthlyCapUsd, alertThresholdPercent },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({ data: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBudgetSummary, upsertBudgetLimit };