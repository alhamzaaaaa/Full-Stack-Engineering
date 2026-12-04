import rateLimit from "express-rate-limit";

const authRateLimiter = rateLimit({
    windowMs: 150 * 60 * 1000, // 15 minutes
    max: 5,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    },
    standardHeaders: true,
    legacyHeaders: false
});


export default authRateLimiter;