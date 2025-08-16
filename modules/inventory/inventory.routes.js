const express = require("express");
const router = express.Router();
const inventoryController = require("./inventory.controller");
const authMiddleware = require("../../middlewares/auth.middleware");

router.patch(
  "/update-stock",
  authMiddleware(["supplier"]),
  inventoryController.updateStock
);

module.exports = router;
