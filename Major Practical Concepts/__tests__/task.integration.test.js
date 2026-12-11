import "dotenv/config";
import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

import { beforeAll, afterAll, describe, test, expect } from "@jest/globals";

import app from "../app.js";
import connectDB from "../config/db.js";

import User from "../models/User.js";
import Task from "../models/Task.js";


let testUser;
let accessToken;

beforeAll(async () => {

    // Connect to the test database
    await connectDB(process.env.MONGODB_TEST_URI);

    // Create a test user
    testUser = await User.create({
        name: "Integration Test User",
        email: "integration-test@example.com",
        password: "testpassword123"
    });

    // Generate an access token
    accessToken = jwt.sign(
        {
            userId: testUser._id.toString(),
            role: "user"
        },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: "15m" }
    );

});

afterAll(async () => {

    // Remove test records
    if (testUser) {
        await Task.deleteMany({ user: testUser._id });
        await User.deleteOne({ _id: testUser._id });
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();

});


describe("Task API Integration Tests", () => {

    test("should reject task creation without authentication", async () => {

        const response = await request(app)
            .post("/api/v1/tasks")
            .send({
                title: "Integration Test Task"
            });

        expect(response.status).toBe(401);

    });


    test("should create a task successfully", async () => {

        const response = await request(app)
            .post("/api/v1/tasks")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                title: "Integration Test Task",
                description: "Testing task creation through the API",
                status: "pending"
            });

        expect(response.status).toBe(201);

        expect(response.body.success).toBe(true);

        expect(response.body.message).toBe("Task created successfully.");

        expect(response.body.data.title).toBe("Integration Test Task");

        expect(response.body.data.user).toBe(testUser._id.toString());


        // Verify that the task actually exists in MongoDB
        const savedTask = await Task.findById(response.body.data._id);

        expect(savedTask).not.toBeNull();

        expect(savedTask.title).toBe("Integration Test Task");

        expect(savedTask.user.toString()).toBe(testUser._id.toString());

    });

    test("should retrieve tasks with cursor pagination", async () => {

        // Arrange: Create three tasks for the test user
        await Task.create([
            {
                title: "Pagination Task 1",
                user: testUser._id
            },
            {
                title: "Pagination Task 2",
                user: testUser._id
            },
            {
                title: "Pagination Task 3",
                user: testUser._id
            }
        ]);

        // Act: Request only two tasks
        const response = await request(app)
            .get("/api/v1/tasks?limit=2")
            .set("Authorization", `Bearer ${accessToken}`);

        // Assert: HTTP response
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        // Assert: Pagination metadata
        expect(response.body.meta.results).toBe(2);
        expect(response.body.meta.hasNextPage).toBe(true);
        expect(response.body.meta.nextCursor).not.toBeNull();

        // Assert: Returned data
        expect(response.body.data).toHaveLength(2);

        // Assert: Ownership
        response.body.data.forEach((task) => {
            expect(task.user).toBe(testUser._id.toString());
        });

    });

    test("should navigate to the next page using cursor pagination", async () => {

        // Arrange: Create three tasks
        await Task.create([
            { title: "Cursor Task 1", user: testUser._id },
            { title: "Cursor Task 2", user: testUser._id },
            { title: "Cursor Task 3", user: testUser._id }
        ]);

        // Act: Fetch the first page
        const firstPage = await request(app)
            .get("/api/v1/tasks?limit=2&sort=newest")
            .set("Authorization", `Bearer ${accessToken}`);

        const cursor = firstPage.body.meta.nextCursor;

        expect(firstPage.status).toBe(200);
        expect(cursor).not.toBeNull();

        // Act: Fetch the second page
        const secondPage = await request(app)
            .get(`/api/v1/tasks?limit=2&sort=newest&cursor=${encodeURIComponent(cursor)}`)
            .set("Authorization", `Bearer ${accessToken}`);

        // Assert
        expect(secondPage.status).toBe(200);

        expect(secondPage.body.data.length).toBeGreaterThan(0);

        const firstPageIds = firstPage.body.data.map(task => task._id);
        const secondPageIds = secondPage.body.data.map(task => task._id);

        // No duplicate tasks between pages
        secondPageIds.forEach(id => {
            expect(firstPageIds).not.toContain(id);
        });

    });

    test("should retrieve a task by ID", async () => {

        const task = await Task.create({
            title: "Single Task Test",
            user: testUser._id
        });

        const response = await request(app)
            .get(`/api/v1/tasks/${task._id}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.data._id).toBe(task._id.toString());
        expect(response.body.data.title).toBe("Single Task Test");

    });


    test("should return 404 for a nonexistent task", async () => {

        const nonexistentId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .get(`/api/v1/tasks/${nonexistentId}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);
        expect(response.body.success).toBe(false);

    });


    test("should prevent users from accessing another user's task", async () => {

        const anotherUser = await User.create({
            name: "Another Test User",
            email: "another-integration-test@example.com",
            password: "testpassword123"
        });

        const anotherTask = await Task.create({
            title: "Private Task",
            user: anotherUser._id
        });

        const response = await request(app)
            .get(`/api/v1/tasks/${anotherTask._id}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);

        // Clean up the additional test user and task
        await Task.deleteOne({ _id: anotherTask._id });
        await User.deleteOne({ _id: anotherUser._id });

    });

    test("should update a task successfully", async () => {

        const task = await Task.create({
            title: "Original Title",
            user: testUser._id
        });

        const response = await request(app)
            .patch(`/api/v1/tasks/${task._id}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                title: "Updated Title",
                status: "in-progress"
            });

        expect(response.status).toBe(200);
        expect(response.body.data.title).toBe("Updated Title");
        expect(response.body.data.status).toBe("in-progress");

        // Verify database persistence
        const updatedTask = await Task.findById(task._id);

        expect(updatedTask.title).toBe("Updated Title");
        expect(updatedTask.status).toBe("in-progress");

    });


    test("should prevent updating another user's task", async () => {

        const anotherUser = await User.create({
            name: "Another Test User",
            email: "another-update-test@example.com",
            password: "testpassword123"
        });

        const task = await Task.create({
            title: "Private Task",
            user: anotherUser._id
        });

        const response = await request(app)
            .patch(`/api/v1/tasks/${task._id}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                title: "Unauthorized Update"
            });

        expect(response.status).toBe(404);

        // Cleanup
        await Task.deleteOne({ _id: task._id });
        await User.deleteOne({ _id: anotherUser._id });

    });


    test("should return 404 when updating a nonexistent task", async () => {

        const nonexistentId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .patch(`/api/v1/tasks/${nonexistentId}`)
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                title: "Updated Title"
            });

        expect(response.status).toBe(404);

    });

    test("should delete a task successfully", async () => {

        const task = await Task.create({
            title: "Task to Delete",
            user: testUser._id
        });

        const response = await request(app)
            .delete(`/api/v1/tasks/${task._id}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe("Task deleted successfully.");

        // Verify deletion in MongoDB
        const deletedTask = await Task.findById(task._id);

        expect(deletedTask).toBeNull();

    });


    test("should prevent deleting another user's task", async () => {

        const anotherUser = await User.create({
            name: "Another Test User",
            email: "another-delete-test@example.com",
            password: "testpassword123"
        });

        const task = await Task.create({
            title: "Private Task",
            user: anotherUser._id
        });

        const response = await request(app)
            .delete(`/api/v1/tasks/${task._id}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);

        // Verify task still exists
        const existingTask = await Task.findById(task._id);

        expect(existingTask).not.toBeNull();

        // Cleanup
        await Task.deleteOne({ _id: task._id });
        await User.deleteOne({ _id: anotherUser._id });

    });


    test("should return 404 when deleting a nonexistent task", async () => {

        const nonexistentId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .delete(`/api/v1/tasks/${nonexistentId}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);

    });

    test("should complete a task and increment the user's counter", async () => {

        // Arrange
        const task = await Task.create({
            title: "Transactional Test Task",
            user: testUser._id,
            status: "pending"
        });

        const userBefore = await User.findById(testUser._id);
        const previousCount = userBefore.completedTasks;

        // Act
        const response = await request(app)
            .patch(`/api/v1/tasks/${task._id}/complete`)
            .set("Authorization", `Bearer ${accessToken}`);

        // Assert API response
        expect(response.status).toBe(200);
        expect(response.body.data.status).toBe("completed");

        // Verify task update
        const updatedTask = await Task.findById(task._id);

        expect(updatedTask.status).toBe("completed");

        // Verify user counter update
        const updatedUser = await User.findById(testUser._id);

        expect(updatedUser.completedTasks).toBe(previousCount + 1);

    });

    test("should prevent duplicate task completion and counter increment", async () => {

        // Arrange
        const task = await Task.create({
            title: "Duplicate Completion Test",
            user: testUser._id,
            status: "pending"
        });

        const userBefore = await User.findById(testUser._id);
        const previousCount = userBefore.completedTasks;

        // First completion
        const firstResponse = await request(app)
            .patch(`/api/v1/tasks/${task._id}/complete`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(firstResponse.status).toBe(200);

        // Second completion
        const secondResponse = await request(app)
            .patch(`/api/v1/tasks/${task._id}/complete`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(secondResponse.status).toBe(404);
        expect(secondResponse.body.message).toBe("Task not found");

        // Verify counter was incremented only once
        const updatedUser = await User.findById(testUser._id);

        expect(updatedUser.completedTasks).toBe(previousCount + 1);

    });

    test("should roll back task completion if counter update fails", async () => {

        // Arrange
        const task = await Task.create({
            title: "Transaction Rollback Test",
            user: testUser._id,
            status: "pending"
        });

        const userBefore = await User.findById(testUser._id);
        const previousCount = userBefore.completedTasks;

        // Temporarily simulate a database operation failure
        const originalUpdate = User.findByIdAndUpdate;

        User.findByIdAndUpdate = async () => {
            throw new Error("Simulated counter update failure");
        };

        let response;

        try {
            response = await request(app)
                .patch(`/api/v1/tasks/${task._id}/complete`)
                .set("Authorization", `Bearer ${accessToken}`);
        } finally {
            // Always restore the original method
            User.findByIdAndUpdate = originalUpdate;
        }

        // Verify API failure
        expect(response.status).toBe(500);

        // Verify task update was rolled back
        const updatedTask = await Task.findById(task._id);

        expect(updatedTask.status).toBe("pending");

        // Verify counter was not incremented
        const updatedUser = await User.findById(testUser._id);

        expect(updatedUser.completedTasks).toBe(previousCount);

    });

    test("should reject task creation when title is missing", async () => {

        const response = await request(app)
            .post("/api/v1/tasks")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({
                description: "Task without a title"
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);

        // Verify invalid task was not persisted
        const task = await Task.findOne({
            user: testUser._id,
            description: "Task without a title"
        });

        expect(task).toBeNull();

    });

    describe("Invalid Task ID", () => {

        test("should reject GET request with invalid task ID", async () => {

            const response = await request(app)
                .get("/api/v1/tasks/invalid-id")
                .set("Authorization", `Bearer ${accessToken}`);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);

        });

        test("should reject PATCH request with invalid task ID", async () => {

            const response = await request(app)
                .patch("/api/v1/tasks/invalid-id")
                .set("Authorization", `Bearer ${accessToken}`)
                .send({ title: "Updated title" });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);

        });

        test("should reject DELETE request with invalid task ID", async () => {

            const response = await request(app)
                .delete("/api/v1/tasks/invalid-id")
                .set("Authorization", `Bearer ${accessToken}`);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);

        });

    });

});