import mongoose from "mongoose";

export const connectToDb = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Database connected successfully");
  } catch (error) {
  console.error("MongoDB connection failed:", error.message);
  return Promise.reject(error);
  }
};
