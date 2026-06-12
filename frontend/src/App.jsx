import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

// 📐 ENTERPRISE VECTOR GRAPHICS UTILITIES PACK
const Icons = {
  User: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Bot: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M12 2v4M12 6H7m5 0h5M8 15h.01M16 15h.01"/></svg>,
  Group: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Settings: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1-2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  Logout: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
  Send: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  Lock: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  Plus: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState('login'); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  
  const [userProfile, setUserProfile] = useState({ username: '', displayName: '', avatarUrl: '', statusMessage: '' });
  const [myKey, setMyKey] = useState('');
  const [targetKey, setTargetKey] = useState('');
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [stompClient, setStompClient] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeTab, setActiveTab] = useState('global'); 
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [friends, setFriends] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newFriendKey, setNewFriendKey] = useState('');
  const [newFriendName, setNewFriendName] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, activeTab]);

  const fetchChatHistory = async (myChatKey, counterKey) => {
    if (!counterKey) return;
    try {
      const response = await axios.get(`http://localhost:8080/api/messages/history`, {
        params: { senderKey: myChatKey, recipientKey: counterKey }
      });
      setChatHistory(response.data);
    } catch (err) {
      console.error("Historical log sync error:", err);
    }
  };

  const connectWebSocket = (key) => {
    const socket = new SockJS('http://localhost:8080/ws-chat');
    const client = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        setIsConnected(true);
        
        client.subscribe(`/queue/messages/${key}`, (payload) => {
          const incomingMessage = JSON.parse(payload.body);
          setChatHistory((prev) => [...prev, incomingMessage]);
        });

        client.subscribe(`/topic/global-room`, (payload) => {
          const incomingBroadcast = JSON.parse(payload.body);
          setChatHistory((prev) => [...prev, incomingBroadcast]);
        });
      },
      onDisconnect: () => setIsConnected(false)
    });
    client.activate();
    setStompClient(client);
    return client;
  };

  useEffect(() => {
    const savedProfile = localStorage.getItem('cx_profile');
    const savedKey = localStorage.getItem('cx_chatkey');
    const savedFriends = localStorage.getItem('cx_friends');
    
    if (savedFriends) setFriends(JSON.parse(savedFriends));
    if (savedProfile && savedKey) {
      setUserProfile(JSON.parse(savedProfile));
      setMyKey(savedKey);
      setIsLoggedIn(true);
      connectWebSocket(savedKey);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn && myKey) {
      if (activeTab === 'global') {
        fetchChatHistory(myKey, 'GLOBAL_WORKSPACE');
      } else if (activeTab === 'bot') {
        fetchChatHistory(myKey, 'BOT');
      } else {
        const currentFriend = friends.find(f => f.id === activeTab);
        if (currentFriend) fetchChatHistory(myKey, currentFriend.key);
      }
    }
  }, [activeTab, isLoggedIn, myKey, friends]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    try {
      if (authMode === 'register') {
        await axios.post('http://localhost:8080/api/auth/register', { username, password, displayName: displayName || username });
        alert("Registration established! Switching to Sign In.");
        setAuthMode('login');
        setPassword('');
      } else {
        const response = await axios.post('http://localhost:8080/api/auth/login', { username, password });
        const data = response.data;
        const profile = { username: data.username, displayName: data.displayName, avatarUrl: data.avatarUrl, statusMessage: data.statusMessage };
        
        setUserProfile(profile);
        setMyKey(data.chatKey);
        setIsLoggedIn(true);
        localStorage.setItem('cx_profile', JSON.stringify(profile));
        localStorage.setItem('cx_chatkey', data.chatKey);
        connectWebSocket(data.chatKey);
      }
    } catch (error) {
      alert(error.response?.data?.error || "Credentials verification failed.");
    }
  };

  const handleLogout = () => {
    if (stompClient) stompClient.deactivate();
    localStorage.clear();
    setIsLoggedIn(false);
  };

  const handleUpdateProfile = async () => {
    try {
      const response = await axios.put('http://localhost:8080/api/auth/profile/update', {
        username: userProfile.username,
        displayName: userProfile.displayName,
        statusMessage: userProfile.statusMessage
      });
      setUserProfile(response.data);
      localStorage.setItem('cx_profile', JSON.stringify(response.data));
      setIsEditingProfile(false);
    } catch (error) {
      alert("Failed to synchronize changes.");
    }
  };

  const handleAddFriendSubmit = (e) => {
    e.preventDefault();
    if (!newFriendKey.trim() || !newFriendName.trim()) return;

    const newContact = {
      id: 'friend-' + Date.now(),
      name: newFriendName.trim(),
      key: newFriendKey.trim()
    };

    const updatedFriends = [...friends, newContact];
    setFriends(updatedFriends);
    localStorage.setItem('cx_friends', JSON.stringify(updatedFriends));
    
    setTargetKey(newContact.key);
    setActiveTab(newContact.id);
    setIsAddModalOpen(false);
    setNewFriendKey('');
    setNewFriendName('');
  };

  const sendMessage = () => {
    if (!message.trim() || !stompClient) return;

    let destinationRecipient = targetKey;
    let publishDestination = '/app/chat.send'; 

    if (activeTab === 'global') {
      destinationRecipient = 'GLOBAL_WORKSPACE';
      publishDestination = '/app/chat.broadcast';
    } else if (activeTab === 'bot') {
      destinationRecipient = 'BOT';
    }

    const payload = {
      senderKey: myKey,
      senderDisplayName: userProfile.displayName,
      recipientKey: destinationRecipient,
      content: message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    stompClient.publish({ destination: publishDestination, body: JSON.stringify(payload) });
    
    if (activeTab !== 'global') {
      setChatHistory((prev) => [...prev, payload]);
    }
    setMessage('');
  };

  const getActiveChatTitle = () => {
    if (activeTab === 'global') return 'chatXsecure Shared Team Space';
    if (activeTab === 'bot') return 'Autonomous Core AI Coprocessor';
    const activeFriend = friends.find(f => f.id === activeTab);
    return activeFriend ? `Secure Tunnel Connection: ${activeFriend.name}` : 'Secure Data Tunnel';
  };

  // ========================================================
  // RENDER SELECTION 1: AUTHENTICATION GATEWAY
  // ========================================================
  if (!isLoggedIn) {
    return (
      <div className="auth-wrapper">
        <div style={{ position: 'absolute', top: '20%', left: '35%', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(13, 110, 253, 0.04)', filter: 'blur(70px)' }}></div>
        <div className="auth-box-container">
          
          <div className={`premium-auth-card ${authMode === 'login' ? 'active' : ''}`}>
            <div className="illustration-wrapper">
              <svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="100" cy="60" r="42" fill="#E2E8F0" opacity="0.6"/>
                <rect x="78" y="62" width="12" height="28" rx="3" fill="#0D6EFD"/>
                <rect x="94" y="48" width="12" height="42" rx="3" fill="#FFC107"/>
                <rect x="110" y="38" width="12" height="52" rx="3" fill="#0D6EFD"/>
                <circle cx="100" cy="30" r="12" fill="#FFD166"/>
                <path d="M68 85C78 72 122 72 132 85" fill="none" stroke="#0D6EFD" strokeWidth="3.5" strokeLinecap="round"/>
              </svg>
            </div>
            <h2 className="card-title">chatXsecure</h2>
            <p className="card-subtitle">Enter valid username & password to continue</p>
            <form onSubmit={handleAuthSubmit}>
              <div className="form-group">
                <div className="input-icon-wrapper">
                  <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required className="premium-input" />
                  {Icons.User()}
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: '12px' }}>
                <div className="input-icon-wrapper">
                  <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="premium-input" />
                  {Icons.Lock()}
                </div>
              </div>
              <button type="submit" className="premium-btn">Login</button>
            </form>
            <p className="card-footer-text">Haven’t any account? <span className="text-link" style={{ fontWeight: '600' }} onClick={() => setAuthMode('register')}>Sign up</span></p>
          </div>

          <div className={`premium-auth-card ${authMode === 'register' ? 'active' : ''}`}>
            <div className="illustration-wrapper">
              <svg viewBox="0 0 200 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="100" cy="60" r="42" fill="#FFC107" opacity="0.12"/>
                <path d="M65 45h70v42H65z" fill="#FFF" stroke="#0D6EFD" strokeWidth="2" rx="6"/>
                <circle cx="100" cy="38" r="10" fill="#0D6EFD"/>
                <path d="M76 58h24M76 68h36M76 76h18" stroke="#64748b" strokeWidth="2" stroke-linecap="round"/>
              </svg>
            </div>
            <h2 className="card-title">Join chatXsecure</h2>
            <p className="card-subtitle">Use proper information to continue</p>
            <form onSubmit={handleAuthSubmit}>
              <div className="form-group">
                <div className="input-icon-wrapper">
                  <input type="text" placeholder="Username ID" value={username} onChange={(e) => setUsername(e.target.value)} required className="premium-input" />
                  {Icons.User()}
                </div>
              </div>
              <div className="form-group">
                <div className="input-icon-wrapper">
                  <input type="text" placeholder="Display Name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="premium-input" />
                  {Icons.User()}
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: '24px' }}>
                <div className="input-icon-wrapper">
                  <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="premium-input" />
                  {Icons.Lock()}
                </div>
              </div>
              <button type="submit" className="premium-btn">Create Account</button>
            </form>
            <p className="card-footer-text">Already have an Account? <span className="text-link" style={{ fontWeight: '600' }} onClick={() => setAuthMode('login')}>Sign in</span></p>
          </div>
        </div>
      </div>
    );
  }

  // ========================================================
  // RENDER SELECTION 2: MAIN DASHBOARD DESKTOP WORKSPACE
  // ========================================================
  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: 'var(--bg-main)' }}>
      
      <div style={{ width: '340px', background: 'var(--bg-sidebar)', display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-color)', boxShadow: '4px 0 24px rgba(15, 23, 42, 0.01)' }}>
        
        <div style={{ padding: '24px', borderBottom: '1px solid var(--border-color)' }}>
          {isEditingProfile ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input type="text" value={userProfile.displayName} onChange={(e) => setUserProfile({...userProfile, displayName: e.target.value})} className="workspace-input" style={{ padding: '8px 14px' }} />
              <input type="text" value={userProfile.statusMessage} onChange={(e) => setUserProfile({...userProfile, statusMessage: e.target.value})} className="workspace-input" style={{ padding: '8px 14px' }} />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handleUpdateProfile} className="premium-btn" style={{ padding: '6px 14px', borderRadius: '8px', fontSize: '12px', width: 'auto' }}>Save</button>
                <button onClick={() => setIsEditingProfile(false)} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-main)', padding: '6px 14px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <img src={userProfile.avatarUrl} alt="Avatar" style={{ width: '48px', height: '48px', borderRadius: '50%', border: '2px solid rgba(13, 110, 253, 0.15)', padding: '2px' }} />
              <div style={{ flexGrow: 1, minWidth: '0' }}>
                <h4 style={{ margin: '0', fontSize: '15px', fontWeight: '600', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userProfile.displayName}</h4>
                <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userProfile.statusMessage}</p>
              </div>
              <button onClick={() => setIsEditingProfile(true)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '6px', display: 'flex' }}>{Icons.Settings()}</button>
            </div>
          )}
          
          <div style={{ marginTop: '18px', padding: '12px', background: '#f8fafc', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '9px', color: 'var(--accent-primary)', fontWeight: '700', marginBottom: '4px', letterSpacing: '0.5px' }}>MY TELEMETRY KEY:</div>
            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'monospace', wordBreak: 'break-all', lineHeight: '1.4' }}>{myKey}</div>
          </div>
        </div>

        <div style={{ flexGrow: 1, overflowY: 'auto', padding: '12px 0' }}>
          <div style={{ padding: '4px 24px 8px 24px' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>SYSTEM CHANNELS</span>
          </div>

          <div onClick={() => setActiveTab('global')} className={`sidebar-item ${activeTab === 'global' ? 'active' : ''}`}>
            <div style={{ display: 'flex' }}>{Icons.Group()}</div>
            <span style={{ fontWeight: '500', fontSize: '14px', marginLeft: '4px' }}>chatXsecure Team Room</span>
          </div>

          <div onClick={() => setActiveTab('bot')} className={`sidebar-item ${activeTab === 'bot' ? 'active' : ''}`}>
            <div style={{ display: 'flex' }}>{Icons.Bot()}</div>
            <span style={{ fontWeight: '500', fontSize: '14px', marginLeft: '4px' }}>Core AI Proxy</span>
          </div>

          <div style={{ padding: '20px 24px 8px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.5px' }}>SECURE CONTACT NODES</span>
            <button onClick={() => setIsAddModalOpen(true)} style={{ background: 'rgba(13,110,253,0.08)', border: 'none', color: 'var(--accent-primary)', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '600' }}>
              {Icons.Plus()} Add
            </button>
          </div>

          {friends.map((friend) => (
            <div key={friend.id} onClick={() => setActiveTab(friend.id)} className={`sidebar-item ${activeTab === friend.id ? 'active' : ''}`}>
              <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${friend.name}`} alt="avatar" style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#f1f5f9' }} />
              <span style={{ fontWeight: '500', fontSize: '14px', marginLeft: '4px', flexGrow: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{friend.name}</span>
              <span className="friend-item-badge">P2P</span>
            </div>
          ))}
        </div>

        <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: isConnected ? 'var(--success)' : '#f87171', fontWeight: '500' }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor', display: 'inline-block' }}></span>
            {isConnected ? "Linked Node" : "Offline"}
          </div>
          <button onClick={handleLogout} style={{ background: 'transparent', border: 'none', color: '#f87171', fontSize: '13px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', padding: '4px' }}>
            {Icons.Logout()} Exit
          </button>
        </div>
      </div>

      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', background: 'transparent' }}>
        <div style={{ padding: '22px 32px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '14px', background: 'var(--bg-sidebar)' }}>
          <div style={{ color: 'var(--accent-primary)', display: 'flex' }}>
            {activeTab === 'global' ? Icons.Group() : activeTab === 'bot' ? Icons.Bot() : Icons.User()}
          </div>
          <h3 style={{ margin: '0', fontSize: '16px', fontWeight: '600', color: 'var(--text-main)' }}>
            {getActiveChatTitle()}
          </h3>
        </div>

        {activeTab === 'friends' && (
          <div style={{ padding: '16px 32px', background: 'rgba(255, 255, 255, 0.5)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>RECIPIENT KEY:</span>
            <input type="text" value={targetKey} onChange={(e) => setTargetKey(e.target.value)} placeholder="Paste friend token link..." className="workspace-input" style={{ padding: '10px 16px', fontFamily: 'monospace', fontSize: '13px' }} />
          </div>
        )}

        <div style={{ flexGrow: 1, overflowY: 'auto', padding: '32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {chatHistory.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '16%', fontSize: '14px' }}>
              No transmission logs found inside this database tracking partition.
            </div>
          ) : (
            chatHistory.map((msg, index) => {
              const isMe = msg.senderKey === myKey;
              return (
                <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                  {activeTab === 'global' && !isMe && (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px', marginLeft: '8px', fontWeight: '500' }}>
                      {msg.senderDisplayName || 'Anonymous Node'}
                    </span>
                  )}
                  <div className="msg-bubble" style={{ 
                    borderRadius: isMe ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                    background: isMe ? 'var(--accent-gradient)' : 'var(--bg-bubble-peer)',
                    border: isMe ? 'none' : '1px solid var(--border-color)',
                    color: isMe ? '#ffffff' : 'var(--text-main)',
                    boxShadow: isMe ? '0 4px 12px rgba(13, 110, 253, 0.15)' : '0 4px 12px rgba(15, 23, 42, 0.01)'
                  }}>
                    <div>{msg.content}</div>
                    <div style={{ fontSize: '10px', color: isMe ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)', marginTop: '6px', textAlign: 'right' }}>{msg.timestamp}</div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <div style={{ padding: '24px 32px', background: 'var(--bg-sidebar)', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
            <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} placeholder="Write message packet..." className="workspace-input" style={{ padding: '16px 20px' }} />
            <button onClick={sendMessage} className="premium-btn" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '16px 28px', width: 'auto', borderRadius: '14px' }}>
              Send {Icons.Send()}
            </button>
          </div>
        </div>
      </div>

      {/* ADD FRIEND MODAL */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="premium-auth-card active" style={{ position: 'relative', width: '380px', height: 'auto', padding: '32px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>Link Contact Node</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '20px' }}>Mount a target device signature string into your navigation track layer.</p>
            
            <form onSubmit={handleAddFriendSubmit}>
              <div className="form-group">
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '6px' }}>ALIAS IDENTIFIER</label>
                <input type="text" placeholder="e.g. Lead Agent" value={newFriendName} onChange={(e) => setNewFriendName(e.target.value)} required className="premium-input" style={{ background: '#f8fafc', padding: '12px 16px' }} />
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '6px' }}>TELEMETRY KEY</label>
                <input type="text" placeholder="Paste trts2E- key..." value={newFriendKey} onChange={(e) => setNewFriendKey(e.target.value)} required className="premium-input" style={{ background: '#f8fafc', padding: '12px 16px', fontFamily: 'monospace', fontSize: '12px' }} />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-main)', padding: '10px 18px', borderRadius: '10px', fontSize: '13px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" className="premium-btn" style={{ width: 'auto', padding: '10px 20px', borderRadius: '10px', fontSize: '13px' }}>Map Pipeline</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;