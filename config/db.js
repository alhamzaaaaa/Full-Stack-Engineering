import mongoose from "mongoose";

const connectDB = async (uri = process.env.MONGODB_URI) => {
    try {
        await mongoose.connect(uri);
        console.log("MongoDB connected");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
};

export default connectDB;