const express = require("express");
const router = express.Router();
const {
  getBudgetSummary,
  upsertBudgetLimit,
} = require("../controllers/budgetController");

router.get("/summary", getBudgetSummary);
router.put("/:environment", upsertBudgetLimit);

module.exports = router;