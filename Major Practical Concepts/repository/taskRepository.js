import Task from "../models/Task.js";
import User from "../models/User.js";

const createTask = async (taskData) => {
    return Task.create(taskData);
};

const findTasks = async (query, sortOptions, limit) => {
    return Task.find(query)
        .sort(sortOptions)
        .limit(limit);
};

const findTaskById = async (taskId, userId) => {
    return Task.findOne({
        _id: taskId,
        user: userId
    });
};

const updateTaskById = async (taskId, userId, taskData, session) => {

    return Task.findOneAndUpdate(
        {
            _id: taskId,
            user: userId
        },
        taskData,
        {
            new: true,
            runValidators: true,
            session
        }
    );
};

const deleteTaskById = async (taskId, userId) => {
    return Task.findOneAndDelete({
        _id: taskId,
        user: userId
    });
};

const completeTaskById = async (taskId, userId, session) => {
    return Task.findOneAndUpdate(
        {
            _id: taskId,
            user: userId,
            status: { $ne: "completed" }
        },
        {
            $set: { status: "completed" }
        },

        {
            returnDocument: "after",
            runValidators: true,
            session
        }

    );
};

export { createTask, findTaskById, updateTaskById, deleteTaskById, findTasks, completeTaskById };