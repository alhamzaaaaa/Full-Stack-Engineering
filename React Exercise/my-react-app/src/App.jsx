import { useState } from "react";

function Counter() {
    const [count, setCount] = useState(0);

    return (
        <button onClick={() => setCount((prev) => prev + 1)}>
            Counter: {count}
        </button>
    );
}

function Message() {
    return <h2>Hellooo!</h2>;
}

function App() {
    const [showCounter, setShowCounter] = useState(true);

    return (
        <main>
            <button onClick={() => setShowCounter((prev) => !prev)}>
                Toggle Component
            </button>

            {showCounter ? <Counter /> : <Message />}
        </main>
    );
}

export default App;