// auth.service.js
const prisma = require("../../db/prisma");
const { hashPassword, comparePassword } = require("../../utils/bcrypt");
const { generateToken } = require("../../utils/jwt");

async function registerUser(data) {
  const hashed = await hashPassword(data.password);
  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashed,
      role: data.role || "BUYER",
    },
  });
}

async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("Invalid email or password");

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) throw new Error("Invalid email or password");

  const token = generateToken({ id: user.id, role: user.role });
  return { user, token };
}

module.exports = { registerUser, loginUser };
