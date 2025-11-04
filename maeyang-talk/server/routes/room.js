const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/auth");
const {
  createRoom,
  getRooms,
  getRoom,
  updateRoom,
  deleteRoom,
  generateRoomQRCode,
} = require("../controllers/roomController");

router.get("/", verifyToken, getRooms);
router.get("/:id", verifyToken, getRoom);
router.post("/", verifyToken, createRoom);
router.put("/:id", verifyToken, updateRoom);
router.delete("/:id", verifyToken, deleteRoom);
router.get("/:id/qrcode", verifyToken, generateRoomQRCode);
const { togglePostick } = require('../controllers/roomController');
router.put('/:room_id/postick', verifyToken, togglePostick);

module.exports = router;
