import { useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

export default function useRoomSocket(roomCode, boardId, user) {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  const sendMessage = useCallback((text) => {
    if (socket && isConnected && text.trim() && boardId) {
      const messageData = {
        text: text,
        timestamp: new Date().toISOString(),
        boardId: boardId 
      };
      socket.emit('chat-message', messageData);
      
      setMessages(prev => [...prev, { 
        text: text, 
        user: user?.name || 'You', 
        timestamp: messageData.timestamp,
        pending: true 
      }]);
    }
  }, [socket, isConnected, boardId, user]);

  useEffect(() => {
    if (!roomCode || !boardId || !user) return;

    const newSocket = io('http://localhost:5000', {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      auth: { token: null } 
    });

    newSocket.on('connect', () => {
      console.log('✅ Connected to socket server');
      setIsConnected(true);
      newSocket.emit('join-board', { 
        boardId: boardId,
        userName: user.name 
      }); 
      toast.success('Joined collaboration session');
    });

    newSocket.on('chat-message', (data) => {
      setMessages(prev => {
        const filtered = prev.filter(msg => !msg.pending || msg.text !== data.message);
        return [...filtered, {
            text: data.message,
            user: data.userName,
            timestamp: data.timestamp
        }];
      });
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [roomCode, boardId, user?._id]); 

  return { socket, messages, sendMessage, isConnected };
}


