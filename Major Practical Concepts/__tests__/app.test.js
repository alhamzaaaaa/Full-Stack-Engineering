import request from "supertest";
import app from "../app.js";
import express from "express";
import AppError from "../utils/appError.js";
import errorHandler from "../middleware/errorHandler.js";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import authorizeRole from "../middleware/authorizeRole.js";
import authMiddleware from "../middleware/authMiddleware.js";

describe("Express API Integration Tests", () => {

    test("GET /profile should reject unauthenticated requests", async () => {

        const response = await request(app)
            .get("/profile");

        expect(response.status).toBe(401);

    });

    test("GET /api/v1/tasks should reject unauthenticated requests", async () => {
        const response = await request(app)
            .get("/api/v1/tasks");

        expect(response.status).toBe(401);
    });

    test("GET /api/v1/tasks should reject an invalid access token", async () => {
        const response = await request(app)
            .get("/api/v1/tasks")
            .set("Authorization", "Bearer invalid-token");

        expect(response.status).toBe(401);
    });


    // test("should handle unexpected errors with HTTP 500", async () => {

    //     const testApp = express();

    //     testApp.get("/test-error", (req, res, next) => {
    //         next(new Error("Simulated server failure"));
    //     });

    //     testApp.use(errorHandler);

    //     const response = await request(testApp)
    //         .get("/test-error");

    //     expect(response.status).toBe(500);

    //     expect(response.body).toEqual({
    //         success: false,
    //         message: "Internal Server Error"
    //     });
    // });


    test("should handle operational errors with their assigned status code", async () => {

        const testApp = express();

        testApp.get("/test-operational-error", (req, res, next) => {
            next(new AppError("Task not found", 404));
        });

        testApp.use(errorHandler);

        const response = await request(testApp)
            .get("/test-operational-error");

        expect(response.status).toBe(404);

        expect(response.body).toEqual({
            success: false,
            message: "Task not found"
        });
    });

    test("should handle Mongoose validation errors with HTTP 400", async () => {

        const testApp = express();

        testApp.get("/test-validation-error", (req, res, next) => {
            const error = new mongoose.Error.ValidationError();

            error.errors.email = new mongoose.Error.ValidatorError({
                message: "Please provide a valid email",
                path: "email",
                value: "invalid-email"
            });

            next(error);
        });

        testApp.use(errorHandler);

        const response = await request(testApp)
            .get("/test-validation-error");

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            success: false,
            message: "Validation failed",
            errors: ["Please provide a valid email"]
        });
    });

    test("should allow requests with a valid access token", async () => {

        const testApp = express();

        const userPayload = {
            userId: "674abc123456789012345678",
            role: "user"
        };

        const token = jwt.sign(
            userPayload,
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: "15m" }
        );

        testApp.get("/protected", authMiddleware, (req, res) => {
            res.status(200).json({
                success: true,
                user: req.user
            });
        });

        const response = await request(testApp)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body.success).toBe(true);

        expect(response.body.user.userId).toBe(userPayload.userId);
    });

    test("should reject expired access tokens", async () => {

        const testApp = express();

        const token = jwt.sign(
            { userId: "674abc123456789012345678" },
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: "-1s" }
        );

        testApp.get("/protected", authMiddleware, (req, res) => {
            res.status(200).json({
                success: true
            });
        });

        const response = await request(testApp)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(401);

        expect(response.body.message).toBe("Invalid or expired token.");
    });

    test("should reject malformed authorization headers", async () => {

        const testApp = express();

        testApp.get("/protected", authMiddleware, (req, res) => {
            res.status(200).json({
                success: true
            });
        });

        const response = await request(testApp)
            .get("/protected")
            .set("Authorization", "Basic abc123");

        expect(response.status).toBe(401);

        expect(response.body.message).toBe("Invalid authorization format.");
    });

    test("should reject users without the required role", async () => {

        const testApp = express();

        const userPayload = {
            userId: "674abc123456789012345678",
            role: "user"
        };

        const token = jwt.sign(
            userPayload,
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: "15m" }
        );

        testApp.get(
            "/admin",
            authMiddleware,
            authorizeRole("admin"),
            (req, res) => {
                res.status(200).json({
                    success: true,
                    message: "Welcome Admin"
                });
            }
        );

        const response = await request(testApp)
            .get("/admin")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(403);

        expect(response.body.message).toBe(
            "Access Forbidden. Insufficient Permissions."
        );
    });

    test("should allow users with the required role", async () => {

        const testApp = express();

        const adminPayload = {
            userId: "674abc123456789012345678",
            role: "admin"
        };

        const token = jwt.sign(
            adminPayload,
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: "15m" }
        );

        testApp.get(
            "/admin",
            authMiddleware,
            authorizeRole("admin"),
            (req, res) => {
                res.status(200).json({
                    success: true,
                    message: "Welcome Admin"
                });
            }
        );

        const response = await request(testApp)
            .get("/admin")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            success: true,
            message: "Welcome Admin"
        });
    });
    test("should allow multiple authorized roles", async () => {

        const testApp = express();

        const userPayload = {
            userId: "674abc123456789012345678",
            role: "user"
        };

        const token = jwt.sign(
            userPayload,
            process.env.JWT_ACCESS_SECRET,
            { expiresIn: "15m" }
        );

        testApp.get(
            "/dashboard",
            authMiddleware,
            authorizeRole("admin", "user"),
            (req, res) => {
                res.status(200).json({
                    success: true,
                    message: "Welcome to Dashboard"
                });
            }
        );

        const response = await request(testApp)
            .get("/dashboard")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body.success).toBe(true);
    });
});