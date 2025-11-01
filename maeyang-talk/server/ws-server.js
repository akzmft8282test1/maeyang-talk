// /server/ws-server.js
const WebSocket = require("ws");

function setupWebSocket(server) {
  const wss = new WebSocket.Server({ server, path: "/ws" });

  const rooms = {}; // { roomId: Set<WebSocket> }

  wss.on("connection", (ws) => {
    ws.on("message", (msg) => {
      try {
        const data = JSON.parse(msg);
        if (data.type === "join") {
          const { roomId, user } = data;
          if (!rooms[roomId]) rooms[roomId] = new Set();
          rooms[roomId].add(ws);
          ws.roomId = roomId;
          ws.user = user;
          ws.send(
            JSON.stringify({
              type: "system",
              message: `${user}님이 입장했습니다.`,
            })
          );
        } else if (data.type === "message") {
          const { roomId, user, message } = data;
          if (rooms[roomId]) {
            rooms[roomId].forEach((client) => {
              if (client.readyState === WebSocket.OPEN) {
                client.send(
                  JSON.stringify({
                    type: "message",
                    user,
                    message,
                    time: new Date().toLocaleTimeString(),
                  })
                );
              }
            });
          }
        }
      } catch (err) {
        console.error("WS Error:", err);
      }
    });

    ws.on("close", () => {
      const { roomId, user } = ws;
      if (roomId && rooms[roomId]) {
        rooms[roomId].delete(ws);
        rooms[roomId].forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(
              JSON.stringify({
                type: "system",
                message: `${user}님이 퇴장했습니다.`,
              })
            );
          }
        });
      }
    });
  });

  console.log("✅ WebSocket 서버 준비 완료 (/ws)");
}

module.exports = setupWebSocket;
