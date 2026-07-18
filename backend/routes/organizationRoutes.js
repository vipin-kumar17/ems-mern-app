const express = require("express");
const router = express.Router();
const { getOrganizationTree } = require("../controllers/organizationController");
const { protect } = require("../middleware/auth");

router.get("/tree", protect, getOrganizationTree);

module.exports = router;
