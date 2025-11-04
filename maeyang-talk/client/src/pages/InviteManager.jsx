import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function InviteManager() {
  const [invites, setInvites] = useState([]);
  const [newInvite, setNewInvite] = useState({ room_id: '', invitee_email: '' });
  const [rooms, setRooms] = useState([]);

  const token = localStorage.getItem('token');
  const api = axios.create({
    baseURL: 'http://localhost:3000/api',
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    (async () => {
      const { data: roomList } = await api.get('/rooms');
      setRooms(roomList);
      const { data: invitesList } = await api.get('/invites');
      setInvites(invitesList);
    })();
  }, []);

  const createInvite = async () => {
    if (!newInvite.room_id || !newInvite.invitee_email) return;
    await api.post('/invites', newInvite);
    setNewInvite({ room_id: '', invitee_email: '' });
    const { data } = await api.get('/invites');
    setInvites(data);
  };

  const updateStatus = async (id, status) => {
    await api.put(`/invites/${id}`, { status });
    const { data } = await api.get('/invites');
    setInvites(data);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>초대 관리</h2>

      <div style={{ marginBottom: 20 }}>
        <select value={newInvite.room_id} onChange={(e) => setNewInvite({ ...newInvite, room_id: e.target.value })}>
          <option value="">방 선택</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
        <input
          placeholder="초대할 사용자 이메일"
          value={newInvite.invitee_email}
          onChange={(e) => setNewInvite({ ...newInvite, invitee_email: e.target.value })}
        />
        <button onClick={createInvite}>초대하기</button>
      </div>

      <table border="1" cellPadding="8">
        <thead>
          <tr>
            <th>방</th>
            <th>이메일</th>
            <th>상태</th>
            <th>조치</th>
          </tr>
        </thead>
        <tbody>
          {invites.map((inv) => (
            <tr key={inv.id}>
              <td>{inv.room_id}</td>
              <td>{inv.invitee_email}</td>
              <td>{inv.status}</td>
              <td>
                {inv.status === 'pending' && (
                  <>
                    <button onClick={() => updateStatus(inv.id, 'approved')}>승인</button>
                    <button onClick={() => updateStatus(inv.id, 'rejected')}>거절</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
