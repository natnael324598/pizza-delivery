import InventoryItem from "../model/inventory.js";
import { transporter } from "../config/mailer.js";

const ALERT_COOLDOWN_HOURS = 24; // don't re-alert on the same low item within this window

export async function checkLowStock() {
  try {
    const lowItems = await InventoryItem.find({
      $expr: { $lt: ["$quantity", "$lowStockThreshold"] },
    });

    if (lowItems.length === 0) {
      console.log("[inventory-alert] All stock levels healthy.");
      return;
    }

    const now = Date.now();
    const cooldownMs = ALERT_COOLDOWN_HOURS * 60 * 60 * 1000;

    // Only alert on items that haven't been alerted recently
    const itemsToAlert = lowItems.filter((item) => {
      if (!item.lastAlertedAt) return true;
      return now - item.lastAlertedAt.getTime() > cooldownMs;
    });

    if (itemsToAlert.length === 0) {
      console.log("[inventory-alert] Low stock items exist but already alerted recently.");
      return;
    }

    const rows = itemsToAlert
      .map(
        (item) =>
          `<tr>
            <td style="padding:6px 12px;border:1px solid #ddd;">${item.category}</td>
            <td style="padding:6px 12px;border:1px solid #ddd;">${item.name}</td>
            <td style="padding:6px 12px;border:1px solid #ddd;">${item.quantity}</td>
            <td style="padding:6px 12px;border:1px solid #ddd;">${item.lowStockThreshold}</td>
          </tr>`
      )
      .join("");

    await transporter.sendMail({
      from: `"Pizza Delivery Alerts" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_ALERT_EMAIL,
      subject: `⚠️ Low stock alert: ${itemsToAlert.length} item(s) below threshold`,
      html: `
        <h2>Low Stock Alert</h2>
        <p>The following items have fallen below their configured threshold:</p>
        <table style="border-collapse:collapse;">
          <tr>
            <th style="padding:6px 12px;border:1px solid #ddd;">Category</th>
            <th style="padding:6px 12px;border:1px solid #ddd;">Item</th>
            <th style="padding:6px 12px;border:1px solid #ddd;">Current Stock</th>
            <th style="padding:6px 12px;border:1px solid #ddd;">Threshold</th>
          </tr>
          ${rows}
        </table>
        <p>Log into the admin dashboard to restock.</p>
      `,
    });

    // Mark these items as alerted, so we don't repeat this for a while
    await InventoryItem.updateMany(
      { _id: { $in: itemsToAlert.map((i) => i._id) } },
      { $set: { lastAlertedAt: new Date() } }
    );

    console.log(`[inventory-alert] Sent alert for ${itemsToAlert.length} item(s).`);
  } catch (error) {
    console.error("[inventory-alert] Failed to check/send low stock alert:", error);
  }
}