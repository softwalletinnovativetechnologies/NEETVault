const MESSAGES = Object.freeze({
  AUTH: {
    REGISTER_SUCCESS: "Registration successful.",
    LOGIN_SUCCESS: "Login successful.",
    LOGOUT_SUCCESS: "Logout successful.",

    INVALID_CREDENTIALS: "Invalid email or password.",

    UNAUTHORIZED: "Unauthorized access.",

    FORBIDDEN: "Access denied.",

    ACCOUNT_BLOCKED: "Your account has been blocked.",

    USER_NOT_FOUND: "User not found.",
  },

  COMMON: {
    SERVER_ERROR: "Internal Server Error.",
    VALIDATION_ERROR: "Validation failed.",
    NOT_FOUND: "Resource not found.",
  },
});

export default MESSAGES;
