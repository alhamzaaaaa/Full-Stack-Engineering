const sendSuccessResponse = (res, statusCode, data, message, meta) => {
    const response = {
        success: true,
        message: message ?? "Request successful",
        data: data ?? null,
        ...(meta !== undefined && { meta })
    };

    return res.status(statusCode).json(response);
};

export { sendSuccessResponse };