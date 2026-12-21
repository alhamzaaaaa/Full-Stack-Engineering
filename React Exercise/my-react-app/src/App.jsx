import { useState } from "react";

function App() {
    const [showAge, setShowAge] = useState(false);
    const [age, setAge] = useState(22);

    if (showAge) {

        return (
            <main>
                <h1>Age: {age}</h1>

                <button onClick={() => setShowAge(false)}>
                    Hide Age
                </button>
            </main>
        );
    }

    return (
        <main>
            <h1>Age is hidden</h1>

            <button onClick={() => setShowAge(true)}>
                Show Age
            </button>
        </main>
    );
}

export default App;