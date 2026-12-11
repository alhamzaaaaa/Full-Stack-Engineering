import AppError from "./appError.js";

const getPaginationOptions = (limit = 10) => {
    const parsedLimit = Number(limit);

    if (!Number.isInteger(parsedLimit) || parsedLimit < 1) {
        throw new AppError(
            "Limit must be a positive integer.",
            400
        );
    }

    return {
        limit: Math.min(parsedLimit, 100)
    };
};

const getSortOptions = (sort = "newest", sortField = "createdAt") => {
    const sortOrder = sort === "oldest" ? 1 : -1;

    return {
        [sortField]: sortOrder,
        _id: sortOrder
    };
};

export { getPaginationOptions, getSortOptions };