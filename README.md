# Plague Detector

## Overview

Plague Detector is a C++ source code plagiarism detection system built around a Tree-sitter AST analysis engine, an Express API bridge, and a React/Vite web dashboard. Users upload two or more `.cpp` files through the browser UI, which submits them to a local Node.js backend that invokes the compiled C++ analyzer and returns pairwise similarity scores and matching structural blocks.

## Architecture

End-to-end request flow:

1. **Frontend (`frontend/`)**: The React application built with Vite and TanStack Start collects at least two `.cpp` files in `UploadSection` and submits a `POST` request (`multipart/form-data`) to `http://localhost:5000/api/scan` via `runPlagiarismScan` (`frontend/src/lib/plagiarismApi.ts`).
2. **Backend (`backend/`)**:
   - `backend/server.js` configures Express with `cors()` and `express.json()`, runs preflight checks verifying `build/cpp_parsing.exe` exists, and mounts `/api/scan`.
   - `backend/middleware/upload.js` uses `multer.diskStorage` to write incoming `.cpp` files with randomized temporary names into `backend/uploads/` and rejects non-`.cpp` files.
   - `backend/controllers/scanController.js` validates that at least two files were uploaded, executes `build/cpp_parsing.exe` via `child_process.execFile` with the resolved temporary file paths, deletes the temporary uploads afterward, parses the engine's stdout JSON (escaping Windows backslashes if needed), and maps temporary file paths back to the original uploaded filenames.
3. **C++ Analysis Engine (`plaguerism/tree_sitter_parser/`)**:
   - **AST Parsing (`cpp_parsing.cpp`)**: Parses each C++ file using `tree-sitter` and the `tree-sitter-cpp` grammar.
   - **Anonymization and Filtering (`traverseAndAnonymize`)**: Walks the AST, strips comments, punctuation (`{`, `}`, `(`, `)`, `[`, `]`, `;`, `,`, `.`, `:`), preprocessor directives (`preproc_include`, `preproc_def`), `using_declaration`, `primitive_type`, `return_statement`, and `namespace_definition`, and replaces `identifier`, `type_identifier`, and `field_identifier` leaf nodes with `<ID>`.
   - **Rabin-Karp Rolling Hashes (`rabin_karp.hpp`)**: Computes polynomial rolling hashes (`BASE = 31`, `MOD = 1000000007`) over the anonymized token stream using k-gram length `k = 15`.
   - **Winnowing (`winnowing.hpp`)**: Applies a monotonic deque sliding window (`windowSize = 4`) over the hash sequence to select minimum-hash fingerprints (`{hashValue, position}`) while deduplicating repeated positions.
   - **Similarity & LCS Scoring (`scoring.hpp`)**: For every unique pair of submissions, computes Jaccard similarity (`intersection / union * 100`), containment similarity (`intersection / minSetSize * 100`), and a combined score (`0.4 * jaccard + 0.6 * containment`). It also runs dynamic programming (`findLCSBlocks`, minimum consecutive fingerprint match length `5`) to locate matching regions and outputs the batch average (`overall_score`) and `pair_comparisons` as JSON to stdout.

## Project Structure

```text
.
├── backend/
│   ├── controllers/
│   │   └── scanController.js
│   ├── middleware/
│   │   └── upload.js
│   ├── routes/
│   │   └── scanRoutes.js
│   ├── tests/
│   │   └── scan.test.js
│   ├── uploads/
│   ├── package.json
│   └── server.js
├── build/                          # CMake build output containing cpp_parsing.exe
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── CompareView.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── PlagueMeter.tsx
│   │   │   ├── ResultsTable.tsx
│   │   │   └── UploadSection.tsx
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   ├── plagiarismApi.ts
│   │   │   ├── similarity.ts
│   │   │   └── utils.ts
│   │   ├── routes/
│   │   │   ├── __root.tsx
│   │   │   └── index.tsx
│   │   └── test/
│   ├── components.json
│   ├── eslint.config.js
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── vitest.config.ts
└── plaguerism/
    ├── CmakeLists.txt
    ├── test_files/
    │   ├── submission1.cpp
    │   ├── submission2.cpp
    │   ├── submission3.cpp
    │   └── test.cpp
    ├── tree-sitter/                # External Tree-sitter runtime (gitignored)
    ├── tree-sitter-cpp/            # External Tree-sitter C++ grammar (gitignored)
    └── tree_sitter_parser/
        ├── cpp_parsing.cpp
        ├── rabin_karp.hpp
        ├── scoring.hpp
        └── winnowing.hpp
```

