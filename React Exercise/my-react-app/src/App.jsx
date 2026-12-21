import { useEffect, useState } from "react";

function App() {
    const [count, setCount] = useState(0);
    const [name, setName] = useState("Hamza");

    console.log("Component rendered");

    useEffect(() => {
        console.log("Effect executed");

        return () => {
            console.log("Effect cleanup");
        };
    }, [count]);

    return (
        <main>
            <h1>useEffect Experiment</h1>

            <h2>Count: {count}</h2>
            <p>Name: {name}</p>

            <button onClick={() => setCount((prev) => prev + 1)}>
                Increment Count
            </button>

            <button onClick={() => setName("Ameer")}>
                Change Name
            </button>
        </main>
    );
}

export default App;