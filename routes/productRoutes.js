
const express = require("express");

const router = express.Router();

const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const protect = require("../middleware/authMiddleware");

const validateProduct = require("../middleware/validateProduct");

router.get("/", protect, getAllProducts);

router.get("/:id", protect, getProductById);

router.post("/", protect, validateProduct, createProduct);

router.put("/:id", protect, validateProduct, updateProduct);

router.delete("/:id", protect, deleteProduct);

module.exports = router;
