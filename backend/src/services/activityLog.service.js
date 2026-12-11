import ActivityLog from "../models/activityLog.model.js";

class ActivityLogService {
  async logActivity({ user, activityType, description, metadata = {}, ipAddress = "" }) {
    try {
      if (!user || !activityType || !description) return null;
      const log = await ActivityLog.create({
        user,
        activityType,
        description,
        metadata,
        ipAddress,
      });
      return log;
    } catch (err) {
      console.error("Error logging activity:", err);
      return null;
    }
  }

  async getLogs(query = {}) {
    const filter = {};
    if (query.activityType && query.activityType !== "ALL") {
      filter.activityType = query.activityType;
    }
    if (query.userId) {
      filter.user = query.userId;
    }
    if (query.search) {
      filter.description = { $regex: query.search, $options: "i" };
    }

    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate("user", "fullName email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ActivityLog.countDocuments(filter),
    ]);

    return {
      logs,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
    };
  }
}

export default new ActivityLogService();
