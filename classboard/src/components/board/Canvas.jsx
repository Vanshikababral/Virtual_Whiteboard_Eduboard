import React from 'react';

const Canvas = ({ canvasRef, zoom, startDrawing, draw, stopDrawing, background }) => {
  
  // Helper to generate the background style
  const getBackgroundStyle = () => {
    const base = {
      transform: `scale(${zoom / 100})`, 
      transformOrigin: 'top left',
      backgroundColor: 'white'
    };

    switch (background) {
      case 'grid':
        return {
          ...base,
          backgroundImage: 'linear-gradient(#e5e7eb 1px, transparent 1px), linear-gradient(90deg, #e5e7eb 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        };
      case 'dotted':
        return {
          ...base,
          backgroundImage: 'radial-gradient(#9ca3af 1px, transparent 1px)',
          backgroundSize: '20px 20px'
        };
      case 'ruled':
        return {
          ...base,
          backgroundImage: 'repeating-linear-gradient(transparent, transparent 29px, #e5e7eb 30px)',
          backgroundSize: '100% 30px'
        };
      case 'plain':
      default:
        return base;
    }
  };

  return (
    <canvas
      ref={canvasRef}
      width={1920}
      height={1080}
      className="shadow-lg m-4"
      // Apply the dynamic style here
      style={getBackgroundStyle()} 
      onMouseDown={startDrawing}
      onMouseMove={draw}
      onMouseUp={stopDrawing}
      onMouseLeave={stopDrawing}
    />
  );
};

export default Canvas;