import React from 'react';
import { FaUserFriends, FaCog, FaMoon, FaSun } from 'react-icons/fa';
import ThemeSwitcher from './ThemeSwitcher';
import '../styles/layout.css';

export default function SideMenu() {
  return (
    <aside className="side-menu">
      <div className="menu-top">
        <h2 className="logo">🐱</h2>
      </div>
      <div className="menu-items">
        <button>친구</button>
        <button>초대</button>
        <button>설정</button>
      </div>
      <div className="menu-bottom">
        <ThemeSwitcher />
      </div>
    </aside>
  );
}
