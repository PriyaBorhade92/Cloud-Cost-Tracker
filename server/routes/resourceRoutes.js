const express = require("express");
const router = express.Router();
const {
  getResources,
  createResource,
  updateResource,
  deleteResource,
} = require("../controllers/resourceController");

router.route("/").get(getResources).post(createResource);
router.route("/:id").patch(updateResource).delete(deleteResource);

module.exports = router;