const prisma = require("../../db/prisma");

// Convert quantity to base unit
function toBaseQuantity(product, qty, unit) {
  if (qty == null)
    throw Object.assign(new Error("Quantity missing"), { status: 400 });

  const numericQty = Number(qty);
  if (Number.isNaN(numericQty) || numericQty <= 0) {
    throw Object.assign(new Error("Quantity must be a positive number"), {
      status: 400,
    });
  }

  const baseUnit = product.unitOfMeasure; // e.g. "kg"
  const convUnit = product.conversionUnit; // e.g. "g"
  const factor = Number(product.conversionFactor); // e.g. 1000 (1 kg = 1000 g)

  if (unit === baseUnit) return numericQty;

  if (convUnit && unit === convUnit) {
    if (!factor || factor <= 0) {
      throw Object.assign(
        new Error(`Invalid conversion factor for product ${product.id}`),
        { status: 500 }
      );
    }
    return numericQty / factor;
  }

  throw Object.assign(
    new Error(
      `Unsupported unit "${unit}" for product ${product.id}. ` +
        `Supported: ${baseUnit}${convUnit ? " or " + convUnit : ""}`
    ),
    { status: 400 }
  );
}

// Create order with stock validation + deduction
async function createOrder(buyerId, items) {
  if (!buyerId)
    throw Object.assign(new Error("buyerId required"), { status: 400 });
  if (!Array.isArray(items) || items.length === 0)
    throw Object.assign(new Error("items required"), { status: 400 });

  // Fetch all required products
  const productIds = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });
  const productMap = new Map(products.map((p) => [p.id, p]));

  // Validate products exist
  for (const it of items) {
    if (!productMap.has(it.productId)) {
      throw Object.assign(new Error(`Product ${it.productId} not found`), {
        status: 400,
      });
    }
  }

  // Prepare items + compute total
  let total = 0;
  const preparedItems = items.map((it) => {
    const product = productMap.get(it.productId);
    const baseQty = toBaseQuantity(product, it.quantity, it.unit);
    const pricePerBase = Number(product.price);
    const lineTotal = Number((pricePerBase * baseQty).toFixed(2));
    total += lineTotal;
    return {
      productId: it.productId,
      quantity: Number(it.quantity),
      unit: it.unit,
      baseQuantity: baseQty,
      price: pricePerBase,
    };
  });

  // Check stock availability
  for (const it of preparedItems) {
    const product = productMap.get(it.productId);
    const available = Number(product.stockQuantity ?? product.stock ?? 0);
    if (available < it.baseQuantity) {
      throw Object.assign(
        new Error(
          `Insufficient stock for product ${product.id}. ` +
            `Available: ${available}, required: ${it.baseQuantity}`
        ),
        { status: 400 }
      );
    }
  }

  // Transaction: create order, deduct stock, create history
  const order = await prisma.$transaction(async (tx) => {
    // Create order
    const createdOrder = await tx.order.create({
      data: { buyerId, status: "PENDING", total },
    });

    // Create items + deduct stock
    for (const it of preparedItems) {
      await tx.orderItem.create({
        data: {
          orderId: createdOrder.id,
          productId: it.productId,
          quantity: it.quantity,
          unit: it.unit,
          baseQuantity: it.baseQuantity,
          price: it.price,
        },
      });

      await tx.product.update({
        where: { id: it.productId },
        data: {
          stock: {
            decrement: it.baseQuantity,
          },
        },
      });
    }

    // Create initial status history
    await tx.orderHistory.create({
      data: {
        orderId: createdOrder.id,
        status: createdOrder.status,
        changedById: buyerId,
      },
    });

    // ✅ Return full order (use createdOrder.id instead of hardcoded 10)
    return await tx.order.findUnique({
      where: { id: createdOrder.id },
      include: {
        items: {
          include: { product: true },
        },
        histories: {
          include: { changedBy: true },
          orderBy: { changedAt: "asc" },
        },
        buyer: true,
      },
    });
  });

  return order;
}

// Get orders for supplier
async function getOrdersForSupplier(supplierId) {
  if (!supplierId)
    throw Object.assign(new Error("supplierId required"), { status: 400 });
  const items = await prisma.orderItem.findMany({
    where: { product: { supplierId } },
    include: {
      order: {
        include: {
          items: { include: { product: true } },
          histories: true,
          buyer: true,
        },
      },
      product: true,
    },
    orderBy: { id: "desc" },
  });
  const ordersMap = new Map();
  for (const it of items) if (it.order) ordersMap.set(it.order.id, it.order);
  return Array.from(ordersMap.values());
}

// Update stock quantity for a product (admin)
async function updateOrderStatusByAdmin(orderId, newStatus, adminId) {
  // Validate order exists
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) {
    const err = new Error("Order not found");
    err.status = 404;
    throw err;
  }

  // Allowed statuses
  const allowedStatuses = [
    "PENDING",
    "CONFIRMED",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
  ];
  if (!allowedStatuses.includes(newStatus)) {
    const err = new Error("Invalid status");
    err.status = 400;
    throw err;
  }

  // Update order status
  const updatedOrder = await prisma.order.update({
    where: { id: orderId },
    data: { status: newStatus },
  });

  // Create order history entry
  await prisma.orderHistory.create({
    data: {
      status: newStatus, // new status
      order: {
        connect: { id: orderId }, // connect to the existing order
      },
      changedBy: {
        connect: { id: adminId }, // connect to the user who changed the status
      },
    },
  });

  return updatedOrder;
}

// Get order by ID
async function getOrderById(orderId) {
  if (!orderId)
    throw Object.assign(new Error("orderId required"), { status: 400 });
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } }, history: true },
  });
  if (!order)
    throw Object.assign(new Error("Order not found"), { status: 404 });
  return order;
}

// Get orders for user (buyer)
async function getOrdersForUser(userId) {
  if (!userId)
    throw Object.assign(new Error("userId required"), { status: 400 });

  return prisma.order.findMany({
    where: { buyerId: userId },
    include: {
      items: { include: { product: true } },
      histories: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

// List all orders with pagination
async function listAllOrders({ skip = 0, take = 50 } = {}) {
  return prisma.order.findMany({
    include: {
      items: { include: { product: true } },
      history: true,
      buyer: true,
    },
    orderBy: { createdAt: "desc" },
    skip,
    take,
  });
}

module.exports = {
  createOrder,
  getOrderById,
  getOrdersForUser,
  getOrdersForSupplier,
  listAllOrders,
  updateOrderStatusByAdmin,
};
