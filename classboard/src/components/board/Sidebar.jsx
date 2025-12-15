 
import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPencil, faEraser, faShapes, faFont, 
  faImage, faDownload, faTrash, faUndo, faRedo,
  faTable, faSquare, faBorderAll, faBars, faEllipsisH,
  faMousePointer, faSlash, faHighlighter, faNoteSticky,
  faLock, faUnlock
} from '@fortawesome/free-solid-svg-icons';

const Sidebar = ({ 
  tool, setTool, triggerFileUpload, 
  download, clear, undo, redo,
  background, setBackground,
  isTeacher, onToggleAccess // Received Props
}) => {
  
  const [showBgMenu, setShowBgMenu] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false); // Visual State

  const handleToggle = () => {
    const newState = !isUnlocked;
    setIsUnlocked(newState);
    onToggleAccess(newState); // Send boolean to parent
  };

  const isActive = (type) => {
    if (type === 'shapes') return ['rectangle', 'square', 'circle', 'oval', 'triangle', 'parallelogram', 'pentagon'].includes(tool.type);
    return tool.type === type;
  };

  const btnClass = (active) => `w-10 h-10 mb-3 flex items-center justify-center rounded-lg text-lg transition-all cursor-pointer relative ${active ? 'bg-blue-600 text-white shadow-lg scale-105' : 'bg-white text-gray-500 hover:bg-gray-100'}`;

  return (
    <div className="bg-white border-r shadow-md z-50 overflow-visible" style={{ width: '64px', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 0' }}>
      <button className={btnClass(isActive('select'))} onClick={() => setTool({ ...tool, type: 'select' })}><FontAwesomeIcon icon={faMousePointer} /></button>
      <button className={btnClass(isActive('pencil'))} onClick={() => setTool({ ...tool, type: 'pencil' })}><FontAwesomeIcon icon={faPencil} /></button>
      <button className={btnClass(isActive('highlighter'))} onClick={() => setTool({ ...tool, type: 'highlighter' })}><FontAwesomeIcon icon={faHighlighter} /></button>
      <button className={btnClass(isActive('shapes'))} onClick={() => setTool({ ...tool, type: 'rectangle' })}><FontAwesomeIcon icon={faShapes} /></button>
      <button className={btnClass(tool.type === 'line')} onClick={() => setTool({ ...tool, type: 'line', style: 'simple' })}><FontAwesomeIcon icon={faSlash} /></button>
      <button className={btnClass(isActive('eraser'))} onClick={() => setTool({ ...tool, type: 'eraser' })}><FontAwesomeIcon icon={faEraser} /></button>
      <button className={btnClass(isActive('text'))} onClick={() => setTool({ ...tool, type: 'text' })}><FontAwesomeIcon icon={faFont} /></button>
      <button className={btnClass(isActive('sticky'))} onClick={() => setTool({ ...tool, type: 'sticky' })}><FontAwesomeIcon icon={faNoteSticky} /></button>

      <div className="relative" onMouseEnter={() => setShowBgMenu(true)} onMouseLeave={() => setShowBgMenu(false)}>
        <button className={btnClass(false)}><FontAwesomeIcon icon={faTable} /></button>
        {showBgMenu && (
          <div className="absolute left-10 top-0 z-50 flex">
             <div className="w-4 h-10 bg-transparent"></div>
             <div className="bg-white shadow-xl border rounded-lg p-2 flex flex-col gap-2 w-32">
                <span className="text-xs font-bold text-gray-400 px-2">BACKGROUND</span>
                <button onClick={() => setBackground('plain')} className="flex items-center gap-2 p-2 hover:bg-gray-50 text-sm text-gray-600 rounded"><FontAwesomeIcon icon={faSquare} className="w-4"/> Plain</button>
                <button onClick={() => setBackground('grid')} className="flex items-center gap-2 p-2 hover:bg-gray-50 text-sm text-gray-600 rounded"><FontAwesomeIcon icon={faBorderAll} className="w-4"/> Grid</button>
                <button onClick={() => setBackground('dotted')} className="flex items-center gap-2 p-2 hover:bg-gray-50 text-sm text-gray-600 rounded"><FontAwesomeIcon icon={faEllipsisH} className="w-4"/> Dotted</button>
                <button onClick={() => setBackground('ruled')} className="flex items-center gap-2 p-2 hover:bg-gray-50 text-sm text-gray-600 rounded"><FontAwesomeIcon icon={faBars} className="w-4"/> Ruled</button>
             </div>
          </div>
        )}
      </div>

      <div className="h-px w-8 bg-gray-200 my-2 shrink-0"></div>
      
      <button className={btnClass(false)} onClick={triggerFileUpload}><FontAwesomeIcon icon={faImage} /></button>
      <button className={btnClass(false)} onClick={download}><FontAwesomeIcon icon={faDownload} /></button>
      
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', paddingBottom: '8px' }}>
        
        {/* TEACHER LOCK BUTTON */}
        {isTeacher && (
           <button 
             onClick={handleToggle}
             className={`w-10 h-10 mb-2 flex items-center justify-center rounded-lg text-lg transition-all shadow-sm border ${isUnlocked ? 'bg-green-100 text-green-600 border-green-300' : 'bg-red-50 text-red-500 border-red-200'}`}
             title={isUnlocked ? "Unlock Class (Allow Students)" : "Lock Class (View Only)"}
           >
             <FontAwesomeIcon icon={isUnlocked ? faUnlock : faLock} />
           </button>
        )}

        <button className={`${btnClass(false)} text-red-500 hover:bg-red-50`} onClick={clear}><FontAwesomeIcon icon={faTrash} /></button>
      </div>
    </div>
  );
};

export default Sidebar;