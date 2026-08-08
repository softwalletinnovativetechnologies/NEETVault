import StudentRepository from "../repositories/student.repository.js";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";

class StudentService {
  // ==========================================
  // CREATE STUDENT PROFILE
  // ==========================================

  async createProfile(userId, profileData) {
    const profileExists = await StudentRepository.exists(userId);

    if (profileExists) {
      throw new ApiError(409, "Student profile already exists.");
    }

    const profile = await StudentRepository.create({
      user: userId,
      ...profileData,
      profileCompleted: true,
    });

    return profile;
  }

  // ==========================================
  // GET STUDENT PROFILE
  // ==========================================

  async getProfile(userId) {
    const profile = await StudentRepository.findByUserId(userId);

    if (!profile) {
      throw new ApiError(404, "Student profile not found.");
    }

    return profile;
  }

  // ==========================================
  // UPDATE STUDENT PROFILE
  // ==========================================

  async updateProfile(userId, updateData) {
    const {
      email,
      phone,

      // StudentProfile fields
      fullName,
      gender,
      dob,

      currentClass,
      board,
      school,
      city,
      state,
      targetYear,

      coaching,
      preparationSince,
      studyHours,
      preparationLevel,

      strongSubject,
      weakSubject,

      targetScore,
      targetRank,

      preferredLanguage,
      dailyQuestionGoal,

      profileCompleted,
    } = updateData;

    // ========================================
    // UPDATE USER ACCOUNT DATA
    // ========================================

    const userUpdates = {};

    if (email !== undefined && email !== "") {
      userUpdates.email = email.trim().toLowerCase();
    }

    if (phone !== undefined) {
      userUpdates.phone = phone.trim();
    }

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(
        userId,
        {
          $set: userUpdates,
        },
        {
          new: true,
          runValidators: true,
        },
      );
    }

    // ========================================
    // STUDENT PROFILE DATA
    // ========================================

    const profileUpdates = {
      fullName,
      gender,
      dob,

      currentClass,
      board,
      school,
      city,
      state,
      targetYear,

      coaching,
      preparationSince,
      studyHours,
      preparationLevel,

      strongSubject,
      weakSubject,

      targetScore,
      targetRank,

      preferredLanguage,
      dailyQuestionGoal,

      profileCompleted,
    };

    // Remove undefined fields
    Object.keys(profileUpdates).forEach((key) => {
      if (profileUpdates[key] === undefined) {
        delete profileUpdates[key];
      }
    });

    const profile = await StudentRepository.update(userId, profileUpdates);

    if (!profile) {
      throw new ApiError(404, "Student profile not found.");
    }

    // ========================================
    // RETURN UPDATED PROFILE WITH USER
    // ========================================

    const updatedProfile = await StudentRepository.findByUserId(userId);

    return updatedProfile;
  }
}

export default new StudentService();
