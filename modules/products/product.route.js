const express = require("express");
const router = express.Router();
const validate = require("../../middlewares/validate");
const authMiddleware = require("../../middlewares/auth.middleware");
const {
  createProductController,
  getAllProductsController,
  getProductByIdController,
  updateProductController,
  deleteProductController,
  updateStockController,
} = require("./product.controller");
const {
  createProductSchema,
  updateStockSchema,
} = require("./product.validation");

// Public
router.get("/", getAllProductsController);
router.get("/:id", getProductByIdController);

// Supplier protected
router.post(
  "/",
  authMiddleware(["SUPPLIER"]),
  validate(createProductSchema),
  createProductController
);

router.put(
  "/",
  authMiddleware(["SUPPLIER"]),
  validate(createProductSchema),
  updateProductController
);

router.delete("/:id", authMiddleware(["SUPPLIER"]), deleteProductController);

// Update stock quantity (PATCH /products/:id/stock)
router.patch(
  "/stock",
  authMiddleware(["ADMIN", "SUPPLIER"]),
  validate(updateStockSchema),
  updateStockController
);

module.exports = router;
