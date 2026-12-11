import {
    getPaginationOptions,
    getSortOptions
} from "../utils/queryUtils.js";

// Creating a Test Group
describe("Query Utilities", () => {

    // Test for default pagination
    test("Should return defautl pagination limit", () => {
        expect(getPaginationOptions()).toEqual({
            limit: 10
        });
    });

    //Test for custom pagination
    test("Should return custom pagination limit", () => {
        expect(getPaginationOptions(5)).toEqual({
            limit: 5
        });
    });

    // Test for maximum pagination limit
    test("Should return maximum pagination limit", () => {
        expect(getPaginationOptions(150)).toEqual({
            limit: 100
        });
    });

    // Test for invalid pagination limit
    test("Should throw an error for invalid pagination limit", () => {
        expect(() => getPaginationOptions(0)).toThrow
        "Limit must be a positive integer.";
    });

    //Test for default sort option
    test("should sort tasks by newest first", () => {
        expect(getSortOptions("newest")).toEqual({
            createdAt: -1,
            _id: -1
        });
    });

    // Test for oldest sort option
    test("should sort tasks by oldest first", () => {
        expect(getSortOptions("oldest")).toEqual({
            createdAt: 1,
            _id: 1
        });
    });

});