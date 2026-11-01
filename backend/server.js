const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const scanRoutes = require("./routes/scanRoutes");

const app = express();
const port = process.env.PORT || 5000;
const executablePath = path.resolve(__dirname, "../build/cpp_parsing.exe");
const uploadsDirectory = path.resolve(__dirname, "uploads");

app.use(cors());
app.use(express.json());
app.use("/api/scan", scanRoutes);

app.use((error, _request, response, _next) => {
  if (error.message === "Only .cpp files are supported.") {
    response.status(400).json({ error: error.message });
    return;
  }

  console.error("Request failed:", error);
  response.status(500).json({ error: "Unable to process the upload." });
});

function runPreflightChecks() {
  if (!fs.existsSync(executablePath)) {
    console.error("\x1b[31mCRITICAL: cpp_parsing.exe not found. Did you run cmake --build build?\x1b[0m");
    process.exit(1);
  }

  if (!fs.existsSync(uploadsDirectory)) {
    fs.mkdirSync(uploadsDirectory, { recursive: true });
  }
}

if (require.main === module) {
  runPreflightChecks();
  app.listen(port, () => {
    console.log(`Plague Detector API listening on http://localhost:${port}`);
  });
}

module.exports = { app, runPreflightChecks };
