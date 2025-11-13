import React, { useState } from 'react';
import instagramService from '../services/instagramService';

const InstagramTest = () => {
  const [username, setUsername] = useState('mahirahkhan');
  const [followerCount, setFollowerCount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleTest = async () => {
    setLoading(true);
    setError(null);
    try {
      const count = await instagramService.getFollowerCount(username);
      setFollowerCount(instagramService.formatFollowerCount(count));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      padding: '20px',
      maxWidth: '500px',
      margin: '20px auto',
      backgroundColor: '#1e293b',
      borderRadius: '8px',
      color: 'white'
    }}>
      <h2>Instagram API Test</h2>
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter Instagram username"
          style={{
            padding: '8px',
            marginRight: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
            backgroundColor: '#374151',
            color: 'white'
          }}
        />
        <button
          onClick={handleTest}
          disabled={loading}
          style={{
            padding: '8px 16px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1
          }}
        >
          {loading ? 'Testing...' : 'Test Connection'}
        </button>
      </div>

      {error && (
        <div style={{ 
          color: '#ef4444', 
          marginBottom: '10px',
          padding: '10px',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          borderRadius: '4px'
        }}>
          Error: {error}
        </div>
      )}

      {followerCount && (
        <div style={{ 
          marginTop: '20px',
          padding: '10px',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderRadius: '4px'
        }}>
          <strong>{username}</strong> has <strong>{followerCount}</strong> followers
        </div>
      )}

      <div style={{ 
        marginTop: '20px', 
        fontSize: '0.9em', 
        color: '#9ca3af',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <span>API Status:</span>
        {loading ? (
          <span style={{ color: '#fbbf24' }}>🔄 Testing...</span>
        ) : error ? (
          <span style={{ color: '#ef4444' }}>❌ Error</span>
        ) : followerCount ? (
          <span style={{ color: '#34d399' }}>✅ Working</span>
        ) : (
          <span>⏸️ Ready</span>
        )}
      </div>
    </div>
  );
};

export default InstagramTest; 