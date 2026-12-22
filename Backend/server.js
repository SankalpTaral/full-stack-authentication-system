import "dotenv/config";
import app from "./src/app.js";
import express from "express";
import authRouter from "./src/routes/auth.router.js";
import userRouter from "./src/routes/user.router.js";
import cors from "cors";
import { connectToDb } from "./src/config/db.js";

app.use(express.json());

app.use(cors({ origin: "http://localhost:5173" }));
app.use("/auth", authRouter);
app.use("/user", userRouter);

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectToDb();
    app.listen(PORT, () => {
      console.log(`Server connected successfully on port ${PORT}`);
    });
  } catch (err) {
    console.error("Server startup failed:", err.message);
    process.exit(1);
  }
};
startServer();
