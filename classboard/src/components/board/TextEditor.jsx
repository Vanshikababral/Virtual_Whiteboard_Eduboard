import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlus, faTrash, faBars, 
  faBold, faItalic, 
  faAlignLeft, faAlignCenter, faAlignRight 
} from '@fortawesome/free-solid-svg-icons';

const TextEditor = ({ 
  textInput, setTextInput, 
  onConfirm, onCancel 
}) => {
  // Toggle the detailed menu
  const toggleMenu = () => {
    setTextInput(prev => ({ ...prev, isMenuOpen: !prev.isMenuOpen }));
  };

  // Update styles helper
  const updateStyle = (key, value) => {
    setTextInput(prev => ({ 
      ...prev, 
      style: { ...prev.style, [key]: value } 
    }));
  };

  const { x, y, text, style, isMenuOpen } = textInput;
  const { 
    fontSize = 24, 
    fontFamily = 'Arial', 
    color = '#000000', 
    backgroundColor = 'transparent',
    borderColor = 'transparent',
    borderWidth = 0,
    isBold = false, 
    isItalic = false,
    textAlign = 'left'
  } = style || {};

  return (
    <div 
      className="absolute z-50 flex gap-2"
      style={{ left: x, top: y }}
    >
      {/* 1. LEFT SIDEBAR (The 3 Icons) */}
      <div className="flex flex-col bg-gray-100 rounded-lg shadow-md border border-gray-300 overflow-hidden h-fit">
        <button 
          onClick={onConfirm}
          className="p-2 text-gray-600 hover:bg-green-100 hover:text-green-600 transition-colors border-b border-gray-200"
          title="Add Text"
        >
          <FontAwesomeIcon icon={faPlus} />
        </button>
        <button 
          onClick={onCancel}
          className="p-2 text-gray-600 hover:bg-red-100 hover:text-red-600 transition-colors border-b border-gray-200"
          title="Delete"
        >
          <FontAwesomeIcon icon={faTrash} />
        </button>
        <button 
          onClick={toggleMenu}
          className={`p-2 transition-colors ${isMenuOpen ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-200'}`}
          title="Settings"
        >
          <FontAwesomeIcon icon={faBars} />
        </button>
      </div>

      {/* 2. MAIN TEXT AREA */}
      <div className="relative">
        {/* The Text Box */}
        <textarea
          autoFocus
          placeholder="Type here..."
          value={text}
          onChange={(e) => setTextInput(prev => ({ ...prev, text: e.target.value }))}
          className="p-2 rounded focus:outline-blue-400 resize overflow-hidden shadow-sm"
          style={{
            fontSize: `${fontSize}px`,
            fontFamily: fontFamily,
            fontWeight: isBold ? 'bold' : 'normal',
            fontStyle: isItalic ? 'italic' : 'normal',
            color: color,
            backgroundColor: backgroundColor === 'transparent' ? 'rgba(255,255,255,0.9)' : backgroundColor,
            border: `${borderWidth}px solid ${borderColor}`,
            textAlign: textAlign,
            minWidth: '250px',
            minHeight: '100px',
            whiteSpace: 'pre-wrap'
          }}
        />

        {/* 3. SETTINGS POPOVER (Shown when Menu icon is clicked) */}
        {isMenuOpen && (
          <div className="absolute top-full mt-2 left-0 bg-white border border-gray-300 shadow-xl rounded-lg p-3 w-64 flex flex-col gap-3">
            
            {/* Font Family */}
            <select 
              value={fontFamily}
              onChange={(e) => updateStyle('fontFamily', e.target.value)}
              className="w-full border rounded p-1 text-sm"
            >
              <option value="Arial">Arial</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Courier New">Courier New</option>
              <option value="Verdana">Verdana</option>
              <option value="Georgia">Georgia</option>
              <option value="Cursive">Cursive</option>
            </select>

            {/* Toggles (Align, Bold, Italic) */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded">
              <button onClick={() => updateStyle('textAlign', 'left')} className={`flex-1 p-1 rounded ${textAlign === 'left' ? 'bg-white shadow' : ''}`}><FontAwesomeIcon icon={faAlignLeft}/></button>
              <button onClick={() => updateStyle('textAlign', 'center')} className={`flex-1 p-1 rounded ${textAlign === 'center' ? 'bg-white shadow' : ''}`}><FontAwesomeIcon icon={faAlignCenter}/></button>
              <button onClick={() => updateStyle('textAlign', 'right')} className={`flex-1 p-1 rounded ${textAlign === 'right' ? 'bg-white shadow' : ''}`}><FontAwesomeIcon icon={faAlignRight}/></button>
              <div className="w-px bg-gray-300 mx-1"></div>
              <button onClick={() => updateStyle('isBold', !isBold)} className={`flex-1 p-1 rounded ${isBold ? 'bg-white shadow text-blue-600' : ''}`}><FontAwesomeIcon icon={faBold}/></button>
              <button onClick={() => updateStyle('isItalic', !isItalic)} className={`flex-1 p-1 rounded ${isItalic ? 'bg-white shadow text-blue-600' : ''}`}><FontAwesomeIcon icon={faItalic}/></button>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-2 gap-2 text-sm">
              
              {/* Font Size */}
              <div>
                <label className="text-xs text-gray-500 block">Size</label>
                <input 
                  type="number" 
                  value={fontSize} 
                  onChange={(e) => updateStyle('fontSize', parseInt(e.target.value))}
                  className="border rounded p-1 w-full"
                />
              </div>

              {/* Text Color */}
              <div>
                <label className="text-xs text-gray-500 block">Color</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="color" 
                    value={color} 
                    onChange={(e) => updateStyle('color', e.target.value)}
                    className="w-8 h-8 p-0 border rounded cursor-pointer"
                  />
                  <span className="text-xs text-gray-400">{color}</span>
                </div>
              </div>

              {/* Background Color */}
              <div>
                <label className="text-xs text-gray-500 block">Bg Color</label>
                <div className="flex items-center gap-2">
                   <input type="checkbox" 
                     checked={backgroundColor !== 'transparent'} 
                     onChange={(e) => updateStyle('backgroundColor', e.target.checked ? '#ffffff' : 'transparent')}
                   />
                   <input 
                    type="color" 
                    disabled={backgroundColor === 'transparent'}
                    value={backgroundColor === 'transparent' ? '#ffffff' : backgroundColor} 
                    onChange={(e) => updateStyle('backgroundColor', e.target.value)}
                    className="w-6 h-6 p-0 border rounded cursor-pointer disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Border */}
              <div>
                 <label className="text-xs text-gray-500 block">Border</label>
                 <div className="flex items-center gap-2">
                    <input 
                      type="number" min="0" max="10"
                      value={borderWidth}
                      onChange={(e) => updateStyle('borderWidth', parseInt(e.target.value))}
                      className="border rounded p-1 w-8"
                    />
                    <input 
                      type="color" 
                      value={borderColor === 'transparent' ? '#000000' : borderColor} 
                      onChange={(e) => updateStyle('borderColor', e.target.value)}
                      className="w-6 h-6 p-0 border rounded cursor-pointer"
                    />
                 </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TextEditor;