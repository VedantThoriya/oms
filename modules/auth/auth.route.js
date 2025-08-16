// auth.route.js
const express = require("express");
const { register, login } = require("./auth.controller");
const { registerSchema, loginSchema } = require("./auth.validation");
const validate = require("../../middlewares/validate");

const router = express.Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);

module.exports = router;
