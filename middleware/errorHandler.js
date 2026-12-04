const errorHandler = (err, req, res, next) => {

    if (res.headersSent) {
        return next(err);
    }

    const isOperational = err.isOperational === true;

    if (err.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: Object.values(err.errors).map(error => error.message)
        });
    }

    const statusCode = isOperational
        ? err.statusCode
        : 500;

    if (!isOperational) {
        console.error(err);
    }

    return res.status(statusCode).json({
        success: false,
        message: isOperational
            ? err.message
            : "Internal Server Error"
    });
};

export default errorHandler;