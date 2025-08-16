const express = require("express");
const router = express.Router();
const authMiddleware = require("../../middlewares/auth.middleware");
const orderController = require("./orders.controller");

// Buyer
router.post("/", authMiddleware(["BUYER"]), orderController.placeOrder);
router.get("/", authMiddleware(["BUYER"]), orderController.getBuyerOrders);

// Supplier
router.get(
  "/supplier",
  authMiddleware(["SUPPLIER"]),
  orderController.getSupplierOrders
);

// Admin
router.get("/all", authMiddleware(["ADMIN"]), orderController.getAllOrders);

// Get order by ID
router.get(
  "/:id",
  authMiddleware(["ADMIN", "SUPPLIER", "BUYER"]),
  orderController.getOrderById
);

// Delete order
router.delete("/:id", authMiddleware(["admin"]), orderController.deleteOrder);

// Update order status
router.patch(
  "/status",
  authMiddleware(["ADMIN", "SUPPLIER"]),
  orderController.updateOrderStatus
);

module.exports = router;
