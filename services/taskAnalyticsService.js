import mongoose from "mongoose";
import Task from "../models/Task.js";

const getTaskAnalytics = async (userId) => {
    const result = await Task.aggregate([

        {
            $match: {
                user: new mongoose.Types.ObjectId(userId)
            }
        },
        
        {
            $group: {
                _id: "$status",
                totalTasks: { $sum: 1 }
            }
        },

        {
            $project: {
                _id: 0,
                status: "$_id",
                totalTasks: 1
            }
        }

    ]);

    return result;
};

export { getTaskAnalytics };