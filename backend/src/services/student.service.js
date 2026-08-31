import StudentRepository from "../repositories/student.repository.js";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";

class StudentService {
  // ==========================================
  // CREATE STUDENT PROFILE
  // ==========================================

  async createProfile(userId, profileData = {}) {
    if (!userId) {
      throw new ApiError(401, "User authentication is required.");
    }

    // Check if profile already exists
    const existingProfile = await StudentRepository.findByUserId(userId);

    if (existingProfile) {
      return existingProfile;
    }

    // Get user account data
    const user = await User.findById(userId).select(
      "fullName email phone role avatar",
    );

    if (!user) {
      throw new ApiError(404, "User account not found.");
    }

    // Create basic profile
    const profile = await StudentRepository.create({
      user: userId,

      // User information
      fullName: profileData.fullName?.trim() || user.fullName || "Student",

      avatar:
        profileData.avatar !== undefined
          ? profileData.avatar
          : user.avatar || "",

      // Optional profile information
      ...(profileData.gender !== undefined && profileData.gender !== ""
        ? { gender: profileData.gender }
        : {}),

      ...(profileData.dob ? { dob: profileData.dob } : {}),

      ...(profileData.currentClass
        ? { currentClass: profileData.currentClass }
        : {}),

      ...(profileData.board !== undefined ? { board: profileData.board } : {}),

      ...(profileData.school !== undefined
        ? { school: profileData.school }
        : {}),

      ...(profileData.city !== undefined ? { city: profileData.city } : {}),

      ...(profileData.state !== undefined ? { state: profileData.state } : {}),

      ...(profileData.targetYear !== undefined
        ? { targetYear: profileData.targetYear }
        : {}),

      ...(profileData.coaching !== undefined
        ? { coaching: profileData.coaching }
        : {}),

      ...(profileData.preparationSince !== undefined
        ? { preparationSince: profileData.preparationSince }
        : {}),

      ...(profileData.studyHours !== undefined
        ? { studyHours: profileData.studyHours }
        : {}),

      ...(profileData.preparationLevel
        ? { preparationLevel: profileData.preparationLevel }
        : {}),

      ...(profileData.strongSubject !== undefined
        ? { strongSubject: profileData.strongSubject }
        : {}),

      ...(profileData.weakSubject !== undefined
        ? { weakSubject: profileData.weakSubject }
        : {}),

      ...(profileData.targetScore !== undefined
        ? { targetScore: profileData.targetScore }
        : {}),

      ...(profileData.targetRank !== undefined
        ? { targetRank: profileData.targetRank }
        : {}),

      ...(profileData.preferredLanguage !== undefined
        ? { preferredLanguage: profileData.preferredLanguage }
        : {}),

      ...(profileData.dailyQuestionGoal !== undefined
        ? { dailyQuestionGoal: profileData.dailyQuestionGoal }
        : {}),

      // New students should not be forced through setup
      profileCompleted: true,
    });

    return StudentRepository.findByUserId(userId);
  }

  // ==========================================
  // ENSURE STUDENT PROFILE EXISTS
  // ==========================================

  async ensureProfile(userId) {
    if (!userId) {
      throw new ApiError(401, "User authentication is required.");
    }

    // First try to find existing profile
    const existingProfile = await StudentRepository.findByUserId(userId);

    if (existingProfile) {
      return existingProfile;
    }

    // If no profile exists, automatically create one
    return this.createProfile(userId, {});
  }

  // ==========================================
  // GET STUDENT PROFILE
  // ==========================================

  async getProfile(userId) {
    if (!userId) {
      throw new ApiError(401, "User authentication is required.");
    }

    /*
     * IMPORTANT:
     *
     * Previously this method returned 404 when a new
     * student did not have a StudentProfile document.
     *
     * Now we automatically create the basic profile.
     */

    return this.ensureProfile(userId);
  }

  // ==========================================
  // UPDATE STUDENT PROFILE
  // ==========================================

