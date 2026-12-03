
const { body, validationResult } = require("express-validator");

const validateProduct = [
  body("name")
    .isString()
    .withMessage("Product name must be text")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Product name is required")
    .isLength({ max: 150 })
    .withMessage("Product name cannot exceed 150 characters"),

  body("price")
    .notEmpty()
    .withMessage("Price is required")
    .bail()
    .isFloat({ min: 0 })
    .withMessage("Price must be a non-negative number")
    .toFloat(),

  body("quantity")
    .if((value, { req }) =>
      req.method === "POST" || value !== undefined
    )
    .notEmpty()
    .withMessage("Quantity is required")
    .bail()
    .isInt({ min: 0, max: Number.MAX_SAFE_INTEGER })
    .withMessage("Quantity must be a non-negative whole number")
    .toInt(),

  body("lowStockThreshold")
    .optional()
    .isInt({ min: 0, max: Number.MAX_SAFE_INTEGER })
    .withMessage("Low stock threshold must be a non-negative whole number")
    .toInt(),

  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    next();
  },
];

module.exports = validateProduct;
