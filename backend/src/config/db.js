import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDb = async () => {
  const connectOptions = {
    serverSelectionTimeoutMS: 5000
  };

  try {
    await mongoose.connect(env.mongodbUri, connectOptions);
    console.log(`Connected to MongoDB (${env.mongodbUri})`);
    return;
  } catch (primaryError) {
    const localUri = "mongodb://127.0.0.1:27017/cavius_assignment";
    if (env.mongodbUri === localUri) {
      throw primaryError;
    }

    console.warn(`Primary MongoDB connection failed: ${primaryError.message}`);
    console.warn(`Falling back to local MongoDB (${localUri})`);
    await mongoose.connect(localUri, connectOptions);
    console.log(`Connected to MongoDB (${localUri})`);
  }
};
