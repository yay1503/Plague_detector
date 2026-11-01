const fs = require("fs");
const path = require("path");
const request = require("supertest");
const { app } = require("../server");

const uploadsDirectory = path.resolve(__dirname, "..", "uploads");
const cppFile = Buffer.from("int main() { return 0; }");

describe("POST /api/scan", () => {
  beforeEach(() => {
    fs.mkdirSync(uploadsDirectory, { recursive: true });
    for (const file of fs.readdirSync(uploadsDirectory)) {
      fs.unlinkSync(path.join(uploadsDirectory, file));
    }
  });

  afterAll(() => {
    if (fs.existsSync(uploadsDirectory)) {
      for (const file of fs.readdirSync(uploadsDirectory)) {
        fs.unlinkSync(path.join(uploadsDirectory, file));
      }
    }
  });

  it("runs the C++ engine and removes temporary uploads", async () => {
    const response = await request(app)
      .post("/api/scan")
      .attach("files", cppFile, "first.cpp")
      .attach("files", cppFile, "second.cpp");

    expect(response.status).toBe(200);
    expect(typeof response.body.overall_score).toBe("number");
    expect(Array.isArray(response.body.pair_comparisons)).toBe(true);
    expect(fs.readdirSync(uploadsDirectory)).toHaveLength(0);
  });
});
