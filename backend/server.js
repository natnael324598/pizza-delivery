import express from "express";
import cors from "cors";
import cron from "node-cron";
import "dotenv/config";
import { connectDB } from "./config/database.js";
import routes from "./routes/routes.js";
import { checkLowStock } from "./jobs/inventoryAlert.js";
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.resolve();
if (process.env.NODE_ENV !== "production") {
  app.use(cors());
}
app.use(express.json());

// connectDB();

app.use("/", routes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("/*splat", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
});
}

connectDB().then(() => {
  app.listen(PORT, () => {
  console.log(`server running on port ${PORT}`);
});
  cron.schedule("*/15 * * * *", () => {
    console.log("[cron] Running inventory low-stock check...");
    checkLowStock();
  });
});
