import { useState } from "react";

function App() {
  const [count, setCount] = useState(0);

  console.log("App component rendered");

  return (
    <main>
      <h1>React Rendering Experiment</h1>

      <h2>Count: {count}</h2>

      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </main>
  );
}

export default App;