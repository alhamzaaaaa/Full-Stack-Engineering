import { jest } from "@jest/globals";

jest.unstable_mockModule("../repository/taskRepository.js", () => ({
    createTask: jest.fn(),
    findTaskById: jest.fn()
}));

const taskRepository = await import("../repository/taskRepository.js");
const taskService = await import("../services/taskService.js");

describe("Task Service - createTask", () => {

    test("should create a task with the correct user and task data", async () => {

        const userId = "user123";

        const taskData = {
            title: "Test Task",
            description: "This is a test task",
            status: "pending"
        };

        const mockTask = {
            _id: "task123",
            ...taskData,
            user: userId
        };

        taskRepository.createTask.mockResolvedValue(mockTask);

        const result = await taskService.createTask(userId, taskData);

        expect(taskRepository.createTask).toHaveBeenCalledWith({
            title: "Test Task",
            description: "This is a test task",
            status: "pending",
            user: "user123"
        });

        expect(result).toEqual(mockTask);
    });

    test("should propagate repository errors", async () => {

        const error = new Error("Database connection failed");

        taskRepository.createTask.mockRejectedValue(error);

        await expect(
            taskService.createTask("user123", {
                title: "Learn Jest",
                description: "Test error handling",
                status: "pending"
            })
        ).rejects.toThrow("Database connection failed");

    });

    test("should retrieve a task successfully", async () => {

        const task = {
            _id: "task123",
            title: "Learn Jest",
            user: "user123"
        };

        taskRepository.findTaskById.mockResolvedValue(task);

        const result = await taskService.getTaskById(
            "task123",
            "user123"
        );

        expect(taskRepository.findTaskById).toHaveBeenCalledWith(
            "task123",
            "user123"
        );

        expect(result).toEqual(task);
    });

    test("should throw 404 when task does not exist", async () => {

        taskRepository.findTaskById.mockResolvedValue(null);

        await expect(
            taskService.getTaskById("invalidTask", "user123")
        ).rejects.toThrow("Task not found");

    });

    test("should reject access to another user's task", async () => {

        taskRepository.findTaskById.mockResolvedValue(null);

        await expect(
            taskService.getTaskById("task123", "anotherUser")
        ).rejects.toThrow("Task not found");

    });
})