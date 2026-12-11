import Task from "../models/Task.js";
import AppError from "../utils/appError.js";
import mongoose from "mongoose";
import * as taskService from "../services/taskService.js";
import { sendSuccessResponse } from "../utils/apiResponses.js";
import { getTaskAnalytics } from "../services/taskAnalyticsService.js";

const validateTaskId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new AppError("Invalid task ID", 400);
    }
};

const createTask = async (req, res) => {
    
    const task = await taskService.createTask(
        req.user.userId,
        req.body
    );

    return sendSuccessResponse(
        res,
        201,
        task,
        "Task created successfully."
    );
};

const getTasks = async (req, res) => {
    const result = await taskService.getTasks(
        req.user.userId,
        req.query
    );

    return sendSuccessResponse(
        res,
        200,
        result.data,
        "Tasks fetched successfully.",
        {
            results: result.results,
            hasNextPage: result.hasNextPage,
            nextCursor: result.nextCursor
        }
    );
};

const getTaskById = async (req, res) => {

     validateTaskId(req.params.id);

    const task = await taskService.getTaskById(
        req.params.id,
        req.user.userId
    );

    return sendSuccessResponse(
        res,
        200,
        task,
        "Task fetched successfully."
    );
};

const updateTask = async (req, res) => {
    validateTaskId(req.params.id);

    const task = await taskService.updateTask(
        req.params.id,
        req.user.userId,
        req.body
    );

    return sendSuccessResponse(
        res,
        200,
        task,
        "Task updated successfully."
    );
};

const deleteTask = async (req, res) => {
    validateTaskId(req.params.id);
    await taskService.deleteTask(
        req.params.id,
        req.user.userId
    );

    return sendSuccessResponse(
        res,
        200,
        null,
        "Task deleted successfully."
    );
}

const getTaskAnalyticsController = async (req, res) => {
    const result = await getTaskAnalytics(req.user.userId);

    return sendSuccessResponse(
        res,
        200,
        result,
        "Task analytics fetched successfully."
    );
};

const completeTask = async (req, res) => {
    validateTaskId(req.params.id);
    const task = await taskService.completeTaskWithCounter(
        req.params.id,
        req.user.userId
    );

    return sendSuccessResponse(
        res,
        200,
        task,
        "Task completed successfully."
    );
};

export { createTask, getTasks, getTaskById, updateTask, deleteTask, getTaskAnalyticsController, completeTask };