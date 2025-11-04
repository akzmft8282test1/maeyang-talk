import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function ProfileCard() {
  const [profile, setProfile] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const api = axios.create({
      baseURL: 'http://localhost:3000/api',
      headers: { Authorization: `Bearer ${token}` },
    });
    api.get('/profile/me').then(res => setProfile(res.data));
  }, []);

  if (!profile) return <p>로딩 중...</p>;

  return (
    <div className="profile-card">
      <img src={profile.avatar_url || '/default-avatar.png'} alt="avatar" />
      <h3>{profile.username}</h3>
      <p>{profile.phone_number}</p>
      {profile.birthday && (
        <p>🎂 생일: {new Date(profile.birthday).toLocaleDateString()}</p>
      )}
    </div>
  );
}
