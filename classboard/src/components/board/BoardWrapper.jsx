import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faComments, faUsers } from '@fortawesome/free-solid-svg-icons';

// Hooks & Components
import { useWhiteboard } from '../../hooks/useWhiteboard';
import Sidebar from './Sidebar';
import PropertiesBar from './PropertiesBar';
import Canvas from './Canvas';
import TextEditor from './TextEditor';
import ImageEditor from './ImageEditor';

// Panels
import ChatPanel from '../room/ChatPanel'; 
import ParticipantList from '../room/ParticipantList.jsx'; 

const BoardWrapper = ({ socket, user }) => {
  const { code } = useParams(); 
  const fileInputRef = useRef(null);

  // --- 1. LOCAL UI STATE ---
  const [background, setBackground] = useState('plain');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [chatMessages, setChatMessages] = useState([]); 

  // --- 2. PERMISSION LOGIC ---
  const isTeacher = user?.role === 'teacher';
  const [isAllowed, setIsAllowed] = useState(isTeacher);

  useEffect(() => {
    if (!socket) return;
    const handlePermissionChange = (allowed) => {
      if (!isTeacher) setIsAllowed(allowed);
    };
    socket.on('room-permission-change', handlePermissionChange);
    return () => socket.off('room-permission-change', handlePermissionChange);
  }, [socket, isTeacher]);

  // --- 3. CHAT LISTENER ---
  useEffect(() => {
    if (!socket) return;
    const handleChat = (msg) => {
        setChatMessages(prev => [...prev, msg]);
        if (!isChatOpen) setHasNewMessage(true);
    };
    socket.on('chat-message', handleChat);
    return () => socket.off('chat-message', handleChat);
  }, [socket, isChatOpen]);

  // Handle Teacher Lock
  const handleTeacherToggle = (shouldUnlock) => {
    if (isTeacher && socket) {
      socket.emit('toggle-permission', shouldUnlock);
    }
  };

  // --- 4. WHITEBOARD HOOK ---
  const {
    canvasRef, tool, setTool, color, setColor, lineWidth, setLineWidth,
    fontOptions, setFontOptions, isFilled, setIsFilled, zoom, setZoom,
    startDrawing, draw, stopDrawing, undo, redo,
    clearBoard, handleImageUpload, downloadBoard, drawRemote,
    textInput, setTextInput, finalizeText, cancelText,
    pendingImage, setPendingImage, finalizeImage
  } = useWhiteboard(socket);

  // Listen for remote drawing
  useEffect(() => {
    if (!socket) return;
    socket.on('drawing', (data) => drawRemote(data));
    return () => socket.off('drawing');
  }, [socket, drawRemote]);

  // Helper: Are any panels open?
  const isAnyPanelOpen = isChatOpen || isParticipantsOpen;

  return (
    <div className="bg-gray-100 relative overflow-hidden" style={{ display: 'flex', flexDirection: 'row', height: '100%', width: '100%' }}>
      
      {/* SIDEBAR */}
      {isAllowed ? (
        <div style={{ flexShrink: 0 }}>
          <Sidebar 
             tool={tool} setTool={setTool} 
             triggerFileUpload={() => fileInputRef.current.click()}
             download={downloadBoard} clear={clearBoard} undo={undo} redo={redo}
             background={background} setBackground={setBackground}
             isTeacher={isTeacher} 
             onToggleAccess={handleTeacherToggle}
          />
        </div>
      ) : (
        <div className="absolute top-4 left-4 z-50 bg-gray-800 text-white px-3 py-1 rounded-full text-xs opacity-90 flex items-center gap-2 pointer-events-none shadow-lg">
           <FontAwesomeIcon icon={faLock} /> Teacher has locked the board
        </div>
      )}

      <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', position: 'relative' }}>
        
        {/* PROPERTIES BAR */}
        {isAllowed && (
          <div style={{ flexShrink: 0 }}>
            <PropertiesBar 
               tool={tool} setTool={setTool}
               color={color} setColor={setColor}
               lineWidth={lineWidth} setLineWidth={setLineWidth}
               fontOptions={fontOptions} setFontOptions={setFontOptions}
               isFilled={isFilled} setIsFilled={setIsFilled}
               undo={undo} redo={redo}
            />
          </div>
        )}

        {/* CANVAS */}
        <div className={`flex-1 overflow-auto bg-gray-200 relative ${isAllowed && tool.type !== 'select' ? 'cursor-crosshair' : 'cursor-default'}`}>
           <Canvas 
              canvasRef={canvasRef} zoom={zoom}
              startDrawing={isAllowed ? startDrawing : () => {}} 
              draw={isAllowed ? draw : () => {}} 
              stopDrawing={isAllowed ? stopDrawing : () => {}}
              background={background}
           />
           
           {/* Overlays */}
           {isAllowed && textInput.isVisible && (
             <TextEditor textInput={textInput} setTextInput={setTextInput} onConfirm={finalizeText} onCancel={cancelText} />
           )}
           {isAllowed && pendingImage && (
             <ImageEditor pendingImage={pendingImage} setPendingImage={setPendingImage} onConfirm={finalizeImage} />
           )}

           {/* SLIDING PANELS */}
           <ChatPanel 
             messages={chatMessages}
             user={user}
             isConnected={!!socket}
             isOpen={isChatOpen}
             onClose={() => setIsChatOpen(false)}
             onSendMessage={(text) => socket.emit('chat-message', { text, room: code })}
           />
           <ParticipantList 
              isOpen={isParticipantsOpen}
              onClose={() => setIsParticipantsOpen(false)}
           />

           {/* --- FLOATING CONTROLS (All in Bottom Right) --- */}
           {/* Everything is hidden if a panel is open to prevent overlap */}
           {!isAnyPanelOpen && (
             <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
                
                {/* 1. Zoom Controls (Stacked on top) */}
                <div className="bg-white shadow-md border rounded-lg flex flex-col overflow-hidden mb-2">
                  <button onClick={() => setZoom(z => Math.min(200, z+10))} className="p-2 hover:bg-gray-50 border-b">+</button>
                  <span className="text-xs py-1 text-center font-mono w-10">{zoom}%</span>
                  <button onClick={() => setZoom(z => Math.max(10, z-10))} className="p-2 hover:bg-gray-50 border-t">-</button>
                </div>

                {/* 2. Participants Toggle */}
                <button 
                  onClick={() => {
                    setIsParticipantsOpen(true);
                    setIsChatOpen(false); 
                  }}
                  className="w-12 h-12 rounded-full shadow-lg bg-white text-gray-600 hover:bg-gray-50 transition-all flex items-center justify-center"
                  title="Participants"
                >
                  <FontAwesomeIcon icon={faUsers} size="lg"/>
                </button>

                {/* 3. Chat Toggle */}
                <button 
                  onClick={() => {
                    setIsChatOpen(true);
                    setIsParticipantsOpen(false); 
                    setHasNewMessage(false); 
                  }}
                  className="w-12 h-12 rounded-full shadow-lg bg-blue-600 text-white hover:bg-blue-700 transition-all relative flex items-center justify-center"
                  title="Chat"
                >
                  <FontAwesomeIcon icon={faComments} size="lg"/>
                  {!isChatOpen && hasNewMessage && (
                    <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 border-2 border-white rounded-full animate-pulse"></span>
                  )}
                </button>
             </div>
           )}

        </div>
      </div>
    </div>
  );
};

export default BoardWrapper;