const Joi = require("joi");

// Create Order Validation
const createOrderSchema = Joi.object({
  userId: Joi.number().integer().required(),
  products: Joi.array()
    .items(
      Joi.object({
        productId: Joi.number().integer().required(),
        quantity: Joi.number().positive().required(),
      })
    )
    .min(1)
    .required(),
  status: Joi.string()
    .valid("PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED")
    .default("PENDING"),
});

// Update Order Status Validation
const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid("PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED")
    .required(),
});

// Optional: Query Validation for GET Orders
const getOrdersQuerySchema = Joi.object({
  userId: Joi.number().integer(),
  supplierId: Joi.number().integer(),
  status: Joi.string().valid(
    "PENDING",
    "CONFIRMED",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED"
  ),
});

// Middleware functions
function validateCreateOrder(req, res, next) {
  const { error } = createOrderSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
}

function validateUpdateOrderStatus(req, res, next) {
  const { error } = updateOrderStatusSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
}

function validateGetOrdersQuery(req, res, next) {
  const { error } = getOrdersQuerySchema.validate(req.query);
  if (error) return res.status(400).json({ error: error.details[0].message });
  next();
}

module.exports = {
  validateCreateOrder,
  validateUpdateOrderStatus,
  validateGetOrdersQuery,
};
