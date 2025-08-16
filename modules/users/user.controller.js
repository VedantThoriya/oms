// src/modules/users/user.controller.js
const userService = require("./user.service");

const createUserController = async (validatedData) => {
  return await userService.createUser(validatedData);
};

const getAllUsersController = async () => {
  return await userService.getAllUsers();
};

module.exports = {
  createUserController,
  getAllUsersController,
};
