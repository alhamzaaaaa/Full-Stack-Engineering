import { z } from "zod";

const registerSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Name must contain at least 2 characters"),

    email: z.string()
        .trim()
        .email("Invalid email address")
        .transform(value => value.toLowerCase()),

    password: z.string()
        .min(8, "Pas=sword must contain at least 8 characters")
});

export { registerSchema };