export const getPointerPos = (e, canvas, zoom) => {
  const rect = canvas.getBoundingClientRect();
  const scale = zoom / 100;
  return {
    x: (e.clientX - rect.left) / scale,
    y: (e.clientY - rect.top) / scale
  };
};

export const applyToolStyle = (ctx, tool, color, lineWidth) => {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
  ctx.setLineDash([]);

  // ERASER LOGIC
  if (tool.type === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = lineWidth; 
    return;
  } 
  
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;

  // PENCIL TEXTURES
  if (tool.type === 'pencil') {
    if (tool.style === 'sketch') {
      ctx.shadowBlur = 1;
      ctx.shadowColor = color;
    } else if (tool.style === 'crayon') {
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = lineWidth * 1.5;
      ctx.shadowBlur = 2;
      ctx.shadowColor = color;
    } else if (tool.style === 'marker') {
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = lineWidth * 3;
      ctx.lineCap = 'square';
    }
  } 
  // LINE STYLES
  else if (tool.type === 'line') {
      if (tool.style === 'dotted') ctx.setLineDash([5, 10]);
      if (tool.style === 'dashed') ctx.setLineDash([15, 15]);
  }
};

export const drawShape = (ctx, type, x0, y0, x1, y1, isFilled) => {
  const w = x1 - x0;
  const h = y1 - y0;
  ctx.beginPath();

  if (type === 'rectangle') {
    isFilled ? ctx.fillRect(x0, y0, w, h) : ctx.strokeRect(x0, y0, w, h);
  } else if (type === 'circle') {
    const r = Math.sqrt(w*w + h*h);
    ctx.arc(x0, y0, r, 0, 2 * Math.PI);
    isFilled ? ctx.fill() : ctx.stroke();
  } else if (type === 'triangle') {
    ctx.moveTo(x0 + w/2, y0);
    ctx.lineTo(x0, y0 + h);
    ctx.lineTo(x0 + w, y0 + h);
    ctx.closePath();
    isFilled ? ctx.fill() : ctx.stroke();
  } else if (type === 'line') {
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  } else if (type === 'arrow') {
    const angle = Math.atan2(y1 - y0, x1 - x0);
    const headlen = 15;
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - headlen * Math.cos(angle - Math.PI / 6), y1 - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x1 - headlen * Math.cos(angle + Math.PI / 6), y1 - headlen * Math.sin(angle + Math.PI / 6));
    ctx.fill();
  }
};