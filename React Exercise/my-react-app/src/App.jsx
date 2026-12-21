import { useState } from "react";

function App() {
    const [user, setUser] = useState({
        name: "Hamza",
        age: 22,
    });

    const [tasks, setTasks] = useState([
        { id: 1, title: "Learn React", completed: false },
        { id: 2, title: "Practice JavaScript", completed: false },
    ]);

    function updateAge() {
        setUser((previousUser) => ({
            ...previousUser,
            age: previousUser.age + 1,
        }));
    }

    function addTask() {
        setTasks((previousTasks) => [
            ...previousTasks,
            {
                id: Date.now(),
                title: "Build React Project",
                completed: false,
            },
        ]);
    }

    function toggleTask(taskId) {
        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.id === taskId
                    ? { ...task, completed: !task.completed }
                    : task
            )
        );
    }

    function removeTask(taskId) {
        setTasks((previousTasks) =>
            previousTasks.filter((task) => task.id !== taskId)
        );
    }

    return (
        <main>
            <h1>React State Management</h1>

            <section>
                <h2>User Information</h2>

                <p>Name: {user.name}</p>
                <p>Age: {user.age}</p>

                <button onClick={updateAge}>
                    Increase Age
                </button>
            </section>

            <section>
                <h2>Task Manager</h2>

                <button onClick={addTask}>
                    Add Task
                </button>

                {tasks.map((task) => (
                    <div key={task.id}>
                        <span>
                            {task.title} —{" "}
                            {task.completed ? "Completed" : "Pending"}
                        </span>

                        <button onClick={() => toggleTask(task.id)}>
                            Toggle
                        </button>

                        <button onClick={() => removeTask(task.id)}>
                            Remove
                        </button>
                    </div>
                ))}
            </section>
        </main>
    );
}

export default App;