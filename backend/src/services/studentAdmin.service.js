import User from "../models/User.model.js";
import StudentProfile from "../models/StudentProfile.model.js";
import ApiError from "../utils/ApiError.js";

class StudentAdminService {
  // =====================================================
  // GET ALL STUDENTS
  // =====================================================

  async getStudents({
    page = 1,
    limit = 10,
    search = "",
    status = "ALL",
    currentClass = "ALL",
    targetYear = "ALL",
    preparationLevel = "ALL",
  }) {
    const safePage = Math.max(Number(page) || 1, 1);
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);

    const skip = (safePage - 1) * safeLimit;

    // -----------------------------------------------
    // USER FILTER
    // -----------------------------------------------

    const userFilter = {
      role: "student",
    };

    if (status !== "ALL") {
      userFilter.status = status;
    }

    if (search?.trim()) {
      const regex = new RegExp(search.trim(), "i");

      userFilter.$or = [
        { fullName: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    // -----------------------------------------------
    // PROFILE FILTER
    // -----------------------------------------------

    const profileFilter = {};

    if (currentClass !== "ALL") {
      profileFilter.currentClass = currentClass;
    }

    if (targetYear !== "ALL") {
      profileFilter.targetYear = Number(targetYear);
    }

    if (preparationLevel !== "ALL") {
      profileFilter.preparationLevel = preparationLevel;
    }

    const hasProfileFilters = Object.keys(profileFilter).length > 0;

    let userIds = null;

    // -----------------------------------------------
    // PROFILE FILTER → USER IDS
    // -----------------------------------------------

    if (hasProfileFilters) {
      const profiles = await StudentProfile.find(profileFilter).select("user");

      userIds = profiles.map((profile) => profile.user);

      if (userIds.length === 0) {
        return {
          students: [],
          pagination: {
            page: safePage,
            limit: safeLimit,
            total: 0,
            totalPages: 0,
          },
        };
      }

      userFilter._id = {
        $in: userIds,
      };
    }

    // -----------------------------------------------
    // QUERY
    // -----------------------------------------------

    const [students, total] = await Promise.all([
      User.find(userFilter)
        .select("-password -refreshToken -loginAttempts -lockUntil")
        .sort({
          createdAt: -1,
        })
        .skip(skip)
        .limit(safeLimit)
        .lean(),

      User.countDocuments(userFilter),
    ]);

    // -----------------------------------------------
    // FETCH PROFILES
    // -----------------------------------------------

    const ids = students.map((student) => student._id);

    const profiles = await StudentProfile.find({
      user: {
        $in: ids,
      },
    }).lean();

    const profileMap = new Map(
      profiles.map((profile) => [profile.user.toString(), profile]),
    );

    // -----------------------------------------------
    // MERGE USER + PROFILE
    // -----------------------------------------------

    const result = students.map((student) => {
      const profile = profileMap.get(student._id.toString());

      return {
        user: student,

        profile: profile || null,

        profileCompleted: profile?.profileCompleted || false,

        overallProgress: profile?.overallProgress || 0,

        streak: profile?.streak || 0,

        questionsSolved: profile?.questionsSolved || 0,

        mockTestsAttempted: profile?.mockTestsAttempted || 0,

        averageScore: profile?.averageScore || 0,

        totalStudyTime: profile?.totalStudyTime || 0,
      };
    });

    return {
      students: result,

      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  // =====================================================
  // GET SINGLE STUDENT
  // =====================================================

  async getStudentById(studentId) {
    const student = await User.findOne({
      _id: studentId,
      role: "student",
    }).select("-password -refreshToken -loginAttempts -lockUntil");

    if (!student) {
      throw new ApiError(404, "Student not found.");
    }

    const profile = await StudentProfile.findOne({
      user: student._id,
    }).lean();

    return {
      user: student,
      profile: profile || null,
    };
  }

  // =====================================================
  // UPDATE STUDENT STATUS
  // =====================================================

  async updateStudentStatus(studentId, status) {
    const allowedStatuses = ["active", "blocked", "suspended"];

    if (!allowedStatuses.includes(status)) {
      throw new ApiError(400, "Invalid student status.");
    }

    const student = await User.findOneAndUpdate(
      {
        _id: studentId,
        role: "student",
      },
      {
        status,
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password -refreshToken -loginAttempts -lockUntil");

    if (!student) {
      throw new ApiError(404, "Student not found.");
    }

    return student;
  }

  // =====================================================
  // UPDATE STUDENT PROFILE FROM ADMIN
  // =====================================================

  async updateStudent(studentId, { userData = {}, profileData = {} }) {
    const student = await User.findOne({
      _id: studentId,
      role: "student",
    });

    if (!student) {
      throw new ApiError(404, "Student not found.");
    }

    // -----------------------------------------------
    // USER FIELDS
    // -----------------------------------------------

    const allowedUserFields = [
      "fullName",
      "email",
      "phone",
      "avatar",
      "isVerified",
      "status",
    ];

    allowedUserFields.forEach((field) => {
      if (userData[field] !== undefined) {
        student[field] = userData[field];
      }
    });

    await student.save();

    // -----------------------------------------------
    // PROFILE
    // -----------------------------------------------

    let profile = await StudentProfile.findOne({
      user: student._id,
    });

    if (profile) {
      const allowedProfileFields = [
        "fullName",
        "avatar",
        "gender",
        "dob",
        "currentClass",
        "board",
        "school",
        "city",
        "state",
        "targetYear",
        "coaching",
        "preparationSince",
        "studyHours",
        "preparationLevel",
        "strongSubject",
        "weakSubject",
        "targetScore",
        "targetRank",
        "preferredLanguage",
        "dailyQuestionGoal",
        "profileCompleted",
        "overallProgress",
        "streak",
        "totalStudyTime",
        "questionsSolved",
        "mockTestsAttempted",
        "averageScore",
      ];

      allowedProfileFields.forEach((field) => {
        if (profileData[field] !== undefined) {
          profile[field] = profileData[field];
        }
      });

      await profile.save();
    } else if (Object.keys(profileData).length > 0) {
      profile = await StudentProfile.create({
        user: student._id,
        fullName: profileData.fullName || student.fullName,
        ...profileData,
      });
    }

    return {
      user: student,
      profile: profile || null,
    };
  }

  // =====================================================
  // DELETE STUDENT
  // =====================================================

  async deleteStudent(studentId) {
    const student = await User.findOne({
      _id: studentId,
      role: "student",
    });

    if (!student) {
      throw new ApiError(404, "Student not found.");
    }

    await StudentProfile.deleteOne({
      user: student._id,
    });

    await User.deleteOne({
      _id: student._id,
    });

    return {
      deletedStudentId: student._id,
    };
  }

  // =====================================================
  // STATISTICS
  // =====================================================

  async getStudentStats() {
    const [total, active, blocked, suspended, completedProfiles] =
      await Promise.all([
        User.countDocuments({
          role: "student",
        }),

        User.countDocuments({
          role: "student",
          status: "active",
        }),

        User.countDocuments({
          role: "student",
          status: "blocked",
        }),

        User.countDocuments({
          role: "student",
          status: "suspended",
        }),

        StudentProfile.countDocuments({
          profileCompleted: true,
        }),
      ]);

    return {
      total,
      active,
      blocked,
      suspended,
      completedProfiles,
      incompleteProfiles: Math.max(total - completedProfiles, 0),
    };
  }
}

export default new StudentAdminService();
