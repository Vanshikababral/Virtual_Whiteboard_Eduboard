import React, { useState, useRef, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faTrash, faArrowsUpDownLeftRight } from '@fortawesome/free-solid-svg-icons';

const ImageEditor = ({ pendingImage, setPendingImage, onConfirm }) => {
  const [rect, setRect] = useState({ 
    x: 100, y: 100, 
    width: 200, height: 200 
  });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Init size based on loaded image
  useEffect(() => {
    if (pendingImage.imgElement) {
      const aspectRatio = pendingImage.imgElement.width / pendingImage.imgElement.height;
      setRect({ 
        x: 100, y: 100, 
        width: 300, height: 300 / aspectRatio 
      });
    }
  }, [pendingImage]);

  // --- MOUSE HANDLERS ---
  const handleMouseDown = (e, type) => {
    e.stopPropagation();
    e.preventDefault();
    if (type === 'move') setIsDragging(true);
    if (type === 'resize') setIsResizing(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      setRect(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      dragStart.current = { x: e.clientX, y: e.clientY };
    }
    if (isResizing) {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      setRect(prev => ({ 
        ...prev, 
        width: Math.max(50, prev.width + dx), 
        height: Math.max(50, prev.height + dy) 
      }));
      dragStart.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
  };

  // Attach global mouse listeners when dragging
  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing]);

  const handleConfirm = () => {
    onConfirm(pendingImage.imgElement, rect.x, rect.y, rect.width, rect.height);
  };

  const handleCancel = () => {
    setPendingImage(null);
  };

  return (
    <div 
      className="absolute border-2 border-blue-500 z-50 group"
      style={{ 
        left: rect.x, top: rect.y, 
        width: rect.width, height: rect.height,
        cursor: isDragging ? 'grabbing' : 'grab'
      }}
      onMouseDown={(e) => handleMouseDown(e, 'move')}
    >
      {/* 1. THE IMAGE */}
      <img 
        src={pendingImage.src} 
        alt="Upload" 
        className="w-full h-full object-contain pointer-events-none"
      />

      {/* 2. ACTIONS HEADER */}
      <div className="absolute -top-12 left-0 flex gap-2 bg-white p-1 rounded shadow-lg border">
        <button onClick={handleConfirm} className="p-2 text-green-600 hover:bg-green-50 rounded" title="Place Image">
          <FontAwesomeIcon icon={faCheck} />
        </button>
        <button onClick={handleCancel} className="p-2 text-red-600 hover:bg-red-50 rounded" title="Discard">
          <FontAwesomeIcon icon={faTrash} />
        </button>
        <div className="w-px bg-gray-200 mx-1"></div>
        <div className="p-2 text-gray-400 cursor-grab">
          <FontAwesomeIcon icon={faArrowsUpDownLeftRight} />
        </div>
      </div>

      {/* 3. RESIZE HANDLE (Bottom Right) */}
      <div 
        className="absolute -bottom-2 -right-2 w-6 h-6 bg-blue-500 rounded-full cursor-nwse-resize border-2 border-white shadow hover:scale-110 transition-transform"
        onMouseDown={(e) => handleMouseDown(e, 'resize')}
      ></div>
    </div>
  );
};

export default ImageEditor;