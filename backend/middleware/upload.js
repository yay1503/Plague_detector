const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadsDirectory = path.resolve(__dirname, "..", "uploads");

fs.mkdirSync(uploadsDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => {
    callback(null, uploadsDirectory);
  },
  filename: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${extension}`);
  },
});

module.exports = multer({
  storage,
  fileFilter: (_request, file, callback) => {
    if (path.extname(file.originalname).toLowerCase() !== ".cpp") {
      callback(new Error("Only .cpp files are supported."));
      return;
    }

    callback(null, true);
  },
});
