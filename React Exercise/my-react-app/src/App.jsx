import { useState, memo } from "react";

const Child = memo(function Child({ user }) {
    console.log("Child rendered");

    return <h2>Hello, {user.name}</h2>;
});

function App() {
    const [count, setCount] = useState(0);

    const user = { name: "Hamza" };

    console.log("Parent rendered");

    return (
        <main>
            <h1>Parent & Child Rendering</h1>

            <h2>Count: {count}</h2>

            <button onClick={() => setCount((prev) => prev + 1)}>
                Increment
            </button>

            <Child user={user} />
        </main>
    );
}

export default App;