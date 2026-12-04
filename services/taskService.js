import * as userRepository from "../repository/userRepository.js";
import * as taskRepository from "../repository/taskRepository.js";
import AppError from "../utils/appError.js";
import mongoose from "mongoose";
import {
    getPaginationOptions,
    getSortOptions
} from "../utils/queryUtils.js";

const createTask = async (userId, taskData) => {
    const { title, description, status } = taskData;

    return taskRepository.createTask({
        title,
        description,
        status,
        user: userId
    });
};

const getTasks = async (userId, queryParams) => {

    const { status, sort, search, cursor } = queryParams;

    const allowedStatuses = ["pending", "in-progress", "completed"];
    const allowedSortOptions = ["newest", "oldest"];

    let cursorData = null;

    if (cursor !== undefined) {
        try {
            cursorData = JSON.parse(
                Buffer.from(cursor, "base64url").toString("utf8")
            );

            if (
                typeof cursorData.createdAt !== "string" ||
                !cursorData.createdAt ||
                !cursorData.id ||
                !/^[0-9a-fA-F]{24}$/.test(cursorData.id) ||
                isNaN(Date.parse(cursorData.createdAt))
            ) {
                throw new AppError("Invalid cursor");
            }
        } catch (error) {
            throw new AppError("Invalid cursor.", 400);
        }
    }

    if (search !== undefined && typeof search !== "string") {
        throw new AppError("Search must be a string.", 400);
    }

    if (search && search.trim().length > 100) {
        throw new AppError(
            "Search query cannot exceed 100 characters.",
            400
        );
    }

    if (status !== undefined && !allowedStatuses.includes(status)) {
        throw new AppError(
            `Invalid status. `,
            400
        );
    }

    if (sort !== undefined && !allowedSortOptions.includes(sort)) {
        throw new AppError(
            `Invalid sort option.`,
            400
        );
    }

    const { limit: safeLimit } = getPaginationOptions(queryParams.limit);


    const query = {
        user: userId,
    };

    if (status) {
        query.status = status;
    }

    if (search) {
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        query.title = {
            $regex: escapedSearch,
            $options: "i"
        };
    }

    const sortOptions = getSortOptions(sort);

    if (cursorData) {
        const cursorDate = new Date(cursorData.createdAt);
        const cursorId = new mongoose.Types.ObjectId(cursorData.id);

        const operator = sort === "oldest" ? "$gt" : "$lt";

        query.$or = [
            { createdAt: { [operator]: cursorDate } },
            {
                createdAt: cursorDate,
                _id: { [operator]: cursorId }
            }
        ];
    }

    const taskResults = await taskRepository.findTasks(
        query,
        sortOptions,
        safeLimit + 1
    );

    const hasNextPage = taskResults.length > safeLimit;
    const tasks = taskResults.slice(0, safeLimit);

    let nextCursor = null;

    if (hasNextPage && tasks.length > 0) {
        const lastTask = tasks[tasks.length - 1];

        nextCursor = Buffer.from(
            JSON.stringify({
                createdAt: lastTask.createdAt,
                id: lastTask._id
            })
        ).toString("base64url");
    }

    return {
        results: tasks.length,
        hasNextPage,
        nextCursor,
        data: tasks
    };
}

const getTaskById = async (taskId, userId) => {
    const task = await taskRepository.findTaskById(
        taskId,
        userId
    );

    if (!task) {
        throw new AppError("Task not found", 404);
    }

    return task;
};

const updateTask = async (taskId, userId, taskData) => {
    const task = await taskRepository.updateTaskById(
        taskId,
        userId,
        taskData
    );

    if (!task) {
        throw new AppError("Task not found", 404);
    }

    return task;
};

const deleteTask = async (taskId, userId) => {
    const task = await taskRepository.deleteTaskById(
        taskId,
        userId
    );

    if (!task) {
        throw new AppError("Task not found", 404);
    }

    return task;
};

const completeTaskWithCounter = async (taskId, userId) => {

    const session = await mongoose.startSession();
    try {

        session.startTransaction();

        const task = await taskRepository.completeTaskById(
            taskId,
            userId,
            session
        );

        if (!task) {
            throw new AppError("Task not found", 404);
        }

        const updateCounter = await userRepository.incrementCompletedTasksCounter(
            userId,
            session
        );
        


        await session.commitTransaction();
        return task;
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        await session.endSession();
    }
}

export { createTask, getTaskById, getTasks, updateTask, deleteTask, completeTaskWithCounter };