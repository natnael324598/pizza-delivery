import crypto from "crypto";
import User from "../model/user.js";
import { transporter } from "../config/mailer.js";

export async function forgotPassword(req, res) {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    // Always respond the same way, whether or not the email exists —
    // this stops attackers from figuring out which emails are registered
    if (!user) {
      return res.json({ message: "If that email exists, a reset link has been sent." });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes from now
    await user.save();

    await transporter.sendMail({
      from: `"My App" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Reset your password",
      html: `
        <h2>Password Reset Request</h2>
        <p>Click below to reset your password. This link expires in 15 minutes.</p>
        <a href="http://localhost:3000/reset-password?token=${resetToken}">Reset Password</a>
        <p>If you didn't request this, you can ignore this email.</p>
      `,
    });

    res.json({ message: "If that email exists, a reset link has been sent." });
  } catch (error) {
    console.error("Forgot password failed:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
}

export async function resetPassword(req, res) {
  const { token, newPassword } = req.body;

  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }, // token must not be expired
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset link." });
    }

    user.password = newPassword; // ⚠️ still plaintext — hash before production
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successfully. You can now log in." });
  } catch (error) {
    console.error("Reset password failed:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
}