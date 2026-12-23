import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";
import Session from "../models/session.model.js";
import crypto from "crypto"
export const login = async (req, res) => {
  try {
    const validateLoginData = loginSchema.safeParse(req.body);

    if (!validateLoginData.success) {
      return res.status(400).json({
        message: "Invalid request body",
        errors: validateLoginData.error.issues,
      });
    }

    const { email, password } = validateLoginData.data;

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password); // rule (plain , hashpassword)
    // you dont need compare internally does compare and returns true if correct false if wrong

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Creating a session on login 
    const session = await Session.create({
      userId : user._id,
      refreshTokenHash : "Temporary",
      device : req.headers["user-agent"] || "Unknown",
      expiresAt :  new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7d
    })



    const accessToken = jwt.sign(
      {
        userId: user._id,
      },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: "15m",
      },
    );

    const refreshToken = jwt.sign(
      {
        userId: user._id,
        sessionId : session._id
      },
      process.env.REFRESH_TOKEN_SECRET,
      {
        expiresIn: "7d",
      },
    );

    // Generate a refresh Token Hash 

    // syntax 1.create a sha hashing object , 2.pass your actual token , 3.after finishing the process comvert it into fix lenght hash.

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

    

    // update the token inside session

    session.refreshTokenHash =  refreshTokenHash;

    // save it
    await session.save();

    return res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken,
      refreshToken,
    });
  } catch (err) {
    // errors can be thrown by ur making a network call to remote db to check user , bcrypt can fail
    // safeParse usually doesnt throw error but run time problems can occur and jwt missing secret or invalid options or payload
    console.error("Login error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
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

    const { email, password, name } = validateIncomingRequest.data;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const normalisedEmail = email.toLowerCase();
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: normalisedEmail,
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
