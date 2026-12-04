import "dotenv/config";
import mongoose from "mongoose";
import { beforeAll, afterAll, describe, test, expect } from "@jest/globals";
import connectDB from "../config/db.js";

beforeAll(async () => {
    await connectDB(process.env.MONGODB_TEST_URI);
});

afterAll(async () => {
    await mongoose.disconnect();
});

describe("MongoDB Integration Test", () => {
    test("should establish a database connection", () => {
        expect(mongoose.connection.readyState).toBe(1);
    });
});