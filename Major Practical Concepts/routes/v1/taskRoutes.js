import express from "express";
import authMiddleware from "../../middleware/authMiddleware.js";
import asyncHandler from "../../middleware/asyncHandler.js";
import { getTaskAnalyticsController, completeTask } from "../../controller/taskController.js";

import {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} from "../../controller/taskController.js";

const router = express.Router();

router.post("/", authMiddleware, asyncHandler(createTask));

router.get("/", authMiddleware, asyncHandler(getTasks));

router.get(
    "/analytics",
    authMiddleware,
    asyncHandler(getTaskAnalyticsController)
);

router.get("/:id", authMiddleware, asyncHandler(getTaskById));

router.patch("/:id", authMiddleware, asyncHandler(updateTask));

router.delete("/:id", authMiddleware, asyncHandler(deleteTask));

router.patch(
    "/:id/complete",
    authMiddleware,
    asyncHandler(completeTask)
);

export default router;