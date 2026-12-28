// HTTP status codes used across the API.
export const STATUS_CODES = Object.freeze({
    // Success
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,

    // Client errors
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401, // Not logged in
    PAYMENT_REQUIRED: 402,
    FORBIDDEN: 403, // Logged in, but not allowed
    NOT_FOUND: 404,
    METHOD_NOT_ALLOWED: 405,
    REQUEST_TIMEOUT: 408,
    CONFLICT: 409, // For example an email that is already registered
    GONE: 410,
    PAYLOAD_TOO_LARGE: 413,
    UNSUPPORTED_MEDIA_TYPE: 415,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,

    // Server errors
    INTERNAL_SERVER_ERROR: 500,
    NOT_IMPLEMENTED: 501,
    BAD_GATEWAY: 502, // An outside service, such as Groq, failed
    SERVICE_UNAVAILABLE: 503,
    GATEWAY_TIMEOUT: 504
});
