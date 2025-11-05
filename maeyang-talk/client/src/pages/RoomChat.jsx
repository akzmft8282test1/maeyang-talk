import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import FileUpload from "../components/FileUpload";
import EmojiPicker from "../components/EmojiPicker";

export default function RoomChat({ roomId, user }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const ws = useRef(null);

  const token = localStorage.getItem("token");
  const api = axios.create({
    baseURL: "http://localhost:3000/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    // 이전 대화 불러오기
    api.get(`/messages/${roomId}`).then((res) => setMessages(res.data));

    // WebSocket 연결
    ws.current = new WebSocket("ws://localhost:3000");
    ws.current.onopen = () => {
      ws.current.send(JSON.stringify({ type: "init", userId: user.id }));
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "new_message" && data.room_id === roomId) {
        setMessages((prev) => [...prev, data.message]);
      }
    };

    return () => {
      ws.current.close();
    };
  }, [roomId]);

  const sendMessage = () => {
    if (!input.trim()) return;
    ws.current.send(
      JSON.stringify({
        type: "message",
        room_id: roomId,
        sender_id: user.id,
        content: input,
      })
    );
    setMessages((prev) => [...prev, { sender_id: user.id, content: input }]);
    setInput("");
  };

  return (
    <div className="chat-window">
      <div className="messages">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`message ${
              msg.sender_id === user.id ? "mine" : "other"
            }`}
          >
            <div
              dangerouslySetInnerHTML={{ __html: msg.content }} // 이모티콘과 파일 링크 표시
            />
          </div>
        ))}
      </div>

      <div className="chat-input">
        {/* 이모티콘 선택 */}
        <EmojiPicker
          onSelect={(src) => {
            ws.current.send(
              JSON.stringify({
                type: "message",
                room_id: roomId,
                sender_id: user.id,
                content: `<img src="${src}" alt="emoji" style="width:40px" />`, // 이모티콘 메시지
              })
            );
          }}
        />

        {/* 파일 업로드 */}
        <FileUpload
          onUpload={(url) => {
            ws.current.send(
              JSON.stringify({
                type: "message",
                room_id: roomId,
                sender_id: user.id,
                content: `<a href="${url}" target="_blank">📁 파일 보기</a>`, // 파일 링크 메시지
              })
            );
          }}
        />

        {/* 메시지 입력 */}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="메시지를 입력하세요"
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage}>전송</button>
      </div>
    </div>
  );
}
