import React, { useState, useEffect } from 'react';
import { useLocalParticipant } from '@livekit/components-react'; // <--- NEW IMPORT
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faExpand, 
  faCompress, 
  faUsers, 
  faArrowRightFromBracket,
  faChalkboardUser,
  faMicrophone,       // <--- NEW ICON
  faMicrophoneSlash   // <--- NEW ICON
} from '@fortawesome/free-solid-svg-icons';

const RoomHeader = ({ 
  roomName, 
  participantCount, 
  onLeave, 
  user,
  isFullScreen, 
  onToggleFullScreen 
}) => {
  
  // --- LIVEKIT AUDIO HOOK ---
  const { localParticipant } = useLocalParticipant();
  const [isMuted, setIsMuted] = useState(false);

  // Sync state with LiveKit
  useEffect(() => {
    if (!localParticipant) return;
    setIsMuted(!localParticipant.isMicrophoneEnabled);

    const handleMuteChange = () => {
       setIsMuted(!localParticipant.isMicrophoneEnabled);
    };
    
    // Listen for changes (e.g., if browser blocks mic)
    localParticipant.on('trackMuted', handleMuteChange);
    localParticipant.on('trackUnmuted', handleMuteChange);
    localParticipant.on('localTrackPublished', handleMuteChange);
    localParticipant.on('localTrackUnpublished', handleMuteChange);

    return () => {
      localParticipant.off('trackMuted', handleMuteChange);
      localParticipant.off('trackUnmuted', handleMuteChange);
      localParticipant.off('localTrackPublished', handleMuteChange);
      localParticipant.off('localTrackUnpublished', handleMuteChange);
    };
  }, [localParticipant]);

  const toggleAudio = async () => {
    if (!localParticipant) return;
    const currentEnabled = localParticipant.isMicrophoneEnabled;
    await localParticipant.setMicrophoneEnabled(!currentEnabled);
    setIsMuted(currentEnabled); // Update UI immediately
  };

  // --- FULL SCREEN TOGGLE ---
  const handleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((e) => console.error(e));
      if (onToggleFullScreen) onToggleFullScreen(true);
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      if (onToggleFullScreen) onToggleFullScreen(false);
    }
  };

  return (
    <div className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm z-50">
      
      {/* 1. LEFT: Room Info */}
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
          <FontAwesomeIcon icon={faChalkboardUser} className="text-lg"/>
        </div>
        <div>
          <h2 className="font-bold text-gray-800 text-lg leading-tight">
            {roomName || 'Untitled Class'}
          </h2>
          <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
             <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full flex items-center gap-1">
               <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div> Live
             </span>
             <span>•</span>
             <span className="flex items-center gap-1">
               <FontAwesomeIcon icon={faUsers} /> {participantCount} Present
             </span>
          </div>
        </div>
      </div>

      {/* 2. RIGHT: Actions */}
      <div className="flex items-center gap-3">
        
        {/* --- MIC BUTTON (NEW) --- */}
        <button 
          onClick={toggleAudio}
          className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
            isMuted 
              ? 'bg-red-100 text-red-600 hover:bg-red-200' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
          title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
        >
          <FontAwesomeIcon icon={isMuted ? faMicrophoneSlash : faMicrophone} />
        </button>

        <div className="h-8 w-px bg-gray-200 mx-1"></div>

        {/* Full Screen Toggle */}
        <button 
          onClick={handleFullScreen}
          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
          title={isFullScreen ? "Exit Full Screen" : "Enter Full Screen"}
        >
          <FontAwesomeIcon icon={isFullScreen ? faCompress : faExpand} size="lg" />
        </button>

        {/* User Badge */}
        <div className="flex items-center gap-2 mr-2 ml-1">
            <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-700 leading-none">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
            <div className="w-9 h-9 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold border border-gray-300">
                {user?.name?.charAt(0).toUpperCase()}
            </div>
        </div>

        {/* Leave Button */}
        <button 
          onClick={onLeave}
          className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 border border-red-100"
        >
          <FontAwesomeIcon icon={faArrowRightFromBracket} />
          Leave
        </button>
      </div>
    </div>
  );
};

export default RoomHeader;