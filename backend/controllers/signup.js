import User from "../model/user.js";
import jwt from "jsonwebtoken"
import crypto from "crypto";
import { transporter } from "../config/mailer.js";

export async function signup(req, res) {
  const { name, email, password } = req.body;
  const verificationToken = crypto.randomBytes(32).toString("hex");
  try {
    const newUser = new User({
      name,
      email,
      password, // ⚠️ plaintext for now — hash this before production, see note below
      isVerified: false,
      verificationToken,
    });
    await newUser.save();

    console.log(name);
    console.log(email);
    console.log(password);

    await transporter.sendMail({
      from: `"My App" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Welcome! Verify your email to get started 🍕",
      html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #FFF8EF; padding: 20px; text-align: center; border-radius: 12px; margin-bottom: 20px;">
        <h1 style="color: #3A2317; margin: 0; font-size: 28px;">🍕 Welcome to the Kitchen!</h1>
      </div>
      
      <div style="padding: 20px;">
        <p style="color: #3A2317; font-size: 16px;">Hi ${name},</p>
        
        <p style="color: #8a7361; font-size: 14px; line-height: 1.6;">
          Thanks for signing up! You're just one click away from creating delicious pizzas. 
          Click the button below to verify your email and get started.
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="http://localhost:5173/verify?token=${verificationToken}" 
             style="background-color: #C1440E; color: white; padding: 14px 32px; 
                    text-decoration: none; border-radius: 8px; font-weight: bold; 
                    display: inline-block; font-size: 16px;">
            Verify Email & Log In
          </a>
        </div>
        
        <p style="color: #8a7361; font-size: 12px;">
          Or copy this link: <br/>
          <code style="background: #FDF9F2; padding: 8px; border-radius: 4px; word-break: break-all;">
            http://localhost:5173/verify?token=${verificationToken}
          </code>
        </p>
        
        <p style="color: #8a7361; font-size: 12px; margin-top: 20px; border-top: 1px solid #EFE6D8; padding-top: 20px;">
          This link expires in 24 hours. <br/>
          If you didn't sign up, you can ignore this email.
        </p>
      </div>
    </div>
  `,
    });

    res.json({
      message: "User registered successfully. Verification email sent.",
      user: { name, email },
    });
  } catch (error) {
    console.error("Email send failed:", error);
    res
      .status(500)
      .json({ message: "User registered but failed to send email." });
  }
}

export async function verify(req, res) {
  const { token } = req.query;

  try {
    const user = await User.findOne({ verificationToken: token });

    if (!user) {
      return res
        .status(400)
        .json({ message: "Invalid or expired verification link." });
    }

    user.isVerified = true;
    user.verificationToken = undefined; // no longer needed
    await user.save();
    const jwtToken = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      message: "Email verified successfully!",
      token: jwtToken,
      user: {
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Verification failed:", error);
    res.status(500).json({ message: "Verification failed." });
  }
}
