const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");

const executablePath = path.resolve(__dirname, "../../build/cpp_parsing.exe");

function parseEngineOutput(stdout) {
  try {
    return JSON.parse(stdout);
  } catch (error) {
    // The Windows C++ build emits file paths with unescaped backslashes.
    const escapedWindowsPaths = stdout.replace(/\\/g, "\\\\");
    if (escapedWindowsPaths === stdout) {
      throw error;
    }

    return JSON.parse(escapedWindowsPaths);
  }
}

function removeUploadedFiles(files) {
  return Promise.all(
    files.map(
      (file) =>
        new Promise((resolve, reject) => {
          fs.unlink(file.path, (error) => {
            if (error && error.code !== "ENOENT") {
              reject(error);
              return;
            }

            resolve();
          });
        }),
    ),
  );
}

function restoreOriginalFileNames(result, files) {
  const namesByPath = new Map(
    files.map((file) => [path.resolve(file.path).toLowerCase(), file.originalname]),
  );

  return {
    ...result,
    pair_comparisons: result.pair_comparisons.map((comparison) => ({
      ...comparison,
      file1: namesByPath.get(path.resolve(comparison.file1).toLowerCase()) || comparison.file1,
      file2: namesByPath.get(path.resolve(comparison.file2).toLowerCase()) || comparison.file2,
    })),
  };
}

function scanController(request, response) {
  const files = Array.isArray(request.files) ? request.files : [];

  if (files.length < 2) {
    removeUploadedFiles(files)
      .then(() => response.status(400).json({ error: "Upload at least two .cpp files." }))
      .catch((error) => {
        console.error("Unable to clean up uploaded files:", error);
        response.status(500).json({ error: "Unable to clean up uploaded files." });
      });
    return;
  }

  const filePaths = files.map((file) => path.resolve(file.path));

  execFile(executablePath, filePaths, { windowsHide: true }, (processError, stdout, stderr) => {
    removeUploadedFiles(files)
      .then(() => {
        if (processError) {
          console.error("C++ plagiarism engine failed:", stderr || processError.message);
          response.status(500).json({ error: "The plagiarism engine failed to process the files." });
          return;
        }

        try {
          const result = parseEngineOutput(stdout);
          response.status(200).json(restoreOriginalFileNames(result, files));
        } catch (parseError) {
          console.error("C++ plagiarism engine returned invalid JSON:", parseError);
          response.status(500).json({ error: "The plagiarism engine returned invalid JSON." });
        }
      })
      .catch((cleanupError) => {
        console.error("Unable to clean up uploaded files:", cleanupError);
        response.status(500).json({ error: "Unable to clean up uploaded files." });
      });
  });
}

module.exports = scanController;
