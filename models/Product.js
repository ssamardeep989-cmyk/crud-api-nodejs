
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },

    quantity: {
      type: Number,
      min: [0, "Quantity cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number",
      },
    },

    lowStockThreshold: {
      type: Number,
      default: 5,
      min: [0, "Threshold cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Threshold must be a whole number",
      },
    },

    inStock: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual("stockStatus").get(function () {
  if (this.quantity == null) {
    return "unknown";
  }

  if (this.quantity === 0) {
    return "out_of_stock";
  }

  if (this.quantity <= this.lowStockThreshold) {
    return "low_stock";
  }

  return "in_stock";
});

productSchema.virtual("inventoryValue").get(function () {
  if (this.quantity == null) {
    return null;
  }

  return this.price * this.quantity;
});

module.exports = mongoose.model("Product", productSchema);
