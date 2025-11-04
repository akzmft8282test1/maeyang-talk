const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/auth");
const { upload, uploadFile } = require("../controllers/fileController");

router.post("/upload", verifyToken, upload.single("file"), uploadFile);

module.exports = router;
