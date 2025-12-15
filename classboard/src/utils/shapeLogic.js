export const drawShape = (ctx, type, style, startX, startY, endX, endY, color, lineWidth, isFilled) => {
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.fillStyle = color;
  
  // 1. Reset generic dash (important!)
  ctx.setLineDash([]); 

  const width = endX - startX;
  const height = endY - startY;

  // --- LINE LOGIC (Handled separately to fix the Dotted bug) ---
  if (type === 'line') {
      drawLineVariant(ctx, style, startX, startY, endX, endY, color, lineWidth);
      return; // Exit here because drawLineVariant handles its own stroking
  }

  // --- STANDARD SHAPES ---
  switch (type) {
    case 'rectangle':
      ctx.rect(startX, startY, width, height);
      break;

    case 'square':
      const side = Math.max(Math.abs(width), Math.abs(height));
      const squareW = width < 0 ? -side : side;
      const squareH = height < 0 ? -side : side;
      ctx.rect(startX, startY, squareW, squareH);
      break;

    case 'circle':
      const radius = Math.sqrt(Math.pow(width, 2) + Math.pow(height, 2));
      ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
      break;

    case 'oval':
      const centerX = startX + width / 2;
      const centerY = startY + height / 2;
      ctx.ellipse(centerX, centerY, Math.abs(width / 2), Math.abs(height / 2), 0, 0, 2 * Math.PI);
      break;

    case 'triangle':
      ctx.moveTo(startX + width / 2, startY); 
      ctx.lineTo(startX, startY + height);    
      ctx.lineTo(startX + width, startY + height);
      ctx.closePath();
      break;

    case 'parallelogram':
      const skew = width * 0.2;
      ctx.moveTo(startX + skew, startY);
      ctx.lineTo(startX + width, startY);
      ctx.lineTo(startX + width - skew, startY + height);
      ctx.lineTo(startX, startY + height);
      ctx.closePath();
      break;

    case 'pentagon':
      const pentCenter = { x: startX + width / 2, y: startY + height / 2 };
      const pentRad = Math.min(Math.abs(width), Math.abs(height)) / 2;
      for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
        const px = pentCenter.x + pentRad * Math.cos(angle);
        const py = pentCenter.y + pentRad * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
  }

  // Finalize Standard Shapes
  if (isFilled) {
    ctx.fill();
  }
  ctx.stroke();
};

// --- HELPER FOR LINE VARIANTS ---
const drawLineVariant = (ctx, style, startX, startY, endX, endY, color, lineWidth) => {
  const dx = endX - startX;
  const dy = endY - startY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);

  ctx.save(); // Save context state
  
  // Move to start point and rotate to align with the line
  ctx.translate(startX, startY);
  ctx.rotate(angle);

  // Apply Line Styles
  ctx.beginPath();
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = color;

  switch (style) {
    case 'dotted':
      // FIX: Apply dash here, before stroke
      ctx.setLineDash([lineWidth, lineWidth * 2]); // Dot size matches line width
      ctx.lineCap = 'round'; // Round dots look better
      ctx.moveTo(0, 0);
      ctx.lineTo(distance, 0);
      break;

    case 'arrow':
      ctx.setLineDash([]); // Ensure solid line
      ctx.moveTo(0, 0);
      ctx.lineTo(distance, 0);
      
      // Arrowhead logic
      const headLen = Math.max(15, lineWidth * 3); 
      ctx.moveTo(distance, 0);
      ctx.lineTo(distance - headLen, -headLen / 2);
      ctx.moveTo(distance, 0);
      ctx.lineTo(distance - headLen, headLen / 2);
      break;

    case 'wavy':
      ctx.setLineDash([]); 
      const freq = 20;
      const amp = 10;
      ctx.moveTo(0, 0);
      for (let i = 0; i <= distance; i += 5) {
        const y = Math.sin(i / freq * Math.PI) * amp;
        ctx.lineTo(i, y);
      }
      break;

    case 'zigzag':
      ctx.setLineDash([]);
      const zzSize = 10;
      ctx.moveTo(0, 0);
      for (let i = 0; i <= distance; i += zzSize) {
        const y = (i / zzSize) % 2 === 0 ? -zzSize : zzSize;
        ctx.lineTo(i, y);
      }
      break;

    case 'simple':
    default:
      ctx.setLineDash([]);
      ctx.moveTo(0, 0);
      ctx.lineTo(distance, 0);
      break;
  }

  // FIX: Stroke MUST happen inside save/restore to keep the transforms/dashes
  ctx.stroke(); 
  
  ctx.restore(); // Restore context (removes rotation and dashes for next tool)
};