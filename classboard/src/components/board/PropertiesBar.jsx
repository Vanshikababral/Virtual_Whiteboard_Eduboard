import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUndo, faRedo } from '@fortawesome/free-solid-svg-icons';

const PropertiesBar = ({ 
  tool, setTool, 
  color, setColor, 
  lineWidth, setLineWidth, 
  isFilled, setIsFilled, 
  undo, redo 
}) => {
  
  const shapeTypes = ['rectangle', 'square', 'circle', 'oval', 'triangle', 'parallelogram', 'pentagon'];
  const isShape = shapeTypes.includes(tool.type);
  const isLine = tool.type === 'line';
  
  // NEW: Neon Palette for Highlighter
  const NEON_COLORS = [
    '#FFFF00', // Neon Yellow
    '#39FF14', // Neon Green
    '#FF00FF', // Neon Pink
    '#FF6700', // Neon Orange
    '#00FFFF'  // Neon Blue
  ];

  return (
    <div className="h-16 bg-white border-b flex items-center px-6 gap-6 shadow-sm z-10 shrink-0">
      
      {/* 1. Tool Specific Settings */}
      <div className="flex items-center gap-4 border-r pr-6 h-full">
        <span className="text-sm font-bold text-gray-400 uppercase tracking-wider">
            {isShape ? 'SHAPE' : (isLine ? 'LINE' : tool.type)}
        </span>
        
        {/* Pencil Style Options */}
        {(tool.type === 'pencil') && (
           <select 
             className="border rounded p-1 text-sm bg-gray-50 focus:outline-none focus:border-blue-500 cursor-pointer"
             value={tool.style || 'normal'}
             onChange={(e) => setTool({ ...tool, style: e.target.value })}
           >
             <option value="normal">Normal</option>
             <option value="sketch">Sketch</option>
             <option value="crayon">Crayon</option>
             <option value="marker">Marker</option>
           </select>
        )}

        {/* Shape Options */}
        {isShape && (
           <div className="flex items-center gap-3">
             <select 
               className="border rounded p-1 text-sm bg-gray-50 focus:outline-none focus:border-blue-500 cursor-pointer"
               value={tool.type}
               onChange={(e) => setTool({ ...tool, type: e.target.value })}
             >
               <option value="rectangle">Rectangle</option>
               <option value="square">Square</option>
               <option value="circle">Circle</option>
               <option value="oval">Oval</option>
               <option value="triangle">Triangle</option>
               <option value="parallelogram">Parallelogram</option>
               <option value="pentagon">Pentagon</option>
             </select>

             <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
                <input type="checkbox" checked={isFilled} onChange={(e) => setIsFilled(e.target.checked)} className="rounded text-blue-600 focus:ring-blue-500 cursor-pointer"/> 
                <span>Fill</span>
             </label>
           </div>
        )}

        {/* Line Options */}
        {isLine && (
           <div className="flex items-center gap-3">
             <select 
               className="border rounded p-1 text-sm bg-gray-50 focus:outline-none focus:border-blue-500 cursor-pointer"
               value={tool.style || 'simple'}
               onChange={(e) => setTool({ ...tool, style: e.target.value })}
             >
               <option value="simple">Simple Line</option>
               <option value="arrow">Arrow</option>
               <option value="dotted">Dotted Line</option>
               <option value="wavy">Wavy Line</option>
               <option value="zigzag">Zigzag Line</option>
             </select>
           </div>
        )}

        {/* Eraser Options */}
        {tool.type === 'eraser' && (
           <div className="flex items-center gap-3">
             <span className="text-xs text-gray-500 font-medium">Tip:</span>
             <div className="flex bg-gray-100 rounded p-1">
               <button onClick={() => setTool({ ...tool, style: 'round' })} className={`px-3 py-1 text-xs rounded transition-all ${(!tool.style || tool.style === 'round') ? 'bg-white shadow text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'}`}>Round</button>
               <button onClick={() => setTool({ ...tool, style: 'square' })} className={`px-3 py-1 text-xs rounded transition-all ${tool.style === 'square' ? 'bg-white shadow text-blue-600 font-bold' : 'text-gray-500 hover:text-gray-700'}`}>Square</button>
             </div>
           </div>
        )}
      </div>

      {/* 2. Common Settings (Size & Color) */}
      <div className="flex items-center gap-4">
         {tool.type !== 'text' && (
           <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500">SIZE</span>
              {/* Increase Max Size for Highlighter */}
              <input 
                type="range" min="1" max={tool.type === 'eraser' ? 100 : (tool.type === 'highlighter' ? 80 : 50)} 
                value={lineWidth} 
                onChange={(e) => setLineWidth(parseInt(e.target.value))} 
                className="w-24 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <span className="text-xs text-gray-400 w-6 text-right">{lineWidth}px</span>
           </div>
         )}

         {/* COLOR PICKER SECTION */}
         {tool.type !== 'eraser' && tool.type !== 'text' && (
             <div className="flex items-center gap-2 border-l pl-4">
                <span className="text-xs font-bold text-gray-500">COLOR</span>
                
                {/* CASE A: HIGHLIGHTER (Neon Swatches) */}
                {tool.type === 'highlighter' ? (
                   <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-full">
                      {NEON_COLORS.map((neon) => (
                        <button
                          key={neon}
                          onClick={() => setColor(neon)}
                          className={`w-6 h-6 rounded-full border border-gray-300 transition-transform hover:scale-110 ${color === neon ? 'ring-2 ring-blue-500 scale-110' : ''}`}
                          style={{ backgroundColor: neon }}
                          title={neon}
                        />
                      ))}
                   </div>
                ) : (
                /* CASE B: NORMAL COLOR PICKER */
                  <div className="relative overflow-hidden w-8 h-8 rounded-full border shadow-sm ring-1 ring-gray-200">
                     <input 
                       type="color" 
                       value={color} 
                       onChange={(e) => setColor(e.target.value)} 
                       className="absolute -top-4 -left-4 w-16 h-16 cursor-pointer border-0 p-0"
                     />
                  </div>
                )}
             </div>
         )}
      </div>

      {/* 3. Undo/Redo */}
      <div className="ml-auto flex gap-2">
         <button onClick={undo} className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"><FontAwesomeIcon icon={faUndo} /></button>
         <button onClick={redo} className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"><FontAwesomeIcon icon={faRedo} /></button>
      </div>
    </div>
  );
};

export default PropertiesBar;