import mongoose from "mongoose";

const BASE_OPTIONS = [
  "Thin Crust",
  "Thick Crust",
  "Stuffed Crust",
  "Whole Wheat",
  "Gluten Free",
];
const SAUCE_OPTIONS = ["Tomato", "BBQ", "Pesto", "Alfredo", "Spicy Arrabbiata"];
const CHEESE_OPTIONS = [
  "Mozzarella",
  "Cheddar",
  "Parmesan",
  "Vegan Cheese",
  "Extra Mozzarella",
];
const VEGETABLE_OPTIONS = [
  "Mushroom",
  "Onion",
  "Bell Pepper",
  "Olives",
  "Sweetcorn",
  "Jalapeños",
];
const PRICE_PER_PIZZA = 299;

const pizzaSchema = new mongoose.Schema({
  base: { type: String, enum: BASE_OPTIONS, required: true },
  sauce: { type: String, enum: SAUCE_OPTIONS, required: true },
  cheese: { type: String, enum: CHEESE_OPTIONS, required: true },
  vegetables: [{ type: String, enum: VEGETABLE_OPTIONS }],
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  pizzas: {
    type: [pizzaSchema],
    validate: {
      validator: (arr) => arr.length > 0,
      message: "Order must contain at least one pizza.",
    },
  },
  deliveryAddress: { type: String, required: true },
  phone: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: [
      "pending",
      "confirmed",
      "preparing",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ],
    default: "pending",
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  refundIssued: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

export const Order = mongoose.model("Order", orderSchema);
export {
  BASE_OPTIONS,
  SAUCE_OPTIONS,
  CHEESE_OPTIONS,
  VEGETABLE_OPTIONS,
  PRICE_PER_PIZZA,
};
