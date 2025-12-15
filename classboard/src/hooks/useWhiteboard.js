import { useState, useRef, useEffect, useCallback } from 'react';
import { getPointerPos, applyToolStyle } from '../utils/drawHelpers'; 
import { drawShape } from '../utils/shapeLogic'; 

export const useWhiteboard = (socket) => {
  const [tool, setTool] = useState({ type: 'select', style: 'normal' });
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);
  const [isFilled, setIsFilled] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [fontOptions, setFontOptions] = useState({ family: 'Arial', bold: false, italic: false });
  
  const [textInput, setTextInput] = useState({ 
    isVisible: false, x: 0, y: 0, text: '', isMenuOpen: false,
    style: { fontSize: 24, fontFamily: 'Arial', color: '#000000', backgroundColor: 'transparent', borderColor: 'transparent', borderWidth: 0, isBold: false, isItalic: false, textAlign: 'left' }
  });

  const [pendingImage, setPendingImage] = useState(null);
  const [history, setHistory] = useState([]);
  const [step, setStep] = useState(-1);

  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  const snapshot = useRef(null);

  const isShapeTool = (type) => ['rectangle', 'square', 'circle', 'oval', 'triangle', 'parallelogram', 'pentagon', 'line', 'arrow'].includes(type);

  const emitDraw = useCallback((data) => {
    if (socket) socket.emit('drawing', data);
  }, [socket]);

  // --- HISTORY LOGIC ---
  const saveHistory = useCallback(() => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL();
    const newHistory = history.slice(0, step + 1);
    newHistory.push(dataUrl);
    setHistory(newHistory);
    setStep(newHistory.length - 1);
  }, [history, step]);

  const loadCanvas = useCallback((dataUrl) => {
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      ctx.drawImage(img, 0, 0);
    };
  }, []);

  const undo = useCallback(() => {
    if (step > 0) {
      const newStep = step - 1;
      setStep(newStep);
      loadCanvas(history[newStep]);
    }
  }, [step, history, loadCanvas]);

  const redo = useCallback(() => {
    if (step < history.length - 1) {
      const newStep = step + 1;
      setStep(newStep);
      loadCanvas(history[newStep]);
    }
  }, [step, history, loadCanvas]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // --- DRAWING LOGIC ---
  const startDrawing = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (tool.type === 'text') {
        const { x, y } = getPointerPos(e, canvas, zoom);
        setTextInput({ 
          isVisible: true, x, y, text: '', isMenuOpen: false,
          style: { fontSize: 24, fontFamily: fontOptions.family, color: color, backgroundColor: 'transparent', borderColor: 'transparent', borderWidth: 0, isBold: fontOptions.bold, isItalic: fontOptions.italic, textAlign: 'left' }
        }); 
        return; 
    }

    if (tool.type === 'select') return; 

    const { x, y } = getPointerPos(e, canvas, zoom);
    const ctx = canvas.getContext('2d');
    isDrawing.current = true;
    startPos.current = { x, y };
    snapshot.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    ctx.beginPath();
    ctx.moveTo(x, y);

    // --- APPLY STYLES ---
    applyToolStyle(ctx, tool, color, lineWidth);

    // HIGHLIGHTER SPECIAL LOGIC
    if (tool.type === 'highlighter') {
        ctx.globalAlpha = 0.4; // 40% Opacity (Translucent)
        ctx.globalCompositeOperation = 'multiply'; // Blend darker over text
        ctx.lineCap = 'butt'; // Flat ends like a marker
        // FORCE THICKER STROKE: Multiplier ensures it looks like a highlighter
        ctx.lineWidth = lineWidth * 5; 
        ctx.strokeStyle = color;
    } else {
        // RESET defaults for other tools
        ctx.globalAlpha = 1.0; 
        ctx.globalCompositeOperation = 'source-over';
    }

    if (['pencil', 'eraser', 'highlighter'].includes(tool.type)) {
      ctx.lineTo(x, y);
      ctx.stroke();
      emitDraw({ 
        type: tool.type, 
        style: tool.style, 
        x0: x, y0: y, x1: x, y1: y, 
        color, 
        // Send the ACTUAL used width to socket so others see thick line
        width: tool.type === 'highlighter' ? lineWidth * 5 : lineWidth 
      });
    }
  }, [tool, color, lineWidth, zoom, emitDraw, fontOptions]);

  const draw = useCallback((e) => {
    if (!isDrawing.current || !canvasRef.current) return;
    const { x, y } = getPointerPos(e, canvasRef.current, zoom);
    const ctx = canvasRef.current.getContext('2d');

    if (isShapeTool(tool.type)) {
      ctx.globalAlpha = 1.0; 
      ctx.globalCompositeOperation = 'source-over';
      if (snapshot.current) ctx.putImageData(snapshot.current, 0, 0);
      drawShape(ctx, tool.type, tool.style, startPos.current.x, startPos.current.y, x, y, color, lineWidth, isFilled);
    } 
    else if (['pencil', 'eraser', 'highlighter'].includes(tool.type)) {
      applyToolStyle(ctx, tool, color, lineWidth);
      
      // Re-apply Highlighter Logic
      if (tool.type === 'highlighter') {
         ctx.globalAlpha = 0.4;
         ctx.globalCompositeOperation = 'multiply';
         ctx.lineCap = 'butt';
         ctx.lineWidth = lineWidth * 5; // Keep it thick
      } else {
         ctx.globalAlpha = 1.0;
         ctx.globalCompositeOperation = 'source-over';
      }

      ctx.lineTo(x, y);
      ctx.stroke();
      
      emitDraw({ 
        type: tool.type, 
        style: tool.style, 
        x0: startPos.current.x, y0: startPos.current.y, x1: x, y1: y, 
        color, 
        width: tool.type === 'highlighter' ? lineWidth * 5 : lineWidth 
      });
      startPos.current = { x, y };
    }
  }, [tool, color, lineWidth, zoom, isFilled, emitDraw]);

  const stopDrawing = useCallback((e) => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    const { x, y } = getPointerPos(e, canvasRef.current, zoom);
    if (isShapeTool(tool.type)) {
       emitDraw({
          type: tool.type, style: tool.style,
          x0: startPos.current.x, y0: startPos.current.y, x1: x, y1: y,
          color, width: lineWidth, isFilled, isShape: true
       });
    }
    
    // Reset Context after drawing
    const ctx = canvasRef.current.getContext('2d');
    ctx.globalAlpha = 1.0;
    ctx.globalCompositeOperation = 'source-over';
    
    saveHistory();
  }, [tool, color, lineWidth, isFilled, zoom, emitDraw, saveHistory]);

  // ... (keep finalizeText, finalizeImage, clearBoard, etc. the same) ...
  const finalizeText = () => {
      const { text, x, y, style } = textInput;
      if (!text) { setTextInput(prev => ({ ...prev, isVisible: false })); return; }
      const ctx = canvasRef.current.getContext('2d');
      ctx.globalAlpha = 1.0; 
      const fontStr = `${style.isItalic ? 'italic ' : ''}${style.isBold ? 'bold ' : ''}${style.fontSize}px ${style.fontFamily}`;
      ctx.font = fontStr;
      
      const lines = text.split('\n');
      const lineHeight = style.fontSize * 1.2;
      let maxWidth = 0;
      lines.forEach(line => {
        const width = ctx.measureText(line).width;
        if(width > maxWidth) maxWidth = width;
      });
      const totalHeight = lines.length * lineHeight;
      const padding = 10;

      if (style.backgroundColor !== 'transparent') {
        ctx.fillStyle = style.backgroundColor;
        ctx.fillRect(x, y, maxWidth + (padding*2), totalHeight + padding);
      }
      if (style.borderWidth > 0 && style.borderColor !== 'transparent') {
        ctx.lineWidth = style.borderWidth;
        ctx.strokeStyle = style.borderColor;
        ctx.strokeRect(x, y, maxWidth + (padding*2), totalHeight + padding);
      }
      ctx.fillStyle = style.color;
      ctx.textBaseline = 'top';
      lines.forEach((line, index) => {
         ctx.fillText(line, x + padding, y + padding + (index * lineHeight));
      });
      emitDraw({ type: 'rich-text', text, x, y, style });
      saveHistory();
      setTextInput(prev => ({ ...prev, isVisible: false })); 
  };
  const cancelText = () => { setTextInput(prev => ({ ...prev, isVisible: false })); }
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (evt) => {
            const img = new Image();
            img.onload = () => { setPendingImage({ src: evt.target.result, imgElement: img }); };
            img.src = evt.target.result;
        };
        reader.readAsDataURL(file);
    }
    e.target.value = ''; 
  };
  const finalizeImage = (imgElement, x, y, width, height) => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.globalAlpha = 1.0; 
    ctx.drawImage(imgElement, x, y, width, height);
    emitDraw({ type: 'image', src: imgElement.src, x, y, width, height });
    saveHistory();
    setPendingImage(null);
  };
  const clearBoard = () => {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      emitDraw({ type: 'clear' });
      saveHistory();
  };
  const downloadBoard = () => {
      const link = document.createElement('a');
      link.download = 'whiteboard.png';
      link.href = canvasRef.current.toDataURL();
      link.click();
  };

  const drawRemote = useCallback((data) => {
      if (!canvasRef.current) return;
      const ctx = canvasRef.current.getContext('2d');
      
      if (data.type === 'clear') {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          return;
      }
      
      // Remote Highlighter Logic
      if (data.type === 'highlighter') {
          ctx.globalAlpha = 0.4;
          ctx.globalCompositeOperation = 'multiply';
          ctx.lineCap = 'butt';
      } else {
          ctx.globalAlpha = 1.0;
          ctx.globalCompositeOperation = 'source-over';
      }

      if (data.type === 'image') {
          const img = new Image();
          img.onload = () => { ctx.drawImage(img, data.x, data.y, data.width, data.height); };
          img.src = data.src;
      }
      else if (data.type === 'rich-text') {
         const { style, text, x, y } = data;
         const fontStr = `${style.isItalic ? 'italic ' : ''}${style.isBold ? 'bold ' : ''}${style.fontSize}px ${style.fontFamily}`;
         ctx.font = fontStr;
         const lines = text.split('\n');
         const lineHeight = style.fontSize * 1.2;
         let maxWidth = 0;
         lines.forEach(line => {
            const width = ctx.measureText(line).width;
            if(width > maxWidth) maxWidth = width;
         });
         const totalHeight = lines.length * lineHeight;
         const padding = 10;

         if (style.backgroundColor !== 'transparent') {
           ctx.fillStyle = style.backgroundColor;
           ctx.fillRect(x, y, maxWidth + (padding*2), totalHeight + padding);
         }
         if (style.borderWidth > 0 && style.borderColor !== 'transparent') {
           ctx.lineWidth = style.borderWidth;
           ctx.strokeStyle = style.borderColor;
           ctx.strokeRect(x, y, maxWidth + (padding*2), totalHeight + padding);
         }
         ctx.fillStyle = style.color;
         ctx.textBaseline = 'top';
         lines.forEach((line, index) => {
            ctx.fillText(line, x + padding, y + padding + (index * lineHeight));
         });
      }
      else if (data.type === 'text') {
          ctx.font = data.font;
          ctx.fillStyle = data.color;
          ctx.fillText(data.text, data.x, data.y);
      } 
      else if (data.isShape || isShapeTool(data.type)) {
          drawShape(ctx, data.type, data.style, data.x0, data.y0, data.x1, data.y1, data.color, data.width, data.isFilled);
      } 
      else if (['pencil', 'eraser', 'highlighter'].includes(data.type)) {
          applyToolStyle(ctx, { type: data.type, style: data.style }, data.color, data.width);
          ctx.beginPath();
          ctx.moveTo(data.x0, data.y0);
          ctx.lineTo(data.x1, data.y1);
          ctx.stroke();
      }
      
      // Reset after remote draw
      ctx.globalAlpha = 1.0;
      ctx.globalCompositeOperation = 'source-over';
  }, []);

  useEffect(() => {
    if (canvasRef.current && history.length === 0) saveHistory();
  }, []);

  return {
    canvasRef, tool, setTool, color, setColor, lineWidth, setLineWidth, isFilled, setIsFilled,
    fontOptions, setFontOptions, zoom, setZoom,
    startDrawing, draw, stopDrawing,
    undo, redo, clearBoard, handleImageUpload, downloadBoard, drawRemote,
    textInput, setTextInput, finalizeText, cancelText,
    pendingImage, setPendingImage, finalizeImage
  };
};