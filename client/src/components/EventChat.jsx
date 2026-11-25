import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

export const EventChat = ({ showId, showTitle }) => {
  const { socket } = useSocket();
  const { user, isAuthenticated } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!socket || !showId) return;

    socket.emit('chat:join', {
      showId,
      userName: user ? user.name : 'A Guest'
    });

    const handleChatMessage = (msg) => {
      if (msg.showId === showId) {
        setMessages((prev) => [...prev, msg]);
      }
    };

    const handleSystemMessage = (sys) => {
      if (sys.showId === showId) {
        setMessages((prev) => [
          ...prev,
          {
            id: `sys-${Date.now()}-${Math.random()}`,
            isSystem: true,
            text: sys.text,
            timestamp: sys.timestamp
          }
        ]);
      }
    };

    socket.on('chat:message', handleChatMessage);
    socket.on('chat:system', handleSystemMessage);

    return () => {
      socket.emit('chat:leave', {
        showId,
        userName: user ? user.name : 'A Guest'
      });
      socket.off('chat:message', handleChatMessage);
      socket.off('chat:system', handleSystemMessage);
    };
  }, [socket, showId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !socket) return;

    socket.emit('chat:message', {
      showId,
      userName: user ? user.name : 'Guest User',
      userAvatar: user?.avatar || '',
      text: inputMessage.trim()
    });

    setInputMessage('');
  };

  return (
    <div className="chat-card">
      <div className="chat-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <MessageSquare size={18} color="var(--accent-cyan)" />
          <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Live Event Discussion</h4>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>Real-Time Room</span>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-subtle)', fontSize: '0.85rem', marginTop: 32 }}>
            No messages yet. Say hello to fellow attendees!
          </div>
        )}

        {messages.map((msg) => {
          if (msg.isSystem) {
            return (
              <div key={msg.id} className="chat-bubble system">
                {msg.text}
              </div>
            );
          }

          const isOwn = user && msg.userName === user.name;
          const time = new Date(msg.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          });

          return (
            <div key={msg.id} className={`chat-bubble ${isOwn ? 'own' : ''}`}>
              <div className="chat-sender">
                {msg.userName}
                <span className="chat-time">{time}</span>
              </div>
              <div>{msg.text}</div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          className="chat-input"
          placeholder={isAuthenticated ? 'Type a message...' : 'Sign in to join chat or send as Guest...'}
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
        />
        <button
          type="submit"
          className="btn btn-primary"
          style={{ padding: '8px 14px' }}
          disabled={!inputMessage.trim()}
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
};
