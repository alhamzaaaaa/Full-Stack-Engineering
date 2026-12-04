import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    PORT: z.coerce.number().int().positive().default(5000),

    MONGODB_URI: z.string().min(1),
    MONGODB_TEST_URI: z.string().min(1),

    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_REFRESH_SECRET: z.string().min(32),

    JWT_ACCESS_EXPIRES_IN: z.string().min(1),
    JWT_REFRESH_EXPIRES_IN: z.string().min(1),

    NODE_ENV: z.enum(["development", "production", "test"])
        .default("development")
}).refine(
    (data) => data.JWT_ACCESS_SECRET !== data.JWT_REFRESH_SECRET,
    {
        message: "Access and refresh JWT secrets must be different",
        path: ["JWT_REFRESH_SECRET"]
    }
);

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error("Invalid environment configuration:");

    console.error(result.error.issues);

    process.exit(1);
}

export const env = result.data;