import User from "../models/User.model.js";

class UserRepository {
  async findByEmail(email) {
    return await User.findOne({ email });
  }

  async findByPhone(phone) {
    return await User.findOne({ phone });
  }

  async findById(id) {
    return await User.findById(id);
  }

  async create(userData) {
    return await User.create(userData);
  }

  async update(id, data) {
    return await User.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id) {
    return await User.findByIdAndDelete(id);
  }

  async findByEmailWithPassword(email) {
    return await User.findOne({ email }).select("+password +refreshToken");
  }
}

export default new UserRepository();
