const productService = require("./product.service");

// ---------------------- CREATE PRODUCT ----------------------
const createProductController = async (req, res) => {
  try {
    const validatedData = req.body;
    const id = req.user.id;
    console.log(`Creating product for supplier ID: ${id}`);
    const product = await productService.createProduct(validatedData);
    res.status(201).json({ message: "Product created", product });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create product" });
  }
};

// ---------------------- GET ALL PRODUCTS ----------------------
const getAllProductsController = async (req, res) => {
  try {
    console.log("Fetching all products");
    const products = await productService.getAllProducts();
    console.log("Fetching all products from the database");
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
};

// ---------------------- GET PRODUCT BY ID ----------------------
const getProductByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(parseInt(id));
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch product" });
  }
};

// ---------------------- UPDATE PRODUCT ----------------------
const updateProductController = async (req, res) => {
  try {
    const { id } = req.query;
    // console.log(`Updating product with ID: ${id}`);
    const validatedData = req.body; // assume validated via middleware
    const updatedProduct = await productService.updateProduct(
      parseInt(id),
      validatedData
    );
    if (!updatedProduct) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ message: "Product updated", product: updatedProduct });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update product" });
  }
};

// ---------------------- DELETE PRODUCT ----------------------
const deleteProductController = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await productService.deleteProduct(parseInt(id));
    if (!deletedProduct) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ message: "Product deleted", product: deletedProduct });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete product" });
  }
};

// ---------------------- UPDATE STOCK ----------------------
const updateStockController = async (req, res, next) => {
  try {
    const { id } = req.query;
    const productId = parseInt(id, 10);
    console.log(
      `Received request to update stock for product ID: ${productId}`
    );
    const { quantity, unit } = req.body;

    console.log(
      `Updating stock for product ID: ${id}, qty: ${quantity} ${unit}`
    );

    const updatedProduct = await productService.updateProductStock(
      productId,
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

module.exports = {
  createProductController,
  getAllProductsController,
  getProductByIdController,
  updateProductController,
  deleteProductController,
  updateStockController,
};
