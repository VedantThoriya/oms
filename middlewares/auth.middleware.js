const jwt = require("jsonwebtoken");
const prisma = require("../db/prisma");

module.exports =
  (allowedRoles = []) =>
  async (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({ where: { id: decoded.id } });
      if (!user) return res.status(401).json({ error: "User not found" });

      console.log("user role:", user.role);
      if (allowedRoles.length && !allowedRoles.includes(user.role)) {
        return res.status(403).json({ error: "Forbidden" });
      }
      console.log("Authenticated user:", user);
      req.user = user;
      next();
    } catch (err) {
      return res.status(401).json({ error: "Invalid token" });
    }
  };
