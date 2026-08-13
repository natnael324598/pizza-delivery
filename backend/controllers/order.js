import {
  Order,
  BASE_OPTIONS,
  SAUCE_OPTIONS,
  CHEESE_OPTIONS,
  VEGETABLE_OPTIONS,
  PRICE_PER_PIZZA,
} from "../model/order.js";
import crypto from "crypto";
import { razorpay } from "../config/razorpay.js";
import InventoryItem from "../model/inventory.js";

export function getPizzaOptions(req, res) {
  res.json({
    base: BASE_OPTIONS,
    sauce: SAUCE_OPTIONS,
    cheese: CHEESE_OPTIONS,
    vegetables: VEGETABLE_OPTIONS,
  });
}

export async function placeOrder(req, res) {
  const { pizzas, deliveryAddress, phone } = req.body;

  if (!deliveryAddress || !deliveryAddress.trim()) {
    return res.status(400).json({ message: "Delivery address is required." });
  }
  if (!phone || !phone.trim()) {
    return res.status(400).json({ message: "Phone number is required." });
  }

  try {
    const tally = tallyIngredients(pizzas);

    // Check stock BEFORE saving anything
    for (const [key, needed] of tally.entries()) {
      const [category, name] = key.split("|");
      const item = await InventoryItem.findOne({ category, name });

      if (!item || item.quantity < needed) {
        return res.status(400).json({
          message: `Not enough ${name} in stock. Available: ${item?.quantity ?? 0}, needed: ${needed}.`,
        });
      }
    }

    // Stock confirmed available — decrement it now

    const totalAmount = pizzas.length * PRICE_PER_PIZZA * 100;

    const order = new Order({
      user: req.user.userId,
      pizzas,
      deliveryAddress: deliveryAddress.trim(),
      phone: phone.trim(),
      totalAmount,
    });


    await order.save();

    const razorpayOrder = await razorpay.orders.create({
      amount: totalAmount,
      currency: "INR",
      receipt: order._id.toString(),
    });

    res.json({
      message: "Order created. Proceed to payment.",
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: totalAmount,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID, // frontend needs this to open checkout
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res
        .status(400)
        .json({ message: "Invalid order.", details: error.message });
    }
    console.error("Order failed:", error);
    res.status(500).json({ message: "Failed to place order." });
  }
}

export async function verifyPayment(req, res) {
  const {
    orderId,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body;

  try {
    // Recreate the expected signature using our secret key
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Payment verification failed." });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }
    if (order.status === "confirmed") {
      return res.json({ message: "Payment already verified.", order });
    }

    // Re-check stock right before decrementing — it may have changed
    // since placeOrder ran (another order could have used it up).
    // Atomic check-and-decrement per ingredient — no race condition window.
    const tally = tallyIngredients(order.pizzas);
    const decremented = []; // track what succeeded, in case we need to roll back

    let outOfStockItem = null;

    for (const [key, needed] of tally.entries()) {
      const [category, name] = key.split("|");

      const updated = await InventoryItem.findOneAndUpdate(
        { category, name, quantity: { $gte: needed } }, // only matches if enough stock
        { $inc: { quantity: -needed } },
        { new: true },
      );

      if (!updated) {
        outOfStockItem = name;
        break; // stop trying further ingredients
      }

      decremented.push({ category, name, needed }); // remember for rollback
    }

    if (outOfStockItem) {
      // Roll back anything we already decremented for this order
      for (const { category, name, needed } of decremented) {
        await InventoryItem.updateOne(
          { category, name },
          { $inc: { quantity: needed } },
        );
      }

      // Issue an automatic refund since payment was already captured
      let refundIssued = false;
      try {
        await razorpay.payments.refund(razorpay_payment_id, {
          amount: order.totalAmount, // full refund, in paise
          speed: "normal",
        });
        refundIssued = true;
      } catch (refundError) {
        console.error("Automatic refund failed:", refundError);
        // Don't throw — the order still needs to be cancelled either way,
        // but we flag this so a human can follow up manually.
      }

      order.status = "cancelled";
      order.razorpayPaymentId = razorpay_payment_id;
      order.refundIssued = refundIssued;
      await order.save();

      return res.status(409).json({
        message: refundIssued
          ? `Payment succeeded but ${outOfStockItem} is no longer in stock. Order cancelled and your payment has been automatically refunded.`
          : `Payment succeeded but ${outOfStockItem} is no longer in stock. Order cancelled — refund is being processed, please contact support if you don't see it within a few days.`,
      });
    }

    order.status = "confirmed";
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();

    res.json({ message: "Payment verified. Order confirmed!", order });
  } catch (error) {
    console.error("Payment verification failed:", error);
    res.status(500).json({ message: "Payment verification failed." });
  }
}

export async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ user: req.user.userId }).sort({
      createdAt: -1,
    });
    res.json({ orders });
  } catch (error) {
    console.error("Fetching orders failed:", error);
    res.status(500).json({ message: "Failed to fetch orders." });
  }
}
function tallyIngredients(pizzas) {
  const tally = new Map(); // key: "category|name" → count

  for (const pizza of pizzas) {
    const bump = (category, name) => {
      const key = `${category}|${name}`;
      tally.set(key, (tally.get(key) || 0) + 1);
    };
    bump("base", pizza.base);
    bump("sauce", pizza.sauce);
    bump("cheese", pizza.cheese);
    for (const veg of pizza.vegetables) {
      bump("vegetable", veg);
    }
  }

  return tally;
}
export async function getAllOrders(req, res) {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    console.error("Fetching all orders failed:", error);
    res.status(500).json({ message: "Failed to fetch orders." });
  }
}

export async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  const VALID_STATUSES = [
    "pending",
    "confirmed",
    "preparing",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ];

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      message: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}.`,
    });
  }

  try {
    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });

    if (!order) {
      return res.status(404).json({ message: "Order not found." });
    }

    res.json({ message: "Order status updated.", order });
  } catch (error) {
    console.error("Updating order status failed:", error);
    res.status(500).json({ message: "Failed to update order status." });
  }
}
