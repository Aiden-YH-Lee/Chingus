import { useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom';
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import Navbar from './components/Navbar'
import LandingPage from './components/LandingPage';
import Login from './components/Login';
import Signup from './components/Signup';
import ActivityFeed from './components/ActivityFeed';
import Profile from './components/Profile';
import Searches from './components/Searches';
import Friends from './components/Friends';
import Chat from './components/Chat';


function App() {

  return (
    <>
      <Navbar />
      <div>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/:username/feed" element={<ActivityFeed />} />
          <Route path="/:username/profile" element={<Profile />} />
          <Route path="/:username/friends" element={<Friends />} />
          <Route path="/:username/searches" element={<Searches />} />
          <Route path="/:username/chat" element={<Chat />} />
        </Routes>
      </div>
    </>
  )
}

export default App
