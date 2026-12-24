import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";
import Session from "../models/session.model.js";
import crypto from "crypto";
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
      userId: user._id,
      refreshTokenHash: "Temporary",
      device: req.headers["user-agent"] || "Unknown",
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7d
    });

    const accessToken = jwt.sign(
      {
        userId: user._id,
      },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: "1m",
      },
    );

    const jti = crypto.randomUUID();
    const refreshToken = jwt.sign(
      {
        userId: user._id,
        sessionId: session._id,
        jti,
      },
      process.env.REFRESH_TOKEN_SECRET,
      {
        expiresIn: "7d",
      },
    );


    // Generate a refresh Token Hash

    // syntax 1.create a sha hashing object , 2.pass your actual token , 3.after finishing the process comvert it into fix lenght hash.

    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    // update the token inside session

    session.refreshTokenHash = refreshTokenHash;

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


export const refresh = async (req, res) => {
  // STEP 1: Receive refresh token from request body
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      message: "Refresh token is missing",
    });
  }

  try {
    // STEP 2: Verify refresh token signature and expiry
    const decodedToken = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const { userId, sessionId, jti } = decodedToken;

    // STEP 3: Hash the incoming refresh token
    const incomingTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");

    // STEP 4: Generate a new access token
    const newAccessToken = jwt.sign(
      { userId },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "1m" } // Testing purpose
    );

    // STEP 5: Generate a new unique JTI
    const newJti = crypto.randomUUID();

    // STEP 6: Generate a new refresh token
    const newRefreshToken = jwt.sign(
      {
        userId,
        sessionId,
        jti: newJti,
      },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: "7d" }
    );

    // STEP 7: Hash the newly generated refresh token
    const newRefreshTokenHash = crypto
      .createHash("sha256")
      .update(newRefreshToken)
      .digest("hex");

    // STEP 8: Atomically validate and update the session
    const updatedSession = await Session.findOneAndUpdate(
      // filters mean all this condition should match !
      {
        _id: sessionId,
        userId,
        refreshTokenHash: incomingTokenHash,
        revokedAt: null,
        expiresAt: { $gt: new Date() },
        usedRefreshTokenIds: { $ne: jti },
      },
        // if condition matches then update the particular field
      {
        $set: {
          refreshTokenHash: newRefreshTokenHash,
        },
        $addToSet: {
          usedRefreshTokenIds: jti,
        },
      },
      { new: true }
    );

    // STEP 9: Check whether atomic update succeeded
    if (!updatedSession) {
      return res.status(401).json({
        success: false,
        message: "Refresh token is no longer valid.",
      });
    }

    // STEP 10: Return new tokens
    return res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });

  } catch (err) {
    console.error("Refresh error:", err.message);

    return res.status(401).json({
      success: false,
      message: "Refresh token is invalid or expired.",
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
