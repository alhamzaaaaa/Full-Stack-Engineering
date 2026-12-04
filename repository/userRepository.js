
import User from "../models/User.js";

const incrementCompletedTasksCounter = async (userId, session) => {
    const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $inc: { completedTasks: 1 } },
        {
            returnDocument: "after",
            session,
            runValidators: true

        }
    );

    console.log("Updated user:", updatedUser);
    console.log("User collection:", User.collection.name);

    return updatedUser;
};
export { incrementCompletedTasksCounter };