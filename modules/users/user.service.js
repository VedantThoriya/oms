const prisma = require("../../db/prisma");
const bcrypt = require("../../utils/bcrypt");

const createUser = async (data) => {
  const hashedPassword = await bcrypt.hashPassword(data.password);

  return await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role,
    },
  });
};

const getAllUsers = async () => {
  return await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
};

module.exports = {
  createUser,
  getAllUsers,
};
