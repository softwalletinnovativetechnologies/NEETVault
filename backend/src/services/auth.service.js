import UserRepository from "../repositories/user.repository.js";
import ApiError from "../utils/ApiError.js";
import ROLES from "../constants/roles.js";

class AuthService {
  async register(userData) {
    const { fullName, email, phone, password } = userData;

    // Email Exists

    const emailExists = await UserRepository.findByEmail(email);

    if (emailExists) {
      throw new ApiError(409, "Email already exists.");
    }

    // Phone Exists

    const phoneExists = await UserRepository.findByPhone(phone);

    if (phoneExists) {
      throw new ApiError(409, "Phone number already exists.");
    }

    // Create User

    const user = await UserRepository.create({
      fullName,

      email,

      phone,

      password,

      role: ROLES.STUDENT,
    });

    return user;
  }

  async login(email, password) {
    // Find User with password
    const user = await UserRepository.findByEmailWithPassword(email);

    if (!user) {
      throw new ApiError(401, "Invalid email or password.");
    }

    // Compare Password
    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      throw new ApiError(401, "Invalid email or password.");
    }

    // Generate Tokens
    const accessToken = user.generateAccessToken();

    const refreshToken = user.generateRefreshToken();

    // Save Refresh Token
    user.refreshToken = refreshToken;

    await user.save({ validateBeforeSave: false });

    return {
      user,
      accessToken,
      refreshToken,
    };
  }
}

export default new AuthService();
