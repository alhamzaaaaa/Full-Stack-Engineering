import { useRef } from "react";

function App() {
  const nameRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();

    console.log("Name:", nameRef.current.value);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Uncontrolled Input</h2>

      <input
        type="text"
        ref={nameRef}
        placeholder="Enter your name"
      />

      <button type="submit">Submit</button>
    </form>
  );
}

export default App;