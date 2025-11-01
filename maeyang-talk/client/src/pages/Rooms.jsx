import React, { useEffect, useState } from "react";
import axios from "axios";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [newRoom, setNewRoom] = useState({
    name: "",
    description: "",
    icon: "💬",
  });
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: "http://localhost:3000/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  const fetchRooms = async () => {
    const { data } = await api.get("/rooms");
    setRooms(data);
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const createRoom = async () => {
    if (!newRoom.name.trim()) return;
    await api.post("/rooms", newRoom);
    setNewRoom({ name: "", description: "", icon: "💬" });
    fetchRooms();
  };

  const showQRCode = async (id) => {
    const { data } = await api.get(`/rooms/${id}/qrcode`);
    setSelectedRoom(data.inviteUrl);
    setQrCode(data.qr);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>소개방 관리</h2>

      <div style={{ marginBottom: 20 }}>
        <input
          placeholder="방 이름"
          value={newRoom.name}
          onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
        />
        <input
          placeholder="설명"
          value={newRoom.description}
          onChange={(e) =>
            setNewRoom({ ...newRoom, description: e.target.value })
          }
        />
        <button onClick={createRoom}>방 만들기</button>
      </div>

      <ul>
        {rooms.map((r) => (
          <li key={r.id} style={{ marginBottom: 10 }}>
            <span style={{ fontSize: 20 }}>{r.icon}</span>{" "}
            <strong>{r.name}</strong> — {r.description}
            <button onClick={() => showQRCode(r.id)}>QR 보기</button>
          </li>
        ))}
      </ul>

      {qrCode && (
        <div style={{ marginTop: 20 }}>
          <h4>초대 링크</h4>
          <p>{selectedRoom}</p>
          <img src={qrCode} alt="QR Code" style={{ width: 200 }} />
        </div>
      )}
    </div>
  );
}
