// const myPromise = new Promise ((resolve, reject) =>{

//     const success = true;

//     if(success){
//         resolve("Operation Successful.")
//     } else{
//             reject("Operation Failed ")
//     }
// })

const fetchUser = () => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {

            const user = {
                id: 1,
                name: "Hamza",
                email: "hamza@gmail.com"
            };

            resolve(user);

        }, 2000);

    });

}

// Instead of writing this:

// fetchUser()
//     .then((user) => {
//         console.log("User fetched: ", user);
//     })
//     .catch((error) => {
//         console.log("Error: ", error);
//     })

// We can write it using async and await:

const getUser = async () => {
    try {
        const user = await fetchUser();
        console.log(user)
    } catch (error) {
        console.log(error)
    }
}

// getUser();

// console.log("A");

// const promise = new Promise((resolve, reject) => {
//     console.log("B");

//     resolve("C");
// });

// console.log("D");

// promise.then((result) => {
//     console.log(result);
// });

// console.log("E");

// console.log("Start");

// setTimeout(() => {
//     console.log("Timeout");
// }, 0);

// Promise.resolve().then(() => {
//     console.log("Promise");
// });

// console.log("End");

console.log("1");

setTimeout(() => {
    console.log("2");
}, 0);

Promise.resolve().then(() => {
    console.log("3");

    setTimeout(() => {
        console.log("4");
    }, 0);
});

Promise.resolve().then(() => {
    console.log("5");
});

console.log("6");

// 1 6 3 5 2 4

Promise.resolve()
    .then(() => {
        console.log("A");
        return "B";
    })
    .then((result) => {
        console.log(result);
        throw new Error("C");
    })
    .then(() => {
        console.log("D");
    })
    .catch((error) => {
        console.log("Error Handled:", error.message);
    })
    .finally(() => {
        console.log("Finished");
    })


// A B Error Handled Finished