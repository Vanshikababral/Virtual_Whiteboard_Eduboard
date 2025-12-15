import { useState, useRef, useEffect } from 'react';

export default function ChatPanel({ 
  messages, 
  onSendMessage, 
  user, 
  isConnected, 
  isOpen, 
  onClose
}) {
  const [message, setMessage] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && isConnected) {
      onSendMessage(message);
      setMessage('');
    }
  };

  const isDarkMode = false; 

  const panelBg = isDarkMode ? 'bg-gray-800 border-l border-gray-700' : 'bg-white border-l border-gray-200';
  const headerBg = isDarkMode ? 'bg-gray-800 border-b border-gray-700' : 'bg-gray-50 border-b border-gray-200';
  const inputBg = isDarkMode ? 'bg-gray-700 text-white placeholder-gray-400' : 'bg-gray-100 text-gray-900 placeholder-gray-500';
  const textPrimary = isDarkMode ? 'text-white' : 'text-gray-800';
  const textSecondary = isDarkMode ? 'text-gray-400' : 'text-gray-500';

  return (
    <div 
      // FIX IS HERE: changed 'inset-y-0' to 'bottom-0 top-16'
      className={`fixed bottom-0 top-16 right-0 w-80 z-40 transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col ${panelBg} ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
    >
      {/* 1. HEADER */}
      <div className={`p-4 flex justify-between items-center ${headerBg}`}>
        <div>
          <h3 className={`font-bold text-lg ${textPrimary}`}>Class Chat</h3>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
            <span className="text-xs text-gray-400">
              {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>
        
        <button 
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>

      {/* 2. MESSAGES AREA */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-50">
            <div className="text-5xl mb-4 grayscale">💬</div>
            <h3 className={`text-lg font-medium ${textSecondary}`}>No messages yet</h3>
            <p className={`text-sm text-center px-6 ${textSecondary}`}>Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <ChatMessage 
              key={index} 
              message={msg} 
              isOwn={msg.user === user?.name || msg.userId === user?._id || msg.userName === user?.name} 
              isDarkMode={isDarkMode}
            />
          ))
        )}
        <div ref={chatEndRef} />
      </div>

      {/* 3. INPUT AREA */}
      <form onSubmit={handleSubmit} className={`p-3 border-t ${isDarkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
        <div className="relative flex items-center gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            className={`w-full pl-4 pr-10 py-3 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${inputBg}`}
            disabled={!isConnected}
          />
          <button
            type="submit"
            disabled={!message.trim() || !isConnected}
            className={`absolute right-2 p-2 rounded-full transition-colors ${
              !message.trim() 
                ? 'text-gray-400 cursor-not-allowed' 
                : 'text-blue-500 hover:bg-blue-50'
            }`}
          >
            <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path></svg>
          </button>
        </div>
      </form>
    </div>
  );
}

function ChatMessage({ message, isOwn, isDarkMode }) {
  const bubbleClass = isOwn 
    ? 'bg-blue-600 text-white rounded-br-sm' 
    : isDarkMode 
      ? 'bg-gray-700 text-gray-100 rounded-bl-sm border border-gray-600' 
      : 'bg-white text-gray-800 rounded-bl-sm border border-gray-200 shadow-sm';

  const senderName = message.userName || message.user || 'Unknown';

  return (
    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
      {!isOwn && (
        <span className="text-xs text-gray-500 ml-1 mb-1">{senderName}</span>
      )}
      <div className={`max-w-[85%] px-4 py-2 rounded-2xl text-sm break-words ${bubbleClass}`}>
        <p className="leading-relaxed">{message.text || message.message}</p>
      </div>
      <span className="text-[10px] text-gray-400 mt-1 mx-1">
        {new Date(message.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
  );
}