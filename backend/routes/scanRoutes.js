const express = require("express");
const upload = require("../middleware/upload");
const scanController = require("../controllers/scanController");

const router = express.Router();

router.post("/", upload.array("files"), scanController);

module.exports = router;
