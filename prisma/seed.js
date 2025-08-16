const prisma = require("../db/prisma.js");
const { hashPassword } = require("../utils/bcrypt.js");

async function main() {
  console.log("🌱 Starting database seeding...");

  // --- Reset DB (truncate all tables in correct order) ---
  await prisma.orderHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // --- Hash passwords ---
  const adminPass = await hashPassword("admin123");
  const supplierPass = await hashPassword("supplier123");
  const buyerPass = await hashPassword("buyer123");

  // --- Create Users ---
  const admin = await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@oms.com",
      password: adminPass,
      role: "ADMIN",
    },
  });

  const supplier = await prisma.user.create({
    data: {
      name: "Supplier One",
      email: "supplier1@oms.com",
      password: supplierPass,
      role: "SUPPLIER",
    },
  });

  const buyer = await prisma.user.create({
    data: {
      name: "Buyer One",
      email: "buyer1@oms.com",
      password: buyerPass,
      role: "BUYER",
    },
  });

  // --- Create Products ---
  const productA = await prisma.product.create({
    data: {
      name: "Product A",
      description: "High-quality product A",
      price: 100,
      unitOfMeasure: "kg",
      conversionUnit: "gm",
      conversionFactor: 1000,
      stock: 50,
      supplierId: supplier.id,
    },
  });

  const productB = await prisma.product.create({
    data: {
      name: "Product B",
      description: "Premium product B",
      price: 200,
      unitOfMeasure: "litre",
      conversionUnit: "ml",
      conversionFactor: 1000,
      stock: 30,
      supplierId: supplier.id,
    },
  });

  // --- Create Orders ---
  // Order 1
  const order1 = await prisma.order.create({
    data: {
      buyerId: buyer.id,
      status: "PENDING",
      total: 0, // will calculate later
    },
  });

  const order1ItemsData = [
    {
      orderId: order1.id,
      productId: productA.id,
      quantity: 500, // gm
      unit: "gm",
      baseQuantity: 0.5, // converted to kg
      price: productA.price * 0.5, // 50
    },
    {
      orderId: order1.id,
      productId: productB.id,
      quantity: 1500, // ml
      unit: "ml",
      baseQuantity: 1.5, // converted to litre
      price: productB.price * 1.5, // 300
    },
  ];
  await prisma.orderItem.createMany({ data: order1ItemsData });

  // Update total for Order 1
  const total1 = order1ItemsData.reduce((sum, item) => sum + item.price, 0);
  await prisma.order.update({
    where: { id: order1.id },
    data: { total: total1 },
  });

  // Add order history for Order 1
  await prisma.orderHistory.create({
    data: {
      orderId: order1.id,
      status: "PENDING",
      changedAt: new Date(),
      changedById: buyer.id,
    },
  });

  // Order 2
  const order2 = await prisma.order.create({
    data: {
      buyerId: buyer.id,
      status: "CONFIRMED",
      total: 0,
    },
  });

  const order2ItemsData = [
    {
      orderId: order2.id,
      productId: productA.id,
      quantity: 1000,
      unit: "gm",
      baseQuantity: 1, // 1 kg
      price: productA.price * 1, // 100
    },
  ];
  await prisma.orderItem.createMany({ data: order2ItemsData });

  // Update total for Order 2
  const total2 = order2ItemsData.reduce((sum, item) => sum + item.price, 0);
  await prisma.order.update({
    where: { id: order2.id },
    data: { total: total2 },
  });

  // Add order history for Order 2
  await prisma.orderHistory.createMany({
    data: [
      {
        orderId: order2.id,
        status: "PENDING",
        changedAt: new Date(Date.now() - 1000 * 60 * 60), // 1 hr ago
        changedById: buyer.id,
      },
      {
        orderId: order2.id,
        status: "CONFIRMED",
        changedAt: new Date(),
        changedById: supplier.id,
      },
    ],
  });

  console.log("✅ Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