## Prerequisites

- **C++17 / C11 Compiler**: GCC/MinGW-w64 (`g++` / `gcc`) or equivalent toolchain supporting C++17 and C11 (`plaguerism/CmakeLists.txt`).
- **CMake**: Version 3.15 or higher (`cmake_minimum_required(VERSION 3.15)`).
- **Tree-sitter Sources**: `tree-sitter` and `tree-sitter-cpp` repositories cloned into `plaguerism/` if not already present.
- **Node.js and npm**: Required for `backend/` (Express, Jest) and `frontend/` (Vite, Vitest). Bun may also be used in `frontend/` (`bun.lock` and `bunfig.toml` are present).

## Setup & Running Locally

### 1. Build the C++ Engine

The Express backend expects the compiled executable at `build/cpp_parsing.exe` relative to the repository root.

If `plaguerism/tree-sitter` and `plaguerism/tree-sitter-cpp` are not already present, clone them inside `plaguerism/`:

```sh
cd plaguerism
git clone https://github.com/tree-sitter/tree-sitter.git
git clone https://github.com/tree-sitter/tree-sitter-cpp.git
cd ..
```

Configure and build into the root `build/` directory:

```sh
cmake -S plaguerism -B build
cmake --build build
```

This produces `build/cpp_parsing.exe`.

### 2. Start the Express Backend

```sh
cd backend
npm install
npm start
```

The server starts on `http://localhost:5000` (or the port specified by the `PORT` environment variable) and verifies that `build/cpp_parsing.exe` exists on startup.

### 3. Start the Vite Frontend

In a separate terminal:

```sh
cd frontend
npm install
npm run dev
```

Or with Bun:

```sh
cd frontend
bun install
bun run dev
```

## API Reference

### `POST /api/scan`

Compares two or more uploaded C++ source files using `build/cpp_parsing.exe`.

- **URL**: `http://localhost:5000/api/scan`
- **Content-Type**: `multipart/form-data`
- **Form Field**: `files` (multiple `.cpp` files; minimum of 2 required)

#### Success Response (`200 OK`)

```json
{
  "overall_score": 64.5,
  "pair_comparisons": [
    {
      "file1": "submission1.cpp",
      "file2": "submission2.cpp",
      "jaccard_score": 52.0,
      "containment_score": 72.8333,
      "similarity_score": 64.5,
      "similarity_label": "high similarity",
      "matches": [
        {
          "file1_start": 12,
          "file1_end": 48,
          "file2_start": 15,
          "file2_end": 51
        }
      ]
    }
  ]
}
```

Field definitions:

- `overall_score` (`number`): Average `similarity_score` across all unique file pairs.
- `pair_comparisons` (`array`): One entry per unique pair `(i, j)` of uploaded files.
  - `file1`, `file2` (`string`): Original uploaded filenames.
  - `jaccard_score` (`number`): Fingerprint set Jaccard similarity percentage (`0` to `100`).
  - `containment_score` (`number`): Fingerprint set containment percentage (`0` to `100`).
  - `similarity_score` (`number`): Weighted score (`0.4 * jaccard_score + 0.6 * containment_score`).
  - `similarity_label` (`string`): One of `"very high similarity"` (`>= 80`), `"high similarity"` (`>= 50`), `"moderate similarity"` (`>= 25`), or `"low similarity"` (`< 25`).
  - `matches` (`array`): Contiguous fingerprint match blocks (`>= 5` consecutive matching fingerprints) with `file1_start`, `file1_end`, `file2_start`, and `file2_end` token-hash positions.

#### Error Responses

- `400 Bad Request`:
  - `{ "error": "Only .cpp files are supported." }`
  - `{ "error": "Upload at least two .cpp files." }`
- `500 Internal Server Error`:
  - `{ "error": "The plagiarism engine failed to process the files." }`
  - `{ "error": "The plagiarism engine returned invalid JSON." }`
  - `{ "error": "Unable to clean up uploaded files." }`
  - `{ "error": "Unable to process the upload." }`


### C++ Engine CLI

You can invoke the compiled binary directly with two or more `.cpp` file paths:

```sh
./build/cpp_parsing.exe ./plaguerism/test_files/submission1.cpp ./plaguerism/test_files/submission2.cpp ./plaguerism/test_files/submission3.cpp
```

## Contributors

- Jay Patil
- Pranjal Gupta

