// src/modules/users/user.validation.js
const Joi = require("joi");

const createUserSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid("BUYER", "SUPPLIER", "ADMIN").default("BUYER"),
});

module.exports = {
  createUserSchema,
};
