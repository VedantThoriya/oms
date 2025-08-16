const inventoryService = require("./inventory.service");

async function updateStock(req, res, next) {
  try {
    const { productId, quantity, unit } = req.body;
    const result = await inventoryService.updateStock(productId, quantity, unit);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { updateStock };
