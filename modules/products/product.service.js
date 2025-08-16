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

const createProduct = async (data) => {
  return await prisma.product.create({
    data: {
      name: data.name,
      description: data.description,
      price: Number(data.price),
      unitOfMeasure: data.unitOfMeasure || "unit", // base unit (e.g. kg, litre, piece)
      conversionUnit: data.conversionUnit || null, // optional alt unit (e.g. g, ml)
      conversionFactor: data.conversionFactor
        ? Number(data.conversionFactor)
        : null, // e.g. 1000 (1 kg = 1000 g)
      stock: data.stock || 0,
      supplier: {
        connect: { id: data.supplierId }, // ✅ connect relation properly
      },
    },
  });
};

const getAllProducts = async () => {
  // console.log("Fetching all products from the database");
  return await prisma.product.findMany({
    include: {
      supplier: { select: { id: true, name: true, email: true } },
    },
  });
};

const getProductById = async (id) => {
  return await prisma.product.findUnique({
    where: { id: Number(id) },
    include: {
      supplier: { select: { id: true, name: true, email: true } },
    },
  });
};

const updateProduct = async (id, data) => {
  return await prisma.product.update({
    where: { id: Number(id) },
    data,
  });
};

const deleteProduct = async (id) => {
  return await prisma.product.delete({
    where: { id: Number(id) },
  });
};

const updateProductStock = async (productId, quantity, unit) => {
  if (!productId)
    throw Object.assign(new Error("productId required"), { status: 400 });
  if (!quantity || !unit)
    throw Object.assign(new Error("quantity + unit required"), { status: 400 });

  // Fetch product config
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });
  if (!product) {
    throw Object.assign(new Error("Product not found"), { status: 404 });
  }

  // Convert supplier input into product base unit
  const baseQuantity = toBaseQuantity(product, quantity, unit);

  // Update stock (overwrite OR increment — depends on business logic)
  const updated = await prisma.product.update({
    where: { id: productId },
    data: {
      stock: baseQuantity, // overwrite
      // stock: { increment: baseQuantity }  // alternative: add to stock
    },
  });

  return updated;
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  updateProductStock,
  deleteProduct,
};
