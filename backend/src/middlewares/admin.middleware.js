import ApiError from "../utils/ApiError.js";

const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required.");
  }

  if (req.user.role !== "admin") {
    throw new ApiError(403, "Admin access required.");
  }

  next();
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required.");
    }
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, `Access denied. Required roles: ${roles.join(", ")}`);
    }
    next();
  };
};

export { adminMiddleware, authorizeRoles };
