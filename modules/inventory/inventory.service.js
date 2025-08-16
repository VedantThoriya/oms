const prisma = require("../../db/prisma");
const { convertUnit } = require("../../utils/unitConverter");

async function updateStock(productId, quantity, unit) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw new Error("Product not found");

  // convert quantity to product's unit
  const convertedQty = convertUnit(quantity, unit, product.uom);

  const newStock = product.stock + convertedQty;
  await prisma.product.update({
    where: { id: productId },
    data: { stock: newStock },
  });

  return { productId, updatedStock: newStock, uom: product.uom };
}

module.exports = { updateStock };
