import { useRef } from "react";

function App() {
    const inputRef = useRef(null);

    function focusInput() {
        inputRef.current.focus();
    }

    return (
        <main>
            <input ref={inputRef} placeholder="Enter your name" />

            <button onClick={focusInput}>
                Focus Input
            </button>
        </main>
    );
}

export default App;