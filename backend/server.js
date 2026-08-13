import express from "express";
import cors from "cors";
import cron from "node-cron";
import "dotenv/config";
import { connectDB } from "./config/database.js";
import routes from "./routes/routes.js";
import { checkLowStock } from "./jobs/inventoryAlert.js";

const app = express();
app.use(cors());
app.use(express.json());

// connectDB();

app.use("/", routes);

connectDB().then(() => {
  app.listen(3000, () => {
    console.log("server running on port 3000");
  });
  cron.schedule("*/15 * * * *", () => {
    console.log("[cron] Running inventory low-stock check...");
    checkLowStock();
  });
});
