import mongoose from "mongoose";


// User Schema - the order in which the data will be received and stored 

const userSchema = new mongoose.Schema(

    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        completedTasks: {
            type: Number,
            default: 0
        }
    },

    {
        timestamps: true
    }

)

// Model:

const User = mongoose.model("User", userSchema);

export default User;