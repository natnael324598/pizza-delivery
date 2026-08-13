import express from "express";
import {signup} from "../controllers/signup.js"
import {verify} from "../controllers/signup.js"
import{signin} from "../controllers/signin.js"
import { forgotPassword, resetPassword } from "../controllers/password.js";
import { getPizzaOptions, placeOrder, getMyOrders, verifyPayment } from "../controllers/order.js";
import { getInventory, updateStock, restockItem, updateThreshold } from "../controllers/inventory.js";
import { adminLogin } from "../controllers/adminAuth.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { requireAuth } from "../middleware/auth.js";
import { getAllOrders, updateOrderStatus } from "../controllers/order.js";


const router = express.Router();

router.post("/admin/login", adminLogin);
router.post("/signup",signup);
router.get("/verify",verify);
router.post("/userlogin",signin)
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.get("/", requireAuth, (req, res) => {
  res.json({ message: "This is protected data", user: req.user });
});
router.get("/admin/orders", requireAdmin, getAllOrders);
router.put("/admin/orders/:id/status", requireAdmin, updateOrderStatus);
router.get("/pizza-options", getPizzaOptions);
router.post("/order", requireAuth, placeOrder);
router.get("/my-orders", requireAuth, getMyOrders);
router.post("/verify-payment", requireAuth, verifyPayment);
router.get("/admin/inventory", requireAdmin, getInventory);
router.put("/admin/inventory/:id", requireAdmin, updateStock);
router.put("/admin/inventory/:id/restock", requireAdmin, restockItem);
router.put("/admin/inventory/:id/threshold", requireAdmin, updateThreshold);

export default router;