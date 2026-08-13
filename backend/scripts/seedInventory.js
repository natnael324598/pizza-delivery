import mongoose from "mongoose";
import "dotenv/config";
import InventoryItem from "../model/inventory.js";
import {
  BASE_OPTIONS,
  SAUCE_OPTIONS,
  CHEESE_OPTIONS,
  VEGETABLE_OPTIONS,
} from "../model/order.js";

const STARTING_STOCK = 50;

async function seedInventory() {
  await mongoose.connect(process.env.MONGO_URI);

  const groups = [
    { category: "base", items: BASE_OPTIONS },
    { category: "sauce", items: SAUCE_OPTIONS },
    { category: "cheese", items: CHEESE_OPTIONS },
    { category: "vegetable", items: VEGETABLE_OPTIONS },
  ];

  for (const group of groups) {
    for (const name of group.items) {
      await InventoryItem.updateOne(
        { category: group.category, name },
        { $setOnInsert: { quantity: STARTING_STOCK } },
        { upsert: true }
      );
    }
  }

  console.log("Inventory seeded.");
  process.exit(0);
}

seedInventory();