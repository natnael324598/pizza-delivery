import mongoose from "mongoose";
import "dotenv/config";
import User from "../model/user.js";

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email: "admin@pizzadelivery.com" });
  if (existing) {
    console.log("Admin already exists.");
    process.exit(0);
  }

  const admin = new User({
    name: "Admin",
    email: "admin@pizzadelivery.com",
    password: "ChangeThisPassword123", // ⚠️ plaintext for now, same gap as everywhere else
    isVerified: true, // skip email verification for admin
    role: "admin",
  });

  await admin.save();
  console.log("Admin created:", admin.email);
  process.exit(0);
}

createAdmin();