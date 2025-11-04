require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const authRoutes = require("./routes/auth");
const { initWebSocket } = require("./websocket");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
const roomRoutes = require("./routes/room");
app.use("/api/rooms", roomRoutes);
const inviteRoutes = require("./routes/invite");
app.use("/api/invites", inviteRoutes);

const profileRoutes = require("./routes/profile");
app.use("/api/profile", profileRoutes);

const messageRoutes = require("./routes/message");
app.use("/api/messages", messageRoutes);

const fileRoutes = require("./routes/file");
app.use("/api/files", fileRoutes);

const server = http.createServer(app);
initWebSocket(server);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`HTTP+WS 서버 실행중 (PORT: ${PORT})`));
