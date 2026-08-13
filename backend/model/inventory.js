import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema({
  category: { type: String, enum: ["base", "sauce", "cheese", "vegetable"], required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  lowStockThreshold: { type: Number, default: 20 },
  lastAlertedAt: { type: Date, default: null }, // prevents repeat-spamming the same alert
});

inventorySchema.index({ category: 1, name: 1 }, { unique: true });

const InventoryItem = mongoose.model("InventoryItem", inventorySchema);
export default InventoryItem;