  async updateProfile(userId, updateData = {}) {
    if (!userId) {
      throw new ApiError(401, "User authentication is required.");
    }

    const {
      email,
      phone,

      // Student Profile fields
      fullName,
      avatar,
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
    // CHECK USER
    // ========================================

    const user = await User.findById(userId);

    if (!user) {
      throw new ApiError(404, "User account not found.");
    }

    // ========================================
    // UPDATE USER ACCOUNT DATA
    // ========================================

    const userUpdates = {};

    if (email !== undefined && email !== null && String(email).trim() !== "") {
      userUpdates.email = String(email).trim().toLowerCase();
    }

    if (phone !== undefined && phone !== null && String(phone).trim() !== "") {
      userUpdates.phone = String(phone).trim();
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
    // BUILD PROFILE DATA
    // ========================================

    const profileUpdates = {};

    if (fullName !== undefined) {
      profileUpdates.fullName =
        String(fullName).trim() || user.fullName || "Student";
    }

    if (avatar !== undefined) {
      profileUpdates.avatar = avatar;
    }

    if (gender !== undefined && gender !== "") {
      profileUpdates.gender = gender;
    }

    if (dob !== undefined && dob !== "") {
      profileUpdates.dob = dob;
    }

    if (currentClass !== undefined && currentClass !== "") {
      profileUpdates.currentClass = currentClass;
    }

    if (board !== undefined) {
      profileUpdates.board = board;
    }

    if (school !== undefined) {
      profileUpdates.school = school;
    }

    if (city !== undefined) {
      profileUpdates.city = city;
    }

    if (state !== undefined) {
      profileUpdates.state = state;
    }

    if (targetYear !== undefined && targetYear !== "") {
      profileUpdates.targetYear = targetYear;
    }

    if (coaching !== undefined) {
      profileUpdates.coaching = coaching;
    }

    if (preparationSince !== undefined) {
      profileUpdates.preparationSince = preparationSince;
    }

    if (studyHours !== undefined && studyHours !== "") {
      profileUpdates.studyHours = Number(studyHours);
    }

    if (preparationLevel !== undefined && preparationLevel !== "") {
      profileUpdates.preparationLevel = preparationLevel;
    }

    if (strongSubject !== undefined) {
      profileUpdates.strongSubject = strongSubject;
    }

    if (weakSubject !== undefined) {
      profileUpdates.weakSubject = weakSubject;
    }

    if (targetScore !== undefined && targetScore !== "") {
      profileUpdates.targetScore = Number(targetScore);
    }

    if (targetRank !== undefined && targetRank !== "") {
      profileUpdates.targetRank = Number(targetRank);
    }

    if (preferredLanguage !== undefined) {
      profileUpdates.preferredLanguage = preferredLanguage;
    }

    if (dailyQuestionGoal !== undefined && dailyQuestionGoal !== "") {
      profileUpdates.dailyQuestionGoal = Number(dailyQuestionGoal);
    }

    // Always consider the profile available
    profileUpdates.profileCompleted =
      profileCompleted !== undefined ? Boolean(profileCompleted) : true;

    // ========================================
    // CHECK PROFILE
    // ========================================

    const existingProfile = await StudentRepository.findByUserId(userId);

    // ========================================
    // PROFILE DOES NOT EXIST
    // ========================================

    if (!existingProfile) {
      const newProfile = await StudentRepository.create({
        user: userId,

        fullName: profileUpdates.fullName || user.fullName || "Student",

        ...profileUpdates,
      });

      return StudentRepository.findByUserId(userId);
    }

    // ========================================
    // PROFILE EXISTS → UPDATE
    // ========================================

    const updatedProfile = await StudentRepository.update(
      userId,
      profileUpdates,
    );

    if (!updatedProfile) {
      throw new ApiError(500, "Unable to update student profile.");
    }

    // ========================================
    // RETURN UPDATED PROFILE
    // ========================================

    return StudentRepository.findByUserId(userId);
  }
}

export default new StudentService();
