import { body } from "express-validator";

export const registerValidator = [
  body("fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required.")
    .isLength({ min: 3 }),

  body("email").isEmail().normalizeEmail(),

  body("phone").isMobilePhone(),

  body("password").isStrongPassword({
    minLength: 8,

    minLowercase: 1,

    minUppercase: 1,

    minNumbers: 1,

    minSymbols: 1,
  }),
];
