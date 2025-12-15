import React from 'react';
import { useLocalParticipant, TrackToggle } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faMicrophone, 
  faMicrophoneSlash, 
  faVideo, 
  faVideoSlash, 
  faDesktop, 
  faPhoneSlash 
} from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '../../context/ThemeContext';

function ControlsBar({ room, onLeave }) {
  const { localParticipant } = useLocalParticipant();
  const { isDarkMode } = useTheme();

  if (!room || !localParticipant) return null;

  // Helper styles
  const barBg = isDarkMode ? 'bg-gray-800 border-t border-gray-700' : 'bg-white border-t border-gray-200 shadow-lg';
  const btnBase = "p-3 rounded-full flex items-center justify-center transition-all duration-200 mx-2";
  const btnActive = isDarkMode ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-100 hover:bg-gray-200 text-gray-700";
  const btnDanger = "bg-red-600 hover:bg-red-700 text-white shadow-md hover:shadow-lg scale-110";

  return (
    <div className={`h-20 w-full flex items-center justify-center ${barBg} z-50 relative`}>
      
      {/* 1. Microphone Toggle */}
      <div className="tooltip" data-tip="Toggle Microphone">
        <TrackToggle source={Track.Source.Microphone} showIcon={false}>
          {(enabled) => (
            <div className={`${btnBase} ${enabled ? btnActive : 'bg-red-100 text-red-600'}`}>
              <FontAwesomeIcon icon={enabled ? faMicrophone : faMicrophoneSlash} size="lg" />
            </div>
          )}
        </TrackToggle>
      </div>

      {/* 2. Camera Toggle (Optional - kept for completeness but disabled in room settings) */}
      <div className="tooltip" data-tip="Toggle Camera">
        <TrackToggle source={Track.Source.Camera} showIcon={false}>
          {(enabled) => (
            <div className={`${btnBase} ${enabled ? btnActive : 'bg-red-100 text-red-600'}`}>
              <FontAwesomeIcon icon={enabled ? faVideo : faVideoSlash} size="lg" />
            </div>
          )}
        </TrackToggle>
      </div>

      {/* 3. Screen Share Toggle */}
      <div className="tooltip" data-tip="Share Screen">
        <TrackToggle source={Track.Source.ScreenShare} showIcon={false}>
          {(enabled) => (
            <div className={`${btnBase} ${enabled ? 'bg-green-100 text-green-600' : btnActive}`}>
              <FontAwesomeIcon icon={faDesktop} size="lg" />
            </div>
          )}
        </TrackToggle>
      </div>

      <div className="w-px h-8 bg-gray-300 mx-4"></div>

      {/* 4. END CALL BUTTON (CRITICAL FIX) */}
      <button 
        onClick={onLeave} // <--- Creates the link to the Room.jsx logic
        className={`${btnBase} ${btnDanger}`}
        title="End Call"
      >
        <FontAwesomeIcon icon={faPhoneSlash} size="lg" />
      </button>

    </div>
  );
}
export default ControlsBar;
