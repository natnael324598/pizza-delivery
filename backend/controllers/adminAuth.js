import jwt from "jsonwebtoken";
import User from "../model/user.js";

export async function adminLogin(req, res) {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user || user.role !== "admin") {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    if (user.password !== password) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" } // shorter than user tokens — admin sessions expire faster
    );

    res.json({
      message: "Admin login successful",
      token,
      user: { name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error("Admin login failed:", error);
    res.status(500).json({ message: "Login failed." });
  }
}