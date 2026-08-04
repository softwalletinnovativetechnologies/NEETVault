import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import AuthService from "../services/auth.service.js";
import { generateTokens } from "../utils/token.utils.js";
import cookieOptions from "../utils/cookieOptions.js";

export const register = asyncHandler(async (req, res) => {
  const user = await AuthService.register(req.body);

  const { accessToken, refreshToken } = generateTokens(user);

  user.refreshToken = refreshToken;

  await user.save();

  const createdUser = {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };

  res
    .status(201)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(new ApiResponse(201, "Registration Successful", createdUser));
});
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { user, accessToken, refreshToken } = await AuthService.login(
    email,
    password,
  );

  const loggedInUser = {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
  };

  res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(
      new ApiResponse(200, "Login Successful", {
        accessToken,
        refreshToken,

        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      }),
    );
});

export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiResponse(
      200,

      "Profile fetched successfully",

      req.user,
    ),
  );
});

export const logout = asyncHandler(async (req, res) => {
  res

    .clearCookie("accessToken")

    .clearCookie("refreshToken")

    .json(
      new ApiResponse(
        200,

        "Logout Successful",
      ),
    );
});
