import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDirectory = path.join(process.cwd(), "uploads", "questions");

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);

    cb(
      null,
      `question-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`,
    );
  },
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = [".xlsx", ".xls", ".csv", ".pdf"];

  const extension = path.extname(file.originalname).toLowerCase();

  console.log("MULTER FIELD:", file.fieldname);

  console.log("MULTER FILE:", file.originalname);

  if (allowedExtensions.includes(extension)) {
    cb(null, true);
  } else {
    cb(new Error("Only XLSX, XLS, CSV and PDF files are allowed."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: 25 * 1024 * 1024,
  },
});

export default upload;
