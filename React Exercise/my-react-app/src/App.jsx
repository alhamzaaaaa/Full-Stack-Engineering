import { useEffect, useState } from "react";

function App() {
    const [price, setPrice] = useState(100);
    const [quantity, setQuantity] = useState(2);

    const total = price * quantity;

    return (
        <main>
            <h1>Derived State Experiment</h1>

            <h2>Price: ₹{price}</h2>
            <h2>Quantity: {quantity}</h2>
            <h2>Total: ₹{total}</h2>

            <button onClick={() => setPrice((prev) => prev + 50)}>
                Increase Price
            </button>

            <button onClick={() => setQuantity((prev) => prev + 1)}>
                Increase Quantity
            </button>
        </main>
    );
}

export default App;