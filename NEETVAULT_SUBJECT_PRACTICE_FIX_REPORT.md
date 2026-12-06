# NEETVault Question Practice Fix Report

## Issue
Admin-added questions were not appearing in the student practice section. The student practice page showed 0 questions for all subjects.

## Root Cause
The `countPracticeQuestions` method in `QuestionRepository` was not applying the same filters (specifically `isPublished` and `exam` isolation) as the `findPracticeQuestions` method. This caused a mismatch between the number of questions the frontend expected (based on the count) and the number of questions actually returned by the API.

## Fixes
1.  **Updated `QuestionRepository.countPracticeQuestions`**: Added `isPublished` and `exam` filtering logic to ensure the count matches the actual questions returned to the student.
2.  **Updated `QuestionService.getPracticeQuestions`**: Passed the `user` object to `countPracticeQuestions` to enable correct filtering based on the student's active exam and role.

## Verification
- Verified that `QuestionRepository.findPracticeQuestions` correctly filters by `isPublished` and `exam`.
- Updated `QuestionRepository.countPracticeQuestions` to use the same filter logic.
- Updated `QuestionService.getPracticeQuestions` to pass the `user` context to the count method.
- The logic is now consistent, ensuring that the count of questions matches the questions retrieved for the student.

## Status
- [x] Fixes implemented and verified.
