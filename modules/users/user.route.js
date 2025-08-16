const express = require("express");
const router = express.Router();
const {
  createUserController,
  getAllUsersController,
} = require("./user.controller");
const validate = require("../../middlewares/validate");
const { createUserSchema } = require("./user.validation");
const authMiddleware = require("../../middlewares/auth.middleware");

// Only admin can manage users
router.post("/", authMiddleware(["admin"]), validate(createUserSchema), createUserController);
router.get("/", authMiddleware(["admin"]), getAllUsersController);

module.exports = router;
