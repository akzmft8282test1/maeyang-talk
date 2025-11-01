const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/auth");
const {
  createInvite,
  getInvites,
  updateInviteStatus,
} = require("../controllers/inviteController");

router.post("/", verifyToken, createInvite);
router.get("/", verifyToken, getInvites);
router.put("/:id", verifyToken, updateInviteStatus);

module.exports = router;
