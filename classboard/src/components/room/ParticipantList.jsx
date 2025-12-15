import React from 'react';
import { useParticipants, useLocalParticipant } from '@livekit/components-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faMicrophone, 
  faMicrophoneSlash,
  faTimes 
} from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '../../context/ThemeContext';

// Renamed component to match your filename
export default function ParticipantList({ isOpen, onClose }) {
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  const { isDarkMode } = useTheme?.() || { isDarkMode: false };

  // --- STYLES ---
  const panelBg = isDarkMode ? 'bg-gray-800 border-l border-gray-700' : 'bg-white border-l border-gray-200';
  const headerBg = isDarkMode ? 'bg-gray-800 border-b border-gray-700' : 'bg-gray-50 border-b border-gray-200';
  const listBg = isDarkMode ? 'bg-gray-900' : 'bg-gray-50';
  const textPrimary = isDarkMode ? 'text-white' : 'text-gray-800';

  return (
    <div 
      className={`fixed bottom-0 top-16 right-0 w-80 z-40 transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col ${panelBg} ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
    >
      {/* 1. HEADER */}
      <div className={`p-4 flex justify-between items-center ${headerBg}`}>
        <div>
          <h3 className={`font-bold text-lg ${textPrimary}`}>Participants</h3>
          <span className="text-xs text-blue-500 font-medium bg-blue-50 px-2 py-0.5 rounded-full">
            {participants.length} Online
          </span>
        </div>
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="p-2 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      </div>

      {/* 2. LIST AREA */}
      <div className={`flex-1 overflow-y-auto p-4 ${listBg}`}>
        <div className="space-y-2">
          {participants.map((p) => (
            <ParticipantItem 
                key={p.identity} 
                participant={p} 
                isLocal={p.identity === localParticipant?.identity}
                isDarkMode={isDarkMode}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Item Component
function ParticipantItem({ participant, isLocal, isDarkMode }) {
  const isMicEnabled = participant.isMicrophoneEnabled;
  const displayName = participant.name || participant.identity; 

  const itemBaseClass = isDarkMode 
      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
      : 'bg-white border border-gray-200 hover:bg-gray-100 text-gray-900';
  
  const subTextClass = isDarkMode ? 'text-gray-400' : 'text-gray-500';

  return (
    <div className={`flex items-center justify-between p-3 rounded-lg transition-colors shadow-sm ${itemBaseClass}`}>
      <div className="flex items-center gap-3 overflow-hidden">
        {/* Avatar */}
        <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold ${isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-600'}`}>
           {displayName.charAt(0).toUpperCase()}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium truncate text-sm" title={displayName}>
              {displayName} {isLocal && <span className="opacity-70 text-xs font-normal">(You)</span>}
          </h4>
          <p className={`text-xs truncate ${subTextClass}`} title={participant.identity}>
             {participant.identity}
          </p>
        </div>
      </div>

      {/* Mic Status */}
      <div className="pl-2 flex-shrink-0">
         {!isMicEnabled ? (
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDarkMode ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-600'}`}>
                <FontAwesomeIcon icon={faMicrophoneSlash} className="text-sm" />
            </div>
         ) : (
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDarkMode ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600'}`}>
                <FontAwesomeIcon icon={faMicrophone} className="text-sm" />
            </div>
         )}
      </div>
    </div>
  );
}