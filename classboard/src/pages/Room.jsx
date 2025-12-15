import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LiveKitRoom } from '@livekit/components-react';
import '@livekit/components-styles';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext'; 

import RoomHeader from '../components/room/RoomHeader';
// REMOVED: ChatPanel and ParticipantList imports (Now handled inside BoardWrapper or removed)
import BoardWrapper from '../components/board/BoardWrapper'; 
import useRoomSocket from '../hooks/useRoomSocket';

export default function Room() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { isDarkMode } = useTheme(); 
  
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [boardId, setBoardId] = useState(null); 
  const [isConnecting, setIsConnecting] = useState(true);
  const [error, setError] = useState('');
  const [isFullScreen, setIsFullScreen] = useState(false);

  // We only need the socket object now. 
  // BoardWrapper handles the messages/chat logic internally.
  const { socket } = useRoomSocket(code, boardId, user);
  
  const handleLeave = () => {
    if (socket) socket.disconnect();
    if (room) room.disconnect();
    window.location.href = '/dashboard'; 
  };
  
  useEffect(() => {
    const initializeRoom = async () => {
      try {
        setIsConnecting(true);
        
        // 1. Get User
        const userRes = await axios.get('http://localhost:5000/api/auth/me', { withCredentials: true });
        if (!userRes.data.success) throw new Error('Please login first');
        const currentUser = { ...userRes.data.data.user, role: userRes.data.data.user.role.toLowerCase() };
        setUser(currentUser);

        // 2. Get Board ID
        const boardRes = await axios.get(`http://localhost:5000/api/boards/${code}`, { withCredentials: true });
        setBoardId(boardRes.data.data.boardId); 

        // 3. Get LiveKit Token
        const tokenRes = await axios.post('http://localhost:5000/api/livekit/token', {
            roomName: code, 
            participantName: currentUser.email, 
            identity: currentUser._id || currentUser.email
        }, { withCredentials: true });
        
        const validToken = tokenRes.data.token || tokenRes.data.data?.token || tokenRes.data;
        if (typeof validToken !== 'string') throw new Error('Invalid token received');
        
        setToken(validToken); 
        setIsConnecting(false);
      } catch (err) {
        console.error(err);
        setError(err.message);
        toast.error(err.message);
      }
    };
    initializeRoom();
  }, [code, navigate]);

  const livekitUrl = 'wss://vanshika-virtual-classboard-2025-rzdn8gx9.livekit.cloud';
  
  const mainBg = isDarkMode ? 'bg-gray-900' : 'bg-gray-50';
  const textColor = isDarkMode ? 'text-white' : 'text-gray-900';

  if (isConnecting || !token) return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">Loading...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">Error: {error}</div>;

  return (
    <LiveKitRoom 
      token={token} 
      serverUrl={livekitUrl} 
      connect={true} 
      audio={true} 
      video={false} 
      onConnected={(r) => setRoom(r)}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 9999,
        overflow: 'hidden'
      }}
      className={`flex flex-col ${mainBg} ${textColor}`} 
    >
      <div className="h-full w-full flex flex-col">
        
        {/* HEADER */}
        <div className="flex-none z-50">
           <RoomHeader 
             roomName={code} 
             participantCount={room ? room.participants.size + 1 : 0} 
             onLeave={handleLeave} 
             user={user}
             isFullScreen={isFullScreen} 
             onToggleFullScreen={() => setIsFullScreen(!isFullScreen)}
           />
        </div>
        
        {/* MAIN BOARD AREA */}
        <div className="flex-1 flex overflow-hidden relative">
           {/* This container now takes up 100% width.
              BoardWrapper handles the Floating Chat and Tools internally.
           */}
           <div className="flex-1 flex flex-col overflow-hidden relative">
              <div className="absolute inset-0 z-0">
                 {/* Pass socket to BoardWrapper so it can handle chat/drawing */}
                 <BoardWrapper socket={socket} user={user} />
              </div>
           </div>
        </div>

      </div>
    </LiveKitRoom>
  );
}