const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/auth");
const { getMessages } = require("../controllers/messageController");

router.get("/:room_id", verifyToken, getMessages);

module.exports = router;
