import { useRef, useState } from "react";

function App() {
    const [count, setCount] = useState(0);

    const renderCount = useRef(0);
    const inputRef = useRef(null);

    renderCount.current += 1;

    console.log("Component rendered:", renderCount.current);

    function incrementRef() {
        renderCount.current += 1;

        console.log("Ref updated:", renderCount.current);
    }

    function focusInput() {
        inputRef.current.focus();
    }

    return (
        <main>
            <h1>useRef Experiment</h1>

            <h2>State Count: {count}</h2>

            <button onClick={() => setCount((prev) => prev + 1)}>
                Increment State
            </button>

            <button onClick={incrementRef}>
                Increment Ref
            </button>

            <br />
            <br />

            <input ref={inputRef} placeholder="Enter something" />

            <button onClick={focusInput}>
                Focus Input
            </button>
        </main>
    );
}

export default App;