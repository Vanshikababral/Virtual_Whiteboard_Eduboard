// src/components/room/VideoGrid.jsx
import { useTracks, ParticipantTile, GridLayout } from '@livekit/components-react';
import { Track } from 'livekit-client';

export default function VideoGrid() {
  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: true },
  ]);

  // Calculate grid columns based on participant count
  const participantCount = tracks.length;
  let gridCols = 'grid-cols-1';
  
  if (participantCount === 2) gridCols = 'grid-cols-2';
  else if (participantCount === 3 || participantCount === 4) gridCols = 'grid-cols-2';
  else if (participantCount > 4) gridCols = 'grid-cols-3';

  if (participantCount === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        <div className="text-center">
          <div className="text-5xl mb-4">📹</div>
          <h3 className="text-xl mb-2">Camera is off</h3>
          <p className="text-gray-400">Turn on your camera to see yourself here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full p-4 overflow-auto">
      <GridLayout
        tracks={tracks}
        className={`h-full gap-4 ${gridCols}`}
      >
        <ParticipantTile 
          className="bg-gray-800 rounded-xl overflow-hidden border-2 border-transparent hover:border-blue-500 transition-all"
        />
      </GridLayout>
      
      {/* Focus Speaker Mode (Optional) */}
      {participantCount > 4 && (
        <div className="mt-4 text-center text-gray-400 text-sm">
          Scroll to see more participants • {participantCount} total
        </div>
      )}
    </div>
  );
}