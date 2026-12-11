const logger = async (req, res, next) => {
    console.log("1. Request received");

    await new Promise(resolve => setTimeout(resolve, 2000));

    console.log("2. Middleware completed");

    next();
};

export default logger;