
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Resend } from "resend";
import { OAuth2Client } from "google-auth-library";
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Escape user-provided text before inserting it into HTML
const escapeHtml = (value = "") => {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
};

// REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields required",
      });
    }

    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    const token = generateToken(user);

    return res.status(201).json({
      message: "User registered successfully",
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    if (role !== user.role) {
      return res.status(400).json({
        message: "Incorrect role selected",
      });
    }

    const isMatch = bcrypt.compareSync(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    const token = generateToken(user);

    return res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// GET CURRENT USER
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    return res.json({ user });
  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  let user;

  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    if (
      !process.env.RESEND_API_KEY ||
      !process.env.FRONTEND_URL
    ) {
      throw new Error(
        "RESEND_API_KEY or FRONTEND_URL is missing"
      );
    }

    user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    // Generate a secure reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the hashed token
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

    await user.save();

    // Build frontend reset URL
    const frontendURL = process.env.FRONTEND_URL.replace(/\/$/, "");

    const resetURL = `${frontendURL}/reset-password/${resetToken}`;

    // Initialize Resend
    const resend = new Resend(process.env.RESEND_API_KEY);

    // Escape the user's name for HTML
    const safeName = escapeHtml(user.name);

    // Send password reset email
    const { data, error } = await resend.emails.send({
      from: "Job Seeker Portal <onboarding@resend.dev>",
      to: [user.email],
      subject: "Password Reset Request - Job Seeker Portal",

      text: `Hello ${user.name},

We received a request to reset your Job Seeker Portal password.

Click the link below to reset your password:

${resetURL}

This link will expire in 15 minutes.

If you did not request this password reset, please ignore this email.

Regards,
Job Seeker Portal Team`,

      html: `
        <div style="
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: auto;
          padding: 25px;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
        ">

          <h2 style="color: #4f46e5;">
            Password Reset Request
          </h2>

          <p>Hello ${safeName},</p>

          <p>
            We received a request to reset your
            Job Seeker Portal password.
          </p>

          <p>
            Click the button below to create a new password:
          </p>

          <a
            href="${resetURL}"
            style="
              display: inline-block;
              padding: 12px 24px;
              background-color: #4f46e5;
              color: white;
              text-decoration: none;
              border-radius: 8px;
              font-weight: bold;
            "
          >
            Reset Password
          </a>

          <p style="margin-top: 20px;">
            This link will expire in 15 minutes.
          </p>

          <p>
            If you did not request this password reset,
            please ignore this email.
          </p>

          <p>
            Regards,<br />
            Job Seeker Portal Team
          </p>

        </div>
      `,
    });

    // Handle Resend API errors
    if (error) {
      throw new Error(error.message);
    }

    console.log("Password reset email accepted by Resend:", data?.id);

    return res.status(200).json({
      message: "Password reset link sent to your email successfully!",
    });

  } catch (error) {
    console.error("Password reset email error:", error);

    // Invalidate token if email sending fails
    if (user) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;

      await user.save().catch((saveError) => {
        console.error("Token cleanup error:", saveError);
      });
    }

    return res.status(500).json({
      message: "Unable to send password reset email. Please try again.",
    });
  }
};

// RESET PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        message: "Token expired or invalid",
      });
    }

    user.password = bcrypt.hashSync(password, 10);

    // Invalidate token after successful reset
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    return res.json({
      message: "Password reset successful",
    });

  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// GOOGLE AUTHENTICATION
export const googleAuth = async (req, res) => {
  try {
    const { credential, role } = req.body;

    if (!credential) {
      return res.status(400).json({
        message: "Google credential is required",
      });
    }

    // Verify Google's ID token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (
      !payload ||
      !payload.email ||
      payload.email_verified !== true ||
      !payload.sub
    ) {
      return res.status(401).json({
        message: "Google account verification failed",
      });
    }

    const email = payload.email.toLowerCase().trim();

    // Find an existing Google account
    let user = await User.findOne({ googleId: payload.sub });

    // If not found, check whether an email/password account exists
    if (!user) {
      user = await User.findOne({ email });

      if (user) {
        // Link the verified Google account to the existing user
        if (user.googleId && user.googleId !== payload.sub) {
          return res.status(409).json({
            message: "This email is linked to another Google account",
          });
        }

        user.googleId = payload.sub;
        await user.save();
      } else {
        // Create a new Google user
        if (!["seeker", "employer"].includes(role)) {
          return res.status(400).json({
            message: "Please select a valid account role",
          });
        }

        const randomPassword = crypto.randomBytes(32).toString("hex");
        const hashedPassword = bcrypt.hashSync(randomPassword, 10);

        user = await User.create({
          name: payload.name || email.split("@")[0],
          email,
          password: hashedPassword,
          role,
          googleId: payload.sub,
        });
      }
    }

    // Generate your existing JWT
    const token = generateToken(user);

    return res.status(200).json({
      message: "Google authentication successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Google authentication error:", error);

    return res.status(401).json({
      message: "Google authentication failed",
    });
  }
};