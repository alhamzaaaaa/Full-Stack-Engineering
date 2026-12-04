import bcrypt from "bcrypt";
import User from "../models/User.js";
import crypto from "crypto";
import generateToken from "../utils/generateTokens.js";
import RefreshToken from "../models/RefreshToken.js";
import jwt from "jsonwebtoken";

const createUser = async (req, res, next) => {


    const { name, email } = req.body;

    if (!name?.trim() || !email?.trim()) {
        return res.status(400).json({
            success: false,
            message: "Both Name and email are required."
        });
    }

    res.status(201).json({
        success: true,
        message: "User Created Successfully",
        data: {
            name,
            email
        }
    });

};


const updateUser = async (req, res, next) => {

    const { name, email } = req.body;

    if (!name?.trim() || !email?.trim()) {
        return res.status(400).json({
            success: false,
            message: "Both Name and email are required."
        });
    }


    user = {
        id: user.id,
        name,
        email
    };

    res.status(200).json({
        success: true,
        message: "User Updated.",
        data: user
    })
};

const partialUpdateUser = async (req, res, next) => {

    const { name, email } = req.body;

    if (name) {

        user.name = name;

    }

    if (email) {

        user.email = email;

    }

    res.status(200).json({
        success: true,
        message: "Partially Updated User.",
        data: user
    })



}

const deleteUser = async (req, res, next) => {

    if (!user) {
        return res.status(404).json({
            success: false,
            message: " User Does not exist.",
        });
    }

    user = null;

    return res.status(200).json({
        success: true,
        message: "User deleted successfully.",
        data: user
    });

}

const fetchUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User does not exist."
            });
        }

        return res.status(200).json({
            success: true,
            message: "User fetched successfully",
            data: user
        });

    } catch (error) {
        next(error);
    }
};

const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and Password are required."
        });
    }

    // Find user in MongoDB
    const user = await User.findOne({
        email: email.trim().toLowerCase()
    });

    if (!user) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password."
        });
    }

    // Verify password using bcrypt
    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        return res.status(401).json({
            success: false,
            message: "Invalid email or password."
        });
    }

    // Generate JWT
    const { accessToken, refreshToken } = generateToken(user);

    const tokenHash = crypto
        .createHash("sha256")
        .update(refreshToken)
        .digest("hex");

    await RefreshToken.create({
        user: user._id,
        tokenHash,
        expiresAt: new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000
        )
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: "/auth"
    });

    return res.status(200).json({
        success: true,
        message: "Login successful",
        accessToken
    });


};

const logoutUser = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
        const tokenHash = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

        await RefreshToken.findOneAndUpdate(
            { tokenHash, revokedAt: null },
            { revokedAt: new Date() }
        );
    }

    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/auth"
    });

    return res.status(200).json({
        success: true,
        message: "Logout successful."
    });
};

const refreshAccessToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({
            success: false,
            message: "Refresh token not provided."
        });
    }

    try {
        const decoded = jwt.verify(
            refreshToken,
            process.env.JWT_REFRESH_SECRET
        );

        const tokenHash = crypto
            .createHash("sha256")
            .update(refreshToken)
            .digest("hex");

        const storedToken = await RefreshToken.findOne({
            tokenHash,
            user: decoded.userId,
            revokedAt: null,
            expiresAt: { $gt: new Date() }
        });

        if (!storedToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token is invalid or revoked."
            });
        }


        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists."
            });
        }

        storedToken.revokedAt = new Date();
        await storedToken.save();

        const {
            accessToken,
            refreshToken: newRefreshToken
        } = generateToken(user);


        const newTokenHash = crypto
            .createHash("sha256")
            .update(newRefreshToken)
            .digest("hex");

        await RefreshToken.create({
            user: user._id,
            tokenHash: newTokenHash,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        });

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/auth"
        });

        return res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            accessToken
        });

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired refresh token."
        });
    }
};

export { createUser, updateUser, partialUpdateUser, deleteUser, fetchUser, loginUser, logoutUser, refreshAccessToken }