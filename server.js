import express from "express";
import "./config/env.js";
import logger from "./middleware/logger.js";
import asyncHandler from "./middleware/asyncHandler.js";
import { createUser, deleteUser, partialUpdateUser, updateUser, fetchUser, loginUser, logoutUser, refreshAccessToken } from "./controller/userController.js";
import errorHandler from "./middleware/errorHandler.js";
import authMiddleware from "./middleware/authMiddleware.js";
import authorizeRole from "./middleware/authorizeRole.js";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Task from "./models/Task.js";
import cookieParser from "cookie-parser";
import bcrypt from "bcrypt";
import { registerSchema } from "./validators/authSchemas.js"
import validate from "./middleware/validate.js";
import authRateLimiter from "./middleware/rateLimiter.js";
import helmet from "helmet";
import cors from "cors";
import mongoSanitize from "@exortek/express-mongo-sanitize";
import taskRoutes from "./routes/v1/taskRoutes.js";

await connectDB();

const app = express();

const PORT = process.env.PORT;


app.use(logger);
app.use(express.json());
app.use(cookieParser());
app.use(helmet());
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));
app.use(mongoSanitize());

// Routes 

app.post("/users", asyncHandler(createUser));

app.put("/users", asyncHandler(updateUser));

app.patch("/users", asyncHandler(partialUpdateUser));

app.delete("/users", asyncHandler(deleteUser));

app.get("/users", asyncHandler(fetchUser));

// Registration Endpoint:

app.post("/auth/register", authRateLimiter, validate(registerSchema), async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // check whether user already exists:
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        // Hash Password:

        const hashedPassword = await bcrypt.hash(password, 12);

        // create user:
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
})

app.post("/login", authRateLimiter, asyncHandler(loginUser));

app.post("/auth/logout", authRateLimiter, asyncHandler(logoutUser));

app.post("/auth/refresh", authRateLimiter, asyncHandler(refreshAccessToken));

app.get("/profile", authMiddleware, (req, res) => {

    res.status(200).json({
        success: true,
        message: "Profile fetched Successfully.",
        user: req.user
    });

});

app.get("/admin", authMiddleware, authorizeRole("admin"), (req, res) => {

    res.status(200).json({
        success: true,
        message: "Welcome to the Admin Dashboard!"
    });

});

app.get("/dashboard", authMiddleware, authorizeRole("admin", "user"), (req, res) => {

    res.status(200).json({
        success: true,
        message: "Welcome to User Dashboard"
    });

});

// Task Routes

app.use("/api/v1/tasks", taskRoutes);



//Error Handler
app.use(errorHandler);



app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});