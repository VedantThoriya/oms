// auth.controller.js
const { registerUser, loginUser } = require("./auth.service");

async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);
    res.json({ message: "User registered", user });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { user, token } = await loginUser(req.body);
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
