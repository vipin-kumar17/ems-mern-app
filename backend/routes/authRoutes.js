const express = require("express");
const router = express.Router();
const { login, logout, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const { validateLogin } = require("../middleware/validate");

router.post("/login", validateLogin, login);
router.post("/logout", protect, logout);
router.get("/me", protect, getMe);

module.exports = router;
