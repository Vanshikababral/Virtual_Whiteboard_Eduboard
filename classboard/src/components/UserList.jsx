// src/components/UserList.jsx
import React from 'react';
import { useTheme } from "../context/ThemeContext";

const UserList = () => {
  const { isDarkMode } = useTheme();

  return (
    <div style={{
      width: '100%',
      backgroundColor: isDarkMode ? '#1c1c1e' : '#ffffff',
      borderRadius: '10px',
      padding: '16px',
      border: `1px solid ${isDarkMode ? '#2c2c2e' : '#e5e5e7'}`,
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
       height: '100%',
    overflowY: 'auto',
    minHeight: '300px', 
    }}>
      {/* Buttons - Note: Save Board button is moved to the header in App.jsx */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <button style={{
          padding: '10px',
          backgroundColor: isDarkMode ? '#2c2c2e' : '#f5f5f7',
          color: isDarkMode ? '#ffffff' : '#000000',
          border: `1px solid ${isDarkMode ? '#3a3a3c' : '#d1d1d6'}`,
          borderRadius: '6px',
          fontSize: '13px',
          fontWeight: '500',
          cursor: 'pointer'
        }}>
          Invite Link
        </button>
      </div>

      {/* Online Users */}
      <div>
        <h3 style={{
          margin: '0 0 12px 0',
          fontSize: '16px',
          fontWeight: '600',
          color: isDarkMode ? '#ffffff' : '#000000'
        }}>
          Online Users (0)
        </h3>
        <div style={{
          padding: '16px',
          backgroundColor: isDarkMode ? '#2c2c2e' : '#f5f5f7',
          borderRadius: '8px',
          border: `1px solid ${isDarkMode ? '#3a3a3c' : '#d1d1d6'}`,
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '8px', opacity: 0.5 }}>
            👥
          </div>
          <p style={{
            margin: 0,
            fontSize: '12px',
            color: isDarkMode ? '#8e8e93' : '#8e8e93'
          }}>
            No users online yet.
            <br />
            Collaboration logic uses MongoDB.
          </p>
        </div>
      </div>

      {/* Tip */}
      <div style={{
        padding: '12px',
        backgroundColor: isDarkMode ? '#007AFF20' : '#007AFF15',
        borderRadius: '8px',
        border: `1px solid ${isDarkMode ? '#007AFF40' : '#007AFF30'}`
      }}>
        <p style={{
          margin: 0,
          fontSize: '12px',
          lineHeight: '1.5',
          color: isDarkMode ? '#64d2ff' : '#007AFF'
        }}>
          Use the toolbar to draw, add shapes, or select objects. 
          Real-time collaboration coming soon!
        </p>
      </div>
    </div>
  );
};

export default UserList;