import { body } from "express-validator";

export const studentProfileValidator = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full Name is required.")
    .isLength({ min: 3 })
    .withMessage("Full Name must be at least 3 characters."),

  body("gender").notEmpty().withMessage("Gender is required."),

  body("dob").notEmpty().withMessage("Date of Birth is required."),

  body("currentClass").notEmpty().withMessage("Current Class is required."),

  body("board").notEmpty().withMessage("Board is required."),

  body("school").notEmpty().withMessage("School Name is required."),

  body("city").notEmpty().withMessage("City is required."),

  body("state").notEmpty().withMessage("State is required."),

  body("targetYear").isNumeric().withMessage("Target Year is required."),

  body("studyHours").isNumeric().withMessage("Study Hours is required."),

  body("targetScore").isNumeric().withMessage("Target Score is required."),

  body("targetRank").isNumeric().withMessage("Target Rank is required."),
];
