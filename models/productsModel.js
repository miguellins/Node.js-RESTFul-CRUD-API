import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "A product must have a price!"],
    },
    quantity: {
      type: Number,
      required: [true, "Must have a quantity!"],
      default: 1,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Total of Order
productSchema.virtual("total").get(function () {
  return this.price * this.quantity;
});

// Hide Sensitive Fields and createdAt and UpdatedAt formmat
productSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id;

    // Format (MM/DD/YYYY, HH:MM AM/PM)
    const formatUSDateTime = (date) =>
      new Date(date).toLocaleString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "UTC",
      });

    if (ret.createdAt) ret.createdAt = formatUSDateTime(ret.createdAt);
    if (ret.updatedAt) ret.updatedAt = formatUSDateTime(ret.updatedAt);

    // Hide these fields
    delete ret._id;

    return ret;
  },
});

const Product = mongoose.model("Product", productSchema);

export default Product;
