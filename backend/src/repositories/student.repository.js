import StudentProfile from "../models/StudentProfile.model.js";

class StudentRepository {
  // ==========================================
  // CREATE
  // ==========================================

  async create(profileData) {
    return StudentProfile.create(profileData);
  }

  // ==========================================
  // FIND BY USER
  // ==========================================

  async findByUserId(userId) {
    return StudentProfile.findOne({
      user: userId,
    }).populate("user", "email phone role fullName");
  }

  // ==========================================
  // UPDATE
  // ==========================================

  async update(userId, updateData) {
    return StudentProfile.findOneAndUpdate(
      {
        user: userId,
      },
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("user", "email phone role fullName");
  }

  // ==========================================
  // EXISTS
  // ==========================================

  async exists(userId) {
    return StudentProfile.exists({
      user: userId,
    });
  }
}

export default new StudentRepository();
