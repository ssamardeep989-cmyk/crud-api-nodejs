
const Product = require("../models/Product");

const handleError = (res, error) => {
  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

const getAllProducts = async (req, res) => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 5)
    );

    const search = String(req.query.search || "").trim();

    const safeSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const skip = (page - 1) * limit;

    const filter = {
      name: {
        $regex: safeSearch,
        $options: "i",
      },
    };

    const totalProducts = await Product.countDocuments(
      filter
    );

    const products = await Product.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalProducts / limit),
      totalProducts,
      count: products.length,
      data: products,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const createProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      quantity,
      lowStockThreshold = 5,
    } = req.body;

    if (
      quantity == null ||
      quantity === "" ||
      typeof quantity === "boolean" ||
      !["number", "string"].includes(typeof quantity) ||
      String(quantity).trim() === "" ||
      !Number.isSafeInteger(Number(quantity)) ||
      Number(quantity) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a non-negative whole number",
      });
    }

    const stockQuantity = Number(quantity);

    const product = await Product.create({
      name,
      price,
      quantity: stockQuantity,
      lowStockThreshold,
      inStock: stockQuantity > 0,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const updateProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      quantity,
      lowStockThreshold,
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      updates.name = name;
    }

    if (price !== undefined) {
      updates.price = price;
    }

    if (lowStockThreshold !== undefined) {
      updates.lowStockThreshold = lowStockThreshold;
    }

    if (quantity !== undefined) {
      if (
        quantity == null ||
        quantity === "" ||
        typeof quantity === "boolean" ||
        !["number", "string"].includes(typeof quantity) ||
        String(quantity).trim() === "" ||
        !Number.isSafeInteger(Number(quantity)) ||
        Number(quantity) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Quantity must be a non-negative whole number",
        });
      }

      updates.quantity = Number(quantity);
      updates.inStock = updates.quantity > 0;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    handleError(res, error);
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(
      req.params.id
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
