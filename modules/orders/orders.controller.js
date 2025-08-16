const orderService = require("./orders.service");

const placeOrder = async (req, res, next) => {
  try {
    const buyerId = req.user.id;
    console.log("Placing order for buyer ID:", buyerId);
    const { items } = req.body;
    const order = await orderService.createOrder(buyerId, items);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

const getBuyerOrders = async (req, res, next) => {
  try {
    const buyerId = req.user.id;
    const orders = await orderService.getOrdersForUser(buyerId);
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

const getSupplierOrders = async (req, res, next) => {
  try {
    const supplierId = req.user.id;
    const orders = await orderService.getOrdersForSupplier(supplierId);
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getAllOrders();
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await orderService.getOrderById(id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    next(err);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.query;
    const orderId = parseInt(id, 10);
    const { status } = req.body;
    const userId = req.user.id;
    const updatedOrder = await orderService.updateOrderStatusByAdmin(
      orderId,
      status,
      userId
    );
    res.json(updatedOrder);
  } catch (err) {
    next(err);
  }
};

const updateStock = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { quantity, unit } = req.body;

    console.log(
      `Updating stock for product ID: ${id}, qty: ${quantity} ${unit}`
    );

    const updatedProduct = await productService.updateProductStock(
      id,
      quantity,
      unit
    );
    res.json({
      message: "Stock updated successfully",
      product: updatedProduct,
    });
  } catch (err) {
    next(err);
  }
};

const deleteOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    await orderService.deleteOrder(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  placeOrder,
  getBuyerOrders,
  getSupplierOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  updateStock,
};
