// src/modules/products/product.validation.js
const Joi = require("joi");

const createProductSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(500).optional(),
  price: Joi.number().positive().required(),
  stock: Joi.number().min(0).required(),
  unitOfMeasure: Joi.string().min(1).max(20).required(), // e.g., "KG", "Litre"
  conversionUnit: Joi.string().min(1).max(20).optional(), // e.g., "GM", "ML"
  conversionFactor: Joi.number().positive().optional(), // e.g., 1000 for KG -> GM
  supplierId: Joi.number().integer().required(), 
});


// Update Stock Validation
const updateStockSchema = Joi.object({
  quantity: Joi.number().positive().required(),
  unit: Joi.string().trim().required(),
});

module.exports = { createProductSchema, updateStockSchema };
