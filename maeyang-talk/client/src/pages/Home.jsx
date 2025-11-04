import React from 'react';
import SideMenu from '../components/SideMenu';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import '../styles/layout.css';

export default function Home() {
  return (
    <div className="app-layout">
      <SideMenu />
      <ChatList />
      <ChatWindow />
    </div>
  );
}
