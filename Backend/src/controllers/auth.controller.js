import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import { registerSchema } from "../validators/auth.validator.js";

export const login = (req, res) => {

  








  console.log("Inside login");

  const { email, password } = req.body;

  if (email === "test@gmail.com" && password === "password123") {
    const accessToken = jwt.sign(
      { userId: 12345, name: " Sankalp", branch: "CSE", yograd: 2025 },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "30s" },
    );

    const refreshToken = jwt.sign(
      { userId: 12345 },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "2m" },
    );

    return res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
    });
  } else {
    return res.json({
      success: false,
      message: "Invalid credentials",
    });
  }
};
export const refresh = (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      message: "Refresh token is missing",
    });
  }
  console.log(refreshToken);

  try {
    const token = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

    const newAccessToken = jwt.sign(
      { userId: 12345, name: " Sankalp", branch: "CSE", yograd: 2025 },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "1m" },
    );

    return res.status(200).json({
      success: true,
      newAccessToken,
    });
  } catch (err) {
    console.log(err.message);
    return res.status(400).json({
      success: false,
      message: "Refresh token is invalid or expired",
    });
  }
};

export const register = async (req, res) => {
  try {
    const validateIncomingRequest = registerSchema.safeParse(req.body);

    if (!validateIncomingRequest.success) {
      return res.status(400).json({
        message: "Invalid request body",
        errors: validateIncomingRequest.error.issues,
      });
    }

    const { email, password , name } = validateIncomingRequest.data;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const normalisedEmail = email.toLowerCase();
    const hashedPassword  = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email : normalisedEmail,
      password: hashedPassword,
    });
    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
