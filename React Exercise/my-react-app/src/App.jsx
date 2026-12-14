import { useState } from "react";

function App() {
    const [count, setCount] = useState(0);

    function handleDirectUpdate() {
        setCount(count + 1);
        setCount(count + 1);
        setCount(count + 1);
    }

    function handleFunctionalUpdate() {
        setCount((previousCount) => previousCount + 1);
        setCount((previousCount) => previousCount + 1);
        setCount((previousCount) => previousCount + 1);
    }

    return (
        <main>
            <h1>State Snapshots & Queued Updates</h1>

            <h2>Count: {count}</h2>

            <button onClick={handleDirectUpdate}>
                Direct Update (+3)
            </button>

            <button onClick={handleFunctionalUpdate}>
                Functional Update (+3)
            </button>

            <button onClick={() => setCount(0)}>
                Reset
            </button>
        </main>
    );
}

export default App;