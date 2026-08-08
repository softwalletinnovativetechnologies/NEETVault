import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import QuestionAttemptService from "../services/questionAttempt.service.js";

// ==========================================
// SUBMIT QUESTION ATTEMPT
// ==========================================

export const submitAttempt = asyncHandler(async (req, res) => {
  const result = await QuestionAttemptService.submitAttempt(
    req.user._id,
    req.body,
  );

  return res
    .status(201)
    .json(new ApiResponse(201, "Answer submitted successfully.", result));
});

// ==========================================
// GET MY ATTEMPTS
// ==========================================

export const getMyAttempts = asyncHandler(async (req, res) => {
  const attempts = await QuestionAttemptService.getStudentAttempts(
    req.user._id,
  );

  return res.status(200).json(
    new ApiResponse(200, "Attempts fetched successfully.", {
      attempts,
      count: attempts.length,
    }),
  );
});

// ==========================================
// GET MY BOOKMARKS
// ==========================================

export const getMyBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await QuestionAttemptService.getBookmarks(req.user._id);

  return res.status(200).json(
    new ApiResponse(200, "Bookmarks fetched successfully.", {
      bookmarks,
      count: bookmarks.length,
    }),
  );
});

// ==========================================
// REMOVE BOOKMARK
// ==========================================

export const removeBookmark = asyncHandler(async (req, res) => {
  const { questionId } = req.params;

  const result = await QuestionAttemptService.removeBookmark(
    req.user._id,
    questionId,
  );

  return res
    .status(200)
    .json(new ApiResponse(200, "Bookmark removed successfully.", result));
});

// ==========================================
// UPDATE BOOKMARK
// ==========================================

export const updateBookmark = asyncHandler(async (req, res) => {
  const { questionId } = req.params;
  const { isBookmarked } = req.body;

  const result = await QuestionAttemptService.updateBookmark(
    req.user._id,
    questionId,
    isBookmarked,
  );

  return res
    .status(200)
    .json(new ApiResponse(200, "Bookmark updated successfully.", result));
});

// ==========================================
// MY ANALYTICS
// ==========================================

export const getMyAnalytics = asyncHandler(async (req, res) => {
  const analytics = await QuestionAttemptService.getMyAnalytics(req.user._id);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        "Student analytics fetched successfully.",
        analytics,
      ),
    );
});
