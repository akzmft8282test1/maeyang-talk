const WebSocket = require("ws");
const { v4: uuidv4 } = require("uuid");
const supabase = require("./services/supabaseService");

const clients = new Map(); // key: userId, value: WebSocket

function initWebSocket(server) {
  const wss = new WebSocket.Server({ server });

  wss.on("connection", (ws, req) => {
    console.log("✅ 새 WebSocket 연결됨");

    ws.on("message", async (msg) => {
      try {
        const data = JSON.parse(msg);

        // 최초 연결시 사용자 등록
        if (data.type === "init") {
          clients.set(data.userId, ws);
          ws.userId = data.userId;
          console.log(`사용자 ${data.userId} 연결됨`);
          return;
        }

        // 메시지 전송
        if (data.type === "message") {
          const { room_id, sender_id, content } = data;

          // DB 저장
          const { data: savedMsg, error } = await supabase
            .from("messages")
            .insert([{ room_id, sender_id, content }])
            .select()
            .single();

          if (error) {
            console.error("메시지 저장 실패:", error);
            return;
          }

          // 같은 방에 있는 모든 사용자에게 메시지 전송
          wss.clients.forEach((client) => {
            if (
              client.readyState === WebSocket.OPEN &&
              client.userId !== sender_id
            ) {
              client.send(
                JSON.stringify({
                  type: "new_message",
                  room_id,
                  message: savedMsg,
                })
              );
            }
          });
        }

        // 읽음 표시 업데이트
        if (data.type === "read") {
          const { room_id, user_id } = data;
          await supabase
            .from("messages")
            .update({ is_read: true })
            .eq("room_id", room_id);
          console.log(`읽음 처리: ${user_id}`);
        }
      } catch (err) {
        console.error("WebSocket 메시지 처리 오류:", err);
      }
    });

    ws.on("close", () => {
      clients.delete(ws.userId);
      console.log(`사용자 ${ws.userId} 연결 해제`);
    });
  });

  console.log("🌐 WebSocket 서버 실행 중");
}

module.exports = { initWebSocket };
