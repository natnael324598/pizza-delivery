import InventoryItem from "../model/inventory.js";

export async function getInventory(req, res) {
  try {
    const items = await InventoryItem.find().sort({ category: 1, name: 1 });
    res.json({ items });
  } catch (error) {
    console.error("Fetching inventory failed:", error);
    res.status(500).json({ message: "Failed to fetch inventory." });
  }
}

export async function updateStock(req, res) {
  const { id } = req.params;
  const { quantity } = req.body;

  if (typeof quantity !== "number" || quantity < 0) {
    return res.status(400).json({ message: "Quantity must be a non-negative number." });
  }

  try {
    const item = await InventoryItem.findByIdAndUpdate(
      id,
      { quantity },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: "Inventory item not found." });
    }

    res.json({ message: "Stock updated.", item });
  } catch (error) {
    console.error("Updating stock failed:", error);
    res.status(500).json({ message: "Failed to update stock." });
  }
}
export async function restockItem(req, res) {
  const { id } = req.params;
  const { amount } = req.body;

  if (typeof amount !== "number" || amount <= 0) {
    return res.status(400).json({ message: "Amount must be a positive number." });
  }

  try {
    const item = await InventoryItem.findByIdAndUpdate(
      id,
      { $inc: { quantity: amount } },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: "Inventory item not found." });
    }

    // If restocking brought it back above threshold, clear the alert flag
    if (item.quantity >= item.lowStockThreshold && item.lastAlertedAt) {
      item.lastAlertedAt = null;
      await item.save();
    }

    res.json({ message: `Added ${amount} to ${item.name}.`, item });
  } catch (error) {
    console.error("Restocking failed:", error);
    res.status(500).json({ message: "Failed to restock item." });
  }
}
export async function updateThreshold(req, res) {
  const { id } = req.params;
  const { lowStockThreshold } = req.body;

  if (typeof lowStockThreshold !== "number" || lowStockThreshold < 0) {
    return res.status(400).json({ message: "Threshold must be a non-negative number." });
  }

  try {
    const item = await InventoryItem.findByIdAndUpdate(
      id,
      { lowStockThreshold },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: "Inventory item not found." });
    }

    res.json({ message: "Threshold updated.", item });
  } catch (error) {
    console.error("Updating threshold failed:", error);
    res.status(500).json({ message: "Failed to update threshold." });
  }
}