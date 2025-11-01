// server/index.js
require("dotenv").config();
const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 간단한 헬스체크
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// HTTP 서버 생성 후 WebSocket 서버 연결
const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: "/ws" });

wss.on("connection", (ws, req) => {
  console.log("WS connected");
  ws.on("message", (msg) => {
    // 여기서 메시지 파싱 및 방(room)별 브로드캐스트 구현
    try {
      const data = JSON.parse(msg);
      // 간단 에코
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN)
          client.send(JSON.stringify(data));
      });
    } catch (e) {
      console.error("Invalid message", e);
    }
  });
  ws.on("close", () => console.log("WS disconnected"));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server listening on ${PORT}`));
