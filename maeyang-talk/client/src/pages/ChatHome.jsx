import React, { useEffect, useState, useRef } from "react";
import "../styles/chat.css";

export default function ChatHome() {
  const [ws, setWs] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [userName, setUserName] = useState("나");
  const [roomId, setRoomId] = useState("room1");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:3000/ws");
    socket.onopen = () => {
      console.log("✅ WebSocket 연결됨");
      socket.send(JSON.stringify({ type: "join", roomId, user: userName }));
    };
    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prev) => [...prev, data]);
    };
    socket.onclose = () => console.log("❌ WebSocket 연결 종료");
    setWs(socket);

    return () => socket.close();
  }, [roomId, userName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    ws.send(
      JSON.stringify({ type: "message", roomId, user: userName, message })
    );
    setMessage("");
  };

  return (
    <div className="chat-layout">
      <aside className="chat-sidebar">
        <h2>친구 목록</h2>
        <ul>
          <li
            onClick={() => setRoomId("room1")}
            className={roomId === "room1" ? "active" : ""}
          >
            🐤 기본방
          </li>
          <li
            onClick={() => setRoomId("room2")}
            className={roomId === "room2" ? "active" : ""}
          >
            🌸 소개방
          </li>
        </ul>
      </aside>

      <main className="chat-main">
        <header className="chat-header">
          <h2>{roomId === "room1" ? "🐤 기본방" : "🌸 소개방"}</h2>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/login";
            }}
          >
            로그아웃
          </button>
        </header>

        <div className="chat-messages">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`msg ${msg.user === userName ? "mine" : "other"}`}
            >
              {msg.type === "system" ? (
                <p className="system">{msg.message}</p>
              ) : (
                <>
                  <span className="sender">{msg.user}</span>
                  <p>{msg.message}</p>
                  <span className="time">{msg.time}</span>
                </>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input" onSubmit={sendMessage}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="메시지를 입력하세요..."
          />
          <button type="submit">전송</button>
        </form>
      </main>
    </div>
  );
}
