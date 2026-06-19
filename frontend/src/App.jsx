import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import logo from './assets/logo.png';

// 📐 PREMIUM VECTOR GRAPHICS ICONS
const Icons = {
  User: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Bot: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M12 2v4M12 6H7m5 0h5M8 15h.01M16 15h.01"/></svg>,
  Group: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Settings: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1-2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  Logout: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
  Send: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
  Lock: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  Plus: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  SettingsCog: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1-2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authMode, setAuthMode] = useState('login'); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [backendUrl, setBackendUrl] = useState(localStorage.getItem('cx_backend_url') || 'https://chatxsecure-zaheer.onrender.com');
  
  const [userProfile, setUserProfile] = useState({ username: '', displayName: '', avatarUrl: '', statusMessage: '' });
  const [myKey, setMyKey] = useState('');
  const [targetKey, setTargetKey] = useState('');
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [stompClient, setStompClient] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeTab, setActiveTab] = useState('global'); 
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 👥 Friends & Groups state
  const [friends, setFriends] = useState([]);
  const [groups, setGroups] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [newFriendKey, setNewFriendKey] = useState('');
  const [newFriendName, setNewFriendName] = useState('');
  const [newGroupName, setNewGroupName] = useState('');

  // ⚙️ System Settings State
  const [theme, setTheme] = useState('slate'); // slate | light | gold
  const [securityLevel, setSecurityLevel] = useState('Standard'); // Standard | Maximum | Zero-Knowledge
  const [e2eeEnabled, setE2eeEnabled] = useState(true);

  // 🆕 NEW FEATURE STATES
  const [typingUsers, setTypingUsers] = useState({});
  const [replyingToMessage, setReplyingToMessage] = useState(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [mediaGallery, setMediaGallery] = useState([]);
  const [showGallery, setShowGallery] = useState(false);
  const [selfDestructDuration, setSelfDestructDuration] = useState(0); // 0 = disabled
  const [aiSummary, setAiSummary] = useState('');
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  // WebRTC Calling
  const [callActive, setCallActive] = useState(false);
  const [callType, setCallType] = useState('video'); // 'voice' | 'video'
  const [isIncomingCall, setIsIncomingCall] = useState(false);
  const [callerKey, setCallerKey] = useState('');
  const [callerName, setCallerName] = useState('');
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);

  const messagesEndRef = useRef(null);
  const stompClientRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, activeTab]);

  // Handle Theme switching dynamically in HTML body
  useEffect(() => {
    document.body.className = theme === 'light' ? 'theme-light' : theme === 'gold' ? 'theme-gold' : '';
  }, [theme]);

  const fetchChatHistory = async (myChatKey, counterKey) => {
    if (!counterKey) return;
    try {
      const response = await axios.get(`${backendUrl}/api/messages/history`, {
        params: { senderKey: myChatKey, recipientKey: counterKey }
      });
      setChatHistory(response.data);
      
      // Update read status for incoming messages
      response.data.forEach(msg => {
        if (msg.senderKey !== myChatKey && msg.status !== 'READ' && stompClientRef.current && stompClientRef.current.connected) {
          stompClientRef.current.publish({
            destination: '/app/chat.status',
            body: JSON.stringify({ messageId: msg.id, status: 'READ', recipientKey: myChatKey })
          });
        }
      });
    } catch (err) {
      console.error("Historical log sync error:", err);
    }
  };

  // 🆕 HELPER: PUSH NOTIFICATIONS
  function triggerPushNotification(msg) {
    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted' && msg.senderKey !== myKey) {
      new window.Notification(`New message from ${msg.senderDisplayName || 'Peer'}`, {
        body: msg.content && msg.content.startsWith('{') ? 'Sent a custom packet.' : msg.content,
        icon: 'https://api.dicebear.com/7.x/bottts/svg?seed=' + msg.senderKey
      });
    }
  }



  // 🆕 HELPER: INCOMING WEBRTC CALL SIGNALS
  async function handleIncomingCallSignal(signal) {
    if (signal.type === 'offer') {
      setIsIncomingCall(true);
      setCallerKey(signal.senderKey);
      setCallerName(signal.senderName);
      setCallType(signal.callType || 'video');
      setCallActive(true);
      peerConnectionRef.currentOffer = signal.data;
    } else if (signal.type === 'answer') {
      if (peerConnectionRef.current) {
        await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(signal.data));
      }
    } else if (signal.type === 'candidate') {
      if (peerConnectionRef.current) {
        await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(signal.data));
      }
    } else if (signal.type === 'end') {
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
        peerConnectionRef.current = null;
      }
      setLocalStream(null);
      setRemoteStream(null);
      setCallActive(false);
      setIsIncomingCall(false);
    }
  }

  const connectWebSocket = (key, customUrl) => {
    if (stompClientRef.current) {
      try {
        stompClientRef.current.deactivate();
      } catch (err) {
        console.error("Error deactivating old stomp client:", err);
      }
      stompClientRef.current = null;
    }

    const client = new Client({
      webSocketFactory: () => new SockJS(`${customUrl || backendUrl}/ws-chat`),
      debug: (str) => console.log('STOMP: ' + str),
      onConnect: () => {
        setIsConnected(true);
        
        client.subscribe(`/queue/messages/${key}`, (payload) => {
          const incomingMessage = JSON.parse(payload.body);
          if (incomingMessage.type === 'MESSAGE_EDIT') {
            setChatHistory((prev) => prev.map(m => m.id === incomingMessage.messageId ? { ...m, content: incomingMessage.content, edited: true } : m));
          } else if (incomingMessage.type === 'MESSAGE_DELETE') {
            setChatHistory((prev) => prev.map(m => m.id === incomingMessage.messageId ? { ...m, content: 'This message was deleted', deleted: true } : m));
          } else {
            setChatHistory((prev) => [...prev, incomingMessage]);
            triggerPushNotification(incomingMessage);
          }
        });

        client.subscribe(`/topic/group/GLOBAL_WORKSPACE`, (payload) => {
          const incomingBroadcast = JSON.parse(payload.body);
          if (incomingBroadcast.type === 'MESSAGE_EDIT') {
            setChatHistory((prev) => prev.map(m => m.id === incomingBroadcast.messageId ? { ...m, content: incomingBroadcast.content, edited: true } : m));
          } else if (incomingBroadcast.type === 'MESSAGE_DELETE') {
            setChatHistory((prev) => prev.map(m => m.id === incomingBroadcast.messageId ? { ...m, content: 'This message was deleted', deleted: true } : m));
          } else {
            setChatHistory((prev) => [...prev, incomingBroadcast]);
            triggerPushNotification(incomingBroadcast);
          }
        });

        client.subscribe(`/queue/typing/${key}`, (payload) => {
          const data = JSON.parse(payload.body);
          setTypingUsers((prev) => ({ ...prev, [data.senderKey]: data.isTyping }));
        });

        client.subscribe(`/queue/call.signal/${key}`, (payload) => {
          const data = JSON.parse(payload.body);
          handleIncomingCallSignal(data);
        });

        // Dynamic Group subscriptions loaded from storage
        const savedGroups = localStorage.getItem('cx_groups');
        if (savedGroups) {
          const loadedGroups = JSON.parse(savedGroups);
          loadedGroups.forEach(g => {
            client.subscribe(`/topic/group/${g.key}`, (payload) => {
              const incomingMsg = JSON.parse(payload.body);
              if (incomingMsg.type === 'MESSAGE_EDIT') {
                setChatHistory((prev) => prev.map(m => m.id === incomingMsg.messageId ? { ...m, content: incomingMsg.content, edited: true } : m));
              } else if (incomingMsg.type === 'MESSAGE_DELETE') {
                setChatHistory((prev) => prev.map(m => m.id === incomingMsg.messageId ? { ...m, content: 'This message was deleted', deleted: true } : m));
              } else {
                setChatHistory((prev) => [...prev, incomingMsg]);
                triggerPushNotification(incomingMsg);
              }
            });
          });
        }
      },
      onDisconnect: () => setIsConnected(false)
    });
    client.activate();
    stompClientRef.current = client;
    setStompClient(client);
    return client;
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'default') {
      window.Notification.requestPermission();
    }
    const savedProfile = localStorage.getItem('cx_profile');
    const savedKey = localStorage.getItem('cx_chatkey');
    const savedFriends = localStorage.getItem('cx_friends');
    const savedGroups = localStorage.getItem('cx_groups');
    const savedTheme = localStorage.getItem('cx_theme');
    const savedSecLevel = localStorage.getItem('cx_seclevel');
    const savedE2ee = localStorage.getItem('cx_e2ee');
    const savedBackend = localStorage.getItem('cx_backend_url');
    
    if (savedFriends) setFriends(JSON.parse(savedFriends));
    if (savedGroups) setGroups(JSON.parse(savedGroups));
    if (savedTheme) setTheme(savedTheme);
    if (savedSecLevel) setSecurityLevel(savedSecLevel);
    if (savedE2ee) setE2eeEnabled(JSON.parse(savedE2ee));
    
    if (savedBackend && (savedBackend.includes('localhost') || savedBackend.includes('.lhr.life') || savedBackend.includes('10.91.31.'))) {
      localStorage.setItem('cx_backend_url', 'https://chatxsecure-zaheer.onrender.com');
      setBackendUrl('https://chatxsecure-zaheer.onrender.com');
    }

    if (savedProfile && savedKey) {
      setUserProfile(JSON.parse(savedProfile));
      setMyKey(savedKey);
      setIsLoggedIn(true);
      connectWebSocket(savedKey);
    }

    return () => {
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isLoggedIn && myKey) {
      // Clear typing indicator for current room
      setTypingUsers({});
      if (activeTab === 'global') {
        fetchChatHistory(myKey, 'GLOBAL_WORKSPACE');
      } else if (activeTab === 'bot') {
        fetchChatHistory(myKey, 'BOT');
      } else if (activeTab.startsWith('group-')) {
        const currentGroup = groups.find(g => g.id === activeTab);
        if (currentGroup) {
          fetchChatHistory(myKey, currentGroup.key);
        }
      } else {
        const currentFriend = friends.find(f => f.id === activeTab);
        if (currentFriend) {
          fetchChatHistory(myKey, currentFriend.key);
        }
      }
    }
  }, [activeTab, isLoggedIn, myKey, friends, groups]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    
    // Sanitize Server Address input
    let cleanUrl = (backendUrl || '').trim();
    if (cleanUrl.toLowerCase().startsWith('http://')) {
      cleanUrl = 'http://' + cleanUrl.substring(7);
    } else if (cleanUrl.toLowerCase().startsWith('https://')) {
      cleanUrl = 'https://' + cleanUrl.substring(8);
    } else {
      alert("Invalid Server Address! The address must start with http:// or https://");
      return;
    }
    
    setBackendUrl(cleanUrl);
    localStorage.setItem('cx_backend_url', cleanUrl);

    try {
      if (authMode === 'register') {
        await axios.post(`${cleanUrl}/api/auth/register`, { username, password, displayName: displayName || username });
        alert("Account created successfully! Switching to sign in.");
        setAuthMode('login');
        setPassword('');
      } else {
        const deviceName = "Web Portal";
        const browser = navigator.userAgent.includes("Chrome") ? "Chrome" : navigator.userAgent.includes("Firefox") ? "Firefox" : "Safari";
        const response = await axios.post(`${cleanUrl}/api/auth/login`, { username, password, deviceName, browser });
        const data = response.data;
        const profile = { username: data.username, displayName: data.displayName, avatarUrl: data.avatarUrl, statusMessage: data.statusMessage };
        
        setUserProfile(profile);
        setMyKey(data.chatKey);
        setIsLoggedIn(true);
        localStorage.setItem('cx_profile', JSON.stringify(profile));
        localStorage.setItem('cx_chatkey', data.chatKey);
        connectWebSocket(data.chatKey, cleanUrl);
      }
    } catch (error) {
      alert(error.response?.data?.error || "Credentials verification failed.");
    }
  };

  const handleLogout = () => {
    if (stompClientRef.current) {
      try {
        stompClientRef.current.deactivate();
      } catch (err) {
        console.error("Error deactivating client on logout:", err);
      }
      stompClientRef.current = null;
    }
    setStompClient(null);
    localStorage.removeItem('cx_profile');
    localStorage.removeItem('cx_chatkey');
    localStorage.removeItem('cx_friends');
    localStorage.removeItem('cx_groups');
    setIsLoggedIn(false);
  };

  const handleUpdateProfile = async () => {
    try {
      const response = await axios.put(`${backendUrl}/api/auth/profile/update`, {
        username: userProfile.username,
        displayName: userProfile.displayName,
        statusMessage: userProfile.statusMessage,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${userProfile.displayName}`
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
    setMobileShowChat(true);
    setIsAddModalOpen(false);
    setNewFriendKey('');
    setNewFriendName('');
  };

  const handleAddGroupSubmit = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    try {
      const res = await axios.post(`${backendUrl}/api/groups/create`, {
        name: newGroupName.trim(),
        ownerKey: myKey
      });

      const newGroupObj = {
        id: 'group-' + Date.now(),
        name: res.data.name,
        key: res.data.groupKey
      };

      const updatedGroups = [...groups, newGroupObj];
      setGroups(updatedGroups);
      localStorage.setItem('cx_groups', JSON.stringify(updatedGroups));

      // Dynamic subscription on active stompClientRef
      if (stompClientRef.current && stompClientRef.current.connected) {
        stompClientRef.current.subscribe(`/topic/group/${newGroupObj.key}`, (payload) => {
          const incomingMsg = JSON.parse(payload.body);
          if (incomingMsg.type === 'REACTION_UPDATE') {
            setChatHistory((prev) => prev.map(m => m.id === incomingMsg.messageId ? { ...m, reactions: incomingMsg.reactions } : m));
          } else if (incomingMsg.type === 'MESSAGE_EDIT') {
            setChatHistory((prev) => prev.map(m => m.id === incomingMsg.messageId ? { ...m, content: incomingMsg.content, edited: true } : m));
          } else if (incomingMsg.type === 'MESSAGE_DELETE') {
            setChatHistory((prev) => prev.map(m => m.id === incomingMsg.messageId ? { ...m, content: 'This message was deleted', deleted: true } : m));
          } else {
            setChatHistory((prev) => [...prev, incomingMsg]);
          }
        });
      }

      setActiveTab(newGroupObj.id);
      setMobileShowChat(true);
      setIsGroupModalOpen(false);
      setNewGroupName('');
    } catch (err) {
      alert("Failed to create group: " + (err.response?.data?.error || err.message));
    }
  };

  const saveSettings = (updatedTheme, updatedSecLevel, updatedE2ee) => {
    setTheme(updatedTheme);
    setSecurityLevel(updatedSecLevel);
    setE2eeEnabled(updatedE2ee);
    localStorage.setItem('cx_theme', updatedTheme);
    localStorage.setItem('cx_seclevel', updatedSecLevel);
    localStorage.setItem('cx_e2ee', JSON.stringify(updatedE2ee));
    setIsSettingsOpen(false);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    if (!stompClientRef.current || !isConnected) {
      alert("Connection is currently offline. Please wait a moment to reconnect.");
      return;
    }

    let destinationRecipient = targetKey;
    let publishDestination = '/app/chat.send'; 

    if (activeTab === 'global') {
      destinationRecipient = 'GLOBAL_WORKSPACE';
      publishDestination = '/app/chat.broadcast';
    } else if (activeTab === 'bot') {
      destinationRecipient = 'BOT';
    } else if (activeTab.startsWith('group-')) {
      const activeGrp = groups.find(g => g.id === activeTab);
      if (activeGrp) {
        destinationRecipient = activeGrp.key;
        publishDestination = '/app/chat.broadcast';
      }
    }

    const payload = {
      senderKey: myKey,
      senderDisplayName: userProfile.displayName,
      recipientKey: destinationRecipient,
      content: message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      parentMessageId: replyingToMessage ? replyingToMessage.id : null,
      parentMessageContent: replyingToMessage ? replyingToMessage.content : null,
      selfDestructDuration: selfDestructDuration > 0 ? selfDestructDuration : null
    };

    stompClientRef.current.publish({ destination: publishDestination, body: JSON.stringify(payload) });
    
    setMessage('');
    setReplyingToMessage(null);
  };

  // ========================================================
  // 🆕 NEW HANDLERS FOR 20 FEATURES
  // ========================================================

  // 1. Message Status Tracking
  const updateReadStatus = (msgId) => {
    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.publish({
        destination: '/app/chat.status',
        body: JSON.stringify({ messageId: msgId, status: 'READ', recipientKey: myKey })
      });
    }
  };

  // 2. Typing Indicators
  let typingTimeout = useRef(null);
  const triggerTypingIndicator = () => {
    if (activeTab === 'global' || activeTab === 'bot' || activeTab.startsWith('group-')) return;
    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.publish({
        destination: '/app/chat.typing',
        body: JSON.stringify({ senderKey: myKey, recipientKey: targetKey, isTyping: true })
      });
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => {
        stompClientRef.current.publish({
          destination: '/app/chat.typing',
          body: JSON.stringify({ senderKey: myKey, recipientKey: targetKey, isTyping: false })
        });
      }, 3000);
    }
  };

  // 5. Edit Message
  const handleStartEditing = (msgId, text) => {
    setEditingMessageId(msgId);
    setEditingText(text);
  };

  const handleSaveEdit = () => {
    if (!editingText.trim()) return;
    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.publish({
        destination: '/app/chat.edit',
        body: JSON.stringify({ messageId: editingMessageId, content: editingText })
      });
      setEditingMessageId(null);
      setEditingText('');
    }
  };

  // 6. Delete Message
  const handleDeleteMessage = (msgId) => {
    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.publish({
        destination: '/app/chat.delete',
        body: JSON.stringify({ messageId: msgId })
      });
    }
  };



  // 10. Summarize Chat
  const handleSummarizeChat = async () => {
    try {
      const res = await axios.post(`${backendUrl}/api/ai/summarize`, chatHistory);
      setAiSummary(res.data.summary);
      setShowSummaryModal(true);
    } catch (err) {
      alert("AI Assistant Summarization error: " + err.message);
    }
  };



  const openMediaGallery = () => {
    const media = [];
    chatHistory.forEach(msg => {
      if (msg.content) {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const matches = msg.content.match(urlRegex);
        if (matches) {
          matches.forEach(url => {
            const cleanUrl = url.split(')')[0].split(']')[0];
            let type = 'link';
            if (cleanUrl.match(/\.(jpeg|jpg|gif|png|svg)/i)) {
              type = 'image';
            } else if (cleanUrl.match(/\.(mp4|webm|ogg)/i)) {
              type = 'video';
            } else if (cleanUrl.match(/\.(pdf|doc|docx|zip|txt)/i)) {
              type = 'document';
            }
            media.push({ url: cleanUrl, type, sender: msg.senderDisplayName || 'Anonymous Node', timestamp: msg.timestamp });
          });
        }
      }
    });
    setMediaGallery(media);
    setShowGallery(true);
  };

  // 18 & 19. WebRTC Calling
  const sendCallSignal = (signalType, data) => {
    if (stompClientRef.current && stompClientRef.current.connected) {
      stompClientRef.current.publish({
        destination: '/app/call.signal',
        body: JSON.stringify({
          recipientKey: targetKey,
          senderKey: myKey,
          senderName: userProfile.displayName,
          type: signalType,
          data: data,
          callType: callType
        })
      });
    }
  };

  const startCall = async (type) => {
    setCallType(type);
    setCallActive(true);
    setIsIncomingCall(false);
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: type === 'video',
        audio: true
      });
      setLocalStream(stream);
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });
      peerConnectionRef.current = pc;
      
      stream.getTracks().forEach(track => pc.addTrack(track, stream));
      
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendCallSignal('candidate', event.candidate);
        }
      };
      
      pc.ontrack = (event) => {
        setRemoteStream(event.streams[0]);
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = event.streams[0];
      };
      
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      sendCallSignal('offer', offer);
    } catch (err) {
      alert("Failed to capture local camera/mic: " + err.message);
      setCallActive(false);
    }
  };

  const acceptCall = async () => {
    setIsIncomingCall(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: callType === 'video',
        audio: true
      });
      setLocalStream(stream);
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });
      peerConnectionRef.current = pc;

      stream.getTracks().forEach(track => pc.addTrack(track, stream));

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendCallSignal('candidate', event.candidate);
        }
      };

      pc.ontrack = (event) => {
        setRemoteStream(event.streams[0]);
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = event.streams[0];
      };

      await pc.setRemoteDescription(new RTCSessionDescription(peerConnectionRef.currentOffer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      sendCallSignal('answer', answer);
    } catch (err) {
      alert("Failed to accept call: " + err.message);
      endCall();
    }
  };

  const endCall = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    setLocalStream(null);
    setRemoteStream(null);
    setCallActive(false);
    setIsIncomingCall(false);
    sendCallSignal('end', null);
  };

  const getActiveChatTitle = () => {
    if (activeTab === 'global') return 'Global Chat';
    if (activeTab === 'bot') return 'AI Assistant';
    if (activeTab.startsWith('group-')) {
      const activeGrp = groups.find(g => g.id === activeTab);
      return activeGrp ? `# ${activeGrp.name}` : 'Group Chat';
    }
    const activeFriend = friends.find(f => f.id === activeTab);
    return activeFriend ? `Chat with ${activeFriend.name}` : 'Chat';
  };

  // ========================================================
  // RENDER SELECTION 1: AUTHENTICATION GATEWAY
  // ========================================================
  if (!isLoggedIn) {
    return (
      <div className="auth-wrapper">
        <div className="auth-box-container">
          
          <div className={`premium-auth-card ${authMode === 'login' ? 'active' : ''}`}>
            <div className="illustration-wrapper" style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <img src={logo} alt="chatXsecure Logo" style={{ width: '120px', height: 'auto', objectFit: 'contain' }} />
            </div>
            <h2 className="card-title">chatXsecure</h2>
            <p className="card-subtitle">Simple, private messaging app</p>
            <form onSubmit={handleAuthSubmit}>
              <div className="form-group">
                <label>Username</label>
                <div className="input-icon-wrapper">
                  <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required className="premium-input" />
                  {Icons.User()}
                </div>
              </div>
              <div className="form-group">
                <label>Password</label>
                <div className="input-icon-wrapper">
                  <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="premium-input" />
                  {Icons.Lock()}
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label>Server Address</label>
                <div className="input-icon-wrapper">
                  <input type="text" placeholder="http://localhost:8080" value={backendUrl} onChange={(e) => { setBackendUrl(e.target.value); localStorage.setItem('cx_backend_url', e.target.value); }} required className="premium-input" />
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>
                </div>
              </div>
              <button type="submit" className="premium-btn">Sign In</button>
            </form>
            <p className="card-footer-text">Need an account? <span className="text-link" onClick={() => setAuthMode('register')}>Create account</span></p>
          </div>

          <div className={`premium-auth-card ${authMode === 'register' ? 'active' : ''}`}>
            <div className="illustration-wrapper" style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <img src={logo} alt="chatXsecure Logo" style={{ width: '120px', height: 'auto', objectFit: 'contain' }} />
            </div>
            <h2 className="card-title">Create Account</h2>
            <p className="card-subtitle">Register a new account</p>
            <form onSubmit={handleAuthSubmit}>
              <div className="form-group">
                <label>Username</label>
                <div className="input-icon-wrapper">
                  <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required className="premium-input" />
                  {Icons.User()}
                </div>
              </div>
              <div className="form-group">
                <label>Display Name</label>
                <div className="input-icon-wrapper">
                  <input type="text" placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="premium-input" />
                  {Icons.User()}
                </div>
              </div>
              <div className="form-group">
                <label>Password</label>
                <div className="input-icon-wrapper">
                  <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required className="premium-input" />
                  {Icons.Lock()}
                </div>
              </div>
              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label>Server Address</label>
                <div className="input-icon-wrapper">
                  <input type="text" placeholder="http://localhost:8080" value={backendUrl} onChange={(e) => { setBackendUrl(e.target.value); localStorage.setItem('cx_backend_url', e.target.value); }} required className="premium-input" />
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"/><rect x="2" y="14" width="20" height="8" rx="2" ry="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/></svg>
                </div>
              </div>
              <button type="submit" className="premium-btn">Create Account</button>
            </form>
            <p className="card-footer-text">Already have an account? <span className="text-link" onClick={() => setAuthMode('login')}>Sign in</span></p>
          </div>
        </div>
      </div>
    );
  }

  // ========================================================
  // RENDER SELECTION 2: MAIN DASHBOARD DESKTOP WORKSPACE (2 Columns)
  // ========================================================
  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: 'var(--bg-main)', overflow: 'hidden' }}>
      
      {/* COLUMN 1: SIDEBAR NAVIGATION */}
      <div style={{
        display: isMobile && mobileShowChat ? 'none' : 'flex',
        width: isMobile ? '100%' : '300px',
        background: 'var(--bg-sidebar)',
        flexDirection: 'column',
        borderRight: '1px solid var(--border-color)',
        flexShrink: 0,
        height: '100%'
      }}>
        
        {/* Sidebar Header & Brand */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'between', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexGrow: 1 }}>
            <img src={logo} alt="Logo" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
            <h1 style={{ margin: '0', fontSize: '13px', fontWeight: '700', letterSpacing: '0.8px', color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>chatXsecure</h1>
          </div>
          <button onClick={() => setIsSettingsOpen(true)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'flex' }}>
            {Icons.SettingsCog()}
          </button>
        </div>

        {/* User Profile Area */}
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-color)' }}>
          {isEditingProfile ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input type="text" value={userProfile.displayName} onChange={(e) => setUserProfile({...userProfile, displayName: e.target.value})} className="workspace-input" style={{ padding: '6px 10px', fontSize: '12px' }} />
              <input type="text" value={userProfile.statusMessage} onChange={(e) => setUserProfile({...userProfile, statusMessage: e.target.value})} className="workspace-input" style={{ padding: '6px 10px', fontSize: '12px' }} />
              <div style={{ display: 'flex', gap: '6px' }}>
                <button onClick={handleUpdateProfile} className="premium-btn" style={{ padding: '5px 10px', borderRadius: '6px', fontSize: '11px', width: 'auto' }}>Save</button>
                <button onClick={() => setIsEditingProfile(false)} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-main)', padding: '5px 10px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer' }}>Cancel</button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img src={userProfile.avatarUrl} alt="Avatar" style={{ width: '38px', height: '38px', borderRadius: '50%', border: '1px solid var(--border-color)', padding: '1px' }} />
              <div style={{ flexGrow: 1, minWidth: '0' }}>
                <h4 style={{ margin: '0', fontSize: '13px', fontWeight: '600', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userProfile.displayName}</h4>
                <p style={{ margin: '2px 0 0 0', color: 'var(--text-muted)', fontSize: '11px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userProfile.statusMessage}</p>
              </div>
              <button onClick={() => setIsEditingProfile(true)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px', fontSize: '11px' }}>Edit</button>
            </div>
          )}
          
          <div style={{ marginTop: '12px', padding: '8px 10px', background: 'rgba(255, 255, 255, 0.01)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '8px', color: 'var(--accent-primary)', fontWeight: '700', marginBottom: '3px', letterSpacing: '0.5px', fontFamily: 'var(--font-mono)' }}>MY CHAT ID:</div>
            <div style={{ fontSize: '9.5px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', wordBreak: 'break-all', lineHeight: '1.2' }}>{myKey}</div>
          </div>
        </div>

        {/* Scrollable Navigation section */}
        <div style={{ flexGrow: 1, overflowY: 'auto', padding: '10px 0' }}>
          
          {/* Default Channels */}
          <div style={{ padding: '4px 18px 6px 18px' }}>
            <span style={{ fontSize: '9px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.8px', fontFamily: 'var(--font-mono)' }}>CHATS</span>
          </div>

          <div onClick={() => { setActiveTab('global'); setMobileShowChat(true); }} className={`sidebar-item ${activeTab === 'global' ? 'active' : ''}`}>
            <div style={{ display: 'flex', color: activeTab === 'global' ? 'var(--accent-blue)' : 'var(--text-muted)' }}>{Icons.Group()}</div>
            <span style={{ fontWeight: '500', fontSize: '13px' }}>Global Chat</span>
          </div>

          <div onClick={() => { setActiveTab('bot'); setMobileShowChat(true); }} className={`sidebar-item ${activeTab === 'bot' ? 'active' : ''}`}>
            <div style={{ display: 'flex', color: activeTab === 'bot' ? 'var(--accent-blue)' : 'var(--text-muted)' }}>{Icons.Bot()}</div>
            <span style={{ fontWeight: '500', fontSize: '13px' }}>AI Assistant</span>
          </div>


          {/* Secure Groups */}
          <div style={{ padding: '14px 18px 6px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '9px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.8px', fontFamily: 'var(--font-mono)' }}>GROUPS</span>
            <button onClick={() => setIsGroupModalOpen(true)} style={{ background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234, 179, 8, 0.15)', color: 'var(--accent-primary)', padding: '2px 6px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px', fontWeight: '600' }}>
              {Icons.Plus()} New
            </button>
          </div>

          {groups.map((group) => (
            <div key={group.id} onClick={() => { setActiveTab(group.id); setMobileShowChat(true); }} className={`sidebar-item ${activeTab === group.id ? 'active' : ''}`}>
              <div style={{ display: 'flex', color: activeTab === group.id ? 'var(--accent-blue)' : 'var(--text-muted)' }}>{Icons.Group()}</div>
              <span style={{ fontWeight: '500', fontSize: '13px', flexGrow: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{group.name}</span>
              <span className="friend-item-badge" style={{ background: 'rgba(56, 189, 248, 0.08)', color: 'var(--accent-blue)', borderColor: 'rgba(56, 189, 248, 0.15)' }}>GRP</span>
            </div>
          ))}

          {/* Peer Nodes */}
          <div style={{ padding: '14px 18px 6px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '9px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.8px', fontFamily: 'var(--font-mono)' }}>PRIVATE CHATS</span>
            <button onClick={() => setIsAddModalOpen(true)} style={{ background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234, 179, 8, 0.15)', color: 'var(--accent-primary)', padding: '2px 6px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px', fontWeight: '600' }}>
              {Icons.Plus()} Add
            </button>
          </div>

          {friends.map((friend) => (
            <div key={friend.id} onClick={() => { setActiveTab(friend.id); setMobileShowChat(true); }} className={`sidebar-item ${activeTab === friend.id ? 'active' : ''}`}>
              <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${friend.name}`} alt="avatar" style={{ width: '20px', height: '20px', borderRadius: '4px', background: '#0e111a' }} />
              <span style={{ fontWeight: '500', fontSize: '13px', flexGrow: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{friend.name}</span>
              <span className="friend-item-badge">Direct</span>
            </div>
          ))}

        </div>

        {/* Footer */}
        <div style={{ padding: '12px 18px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: isConnected ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: '500' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'currentColor', display: 'inline-block', boxShadow: isConnected ? '0 0 6px var(--accent-green)' : 'none' }}></span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9.5px' }}>{isConnected ? "CONNECTED" : "DISCONNECTED"}</span>
          </div>
          <button onClick={handleLogout} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '11px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', padding: '2px' }}>
            {Icons.Logout()} Log Out
          </button>
        </div>
      </div>

      {/* COLUMN 2: CENTER CHAT TERMINAL (Full screen rest) */}
      <div style={{
        display: isMobile && !mobileShowChat ? 'none' : 'flex',
        flexGrow: 1,
        flexDirection: 'column',
        background: 'var(--bg-main)',
        overflow: 'hidden',
        height: '100%'
      }}>
        
        {/* Chat Pane Header */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-sidebar)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {isMobile && (
              <button 
                onClick={() => setMobileShowChat(false)} 
                style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  color: 'var(--text-main)', 
                  cursor: 'pointer', 
                  padding: '4px 8px 4px 0', 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                Back
              </button>
            )}
            <div style={{ color: 'var(--accent-blue)', display: 'flex' }}>
              {activeTab === 'global' ? Icons.Group() : activeTab === 'bot' ? Icons.Bot() : activeTab.startsWith('group-') ? Icons.Group() : Icons.User()}
            </div>
            <h3 style={{ margin: '0', fontSize: '14px', fontWeight: '600', color: 'var(--text-main)', letterSpacing: '-0.2px' }}>
              {getActiveChatTitle()}
            </h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Summarize button */}
            <button onClick={handleSummarizeChat} style={{ background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234, 179, 8, 0.15)', color: 'var(--accent-primary)', padding: '3px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: '600', cursor: 'pointer' }}>
              Summarize
            </button>

            {/* Media Gallery toggler */}
            <button onClick={openMediaGallery} title="Shared Media Gallery" style={{ background: 'transparent', border: 'none', color: showGallery ? 'var(--accent-primary)' : 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'flex' }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </button>

            {/* P2P Voice & Video Calls */}
            {activeTab.startsWith('friend-') ? (
              <>
                <button onClick={() => startCall('voice')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                </button>
                <button onClick={() => startCall('video')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'flex' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
                </button>
              </>
            ) : null}

            <span style={{ fontSize: '9px', padding: '2px 6px', background: e2eeEnabled ? 'rgba(16, 185, 129, 0.06)' : 'rgba(239, 68, 68, 0.06)', border: e2eeEnabled ? '1px solid rgba(16, 185, 129, 0.15)' : '1px solid rgba(239, 68, 68, 0.15)', color: e2eeEnabled ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: '600', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>
              {e2eeEnabled ? `Encrypted Chat (${securityLevel})` : "Standard Chat"}
            </span>
          </div>
        </div>

        {/* Input Target key if P2P Friend */}
        {activeTab.startsWith('friend-') && (
          <div style={{ padding: '10px 24px', background: 'rgba(255, 255, 255, 0.01)', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '9px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '0.5px', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)' }}>RECIPIENT'S CHAT ID:</span>
            <input type="text" value={targetKey} onChange={(e) => setTargetKey(e.target.value)} placeholder="Paste Chat ID here..." className="workspace-input" style={{ padding: '6px 12px', fontFamily: 'var(--font-mono)', fontSize: '11px', flexGrow: 1 }} />
          </div>
        )}

        {/* Chat Message Stream */}
        <div style={{ flexGrow: 1, overflowY: 'auto', padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {(chatHistory || []).length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '20%', fontSize: '12.5px', fontFamily: 'var(--font-mono)', letterSpacing: '0.5px' }}>
              No messages yet. Send a message to start chatting!
            </div>
          ) : (
            chatHistory.map((msg, index) => {
              const isMe = msg.senderKey === myKey;

              return (
                <div key={index} id={`msg-${msg.id}`} className="msg-bubble-container" style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', position: 'relative' }}>
                  {(activeTab === 'global' || activeTab.startsWith('group-')) && !isMe && (
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '3px', marginLeft: '6px', fontWeight: '500' }}>
                      {msg.senderDisplayName || 'User'}
                    </span>
                  )}

                  {/* Reply Quote Banner */}
                  {msg.parentMessageId && (
                    <div className="reply-quote-container" onClick={() => {
                      const el = document.getElementById(`msg-${msg.parentMessageId}`);
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}>
                      <span style={{ fontWeight: '600' }}>Reply to:</span> "{msg.parentMessageContent}"
                    </div>
                  )}

                  {/* Message Bubble & Hover Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', maxWidth: '70%', flexDirection: isMe ? 'row-reverse' : 'row' }}>
                    
                    <div className="msg-bubble" style={{ 
                      borderRadius: isMe ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
                      background: isMe ? 'var(--bg-bubble-me)' : 'var(--bg-bubble-peer)',
                      border: isMe ? '1px solid rgba(56, 189, 248, 0.12)' : '1px solid var(--border-color)',
                      color: 'var(--text-main)',
                      padding: '10px 14px',
                      boxSizing: 'border-box'
                    }}>
                      
                      {msg.deleted ? (
                        <div style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>This message was deleted</div>
                      ) : editingMessageId === msg.id ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <input type="text" value={editingText} onChange={(e) => setEditingText(e.target.value)} className="workspace-input" style={{ padding: '6px 8px', fontSize: '12px' }} />
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button onClick={handleSaveEdit} className="premium-btn" style={{ padding: '4px 8px', fontSize: '10px', width: 'auto' }}>Save</button>
                            <button onClick={() => setEditingMessageId(null)} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-main)', padding: '4px 8px', fontSize: '10px', cursor: 'pointer', borderRadius: '4px' }}>Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div>{msg.content}</div>
                          {msg.edited && <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontStyle: 'italic', display: 'block', marginTop: '4px' }}>(edited)</span>}
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: '5px' }}>
                        <span style={{ fontSize: '9.5px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                          {msg.timestamp}
                        </span>
                        {/* Status Checkmark */}
                        {isMe && !msg.deleted && (
                          <span className={`status-indicator ${msg.status === 'READ' ? 'status-read' : msg.status === 'DELIVERED' ? 'status-delivered' : 'status-sent'}`}>
                            {msg.status === 'READ' ? '✓✓' : msg.status === 'DELIVERED' ? '✓✓' : '✓'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Hover actions menu (only shown for non-deleted, non-editing messages) */}
                    {!msg.deleted && editingMessageId !== msg.id && (
                      <div className="reaction-picker-container" style={isMe ? { right: '16px' } : { left: '16px' }}>
                        
                        {/* Reply */}
                        <button onClick={() => setReplyingToMessage(msg)} title="Reply" style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>
                        </button>

                        {/* Edit & Delete for own messages */}
                        {isMe && (
                          <>
                            <button onClick={() => handleStartEditing(msg.id, msg.content)} title="Edit" style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}>
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                            </button>
                            <button onClick={() => handleDeleteMessage(msg.id)} title="Delete for Everyone" style={{ background: 'transparent', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', padding: '2px' }}>
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                            </button>
                          </>
                        )}

                      </div>
                    )}
                  </div>

                </div>
              );
            })
          )}
          {activeTab.startsWith('friend-') && targetKey && typingUsers[targetKey] && (
            <div style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', alignSelf: 'flex-start', background: 'var(--bg-bubble-peer)', border: '1px solid var(--border-color)', borderRadius: '12px 12px 12px 4px', maxWidth: '70%', marginBottom: '8px' }}>
              <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>Friend is typing</span>
              <div className="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Panel */}
        <div style={{ padding: '16px 24px', background: 'var(--bg-sidebar)', borderTop: '1px solid var(--border-color)' }}>
          {replyingToMessage && (
            <div className="reply-preview-container" style={{ marginBottom: '8px', borderRadius: '6px' }}>
              <span>Replying to: <strong>{replyingToMessage.senderDisplayName}</strong>: "{replyingToMessage.content}"</span>
              <button onClick={() => setReplyingToMessage(null)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', fontSize: '12px' }}>✕</button>
            </div>
          )}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {/* Self-destruct timer selector */}
            <select value={selfDestructDuration} onChange={(e) => setSelfDestructDuration(Number(e.target.value))} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', padding: '12px 8px', borderRadius: '8px', cursor: 'pointer', outline: 'none', fontSize: '12px' }}>
              <option value={0}>⏱️ Normal</option>
              <option value={5}>⏱️ 5 sec</option>
              <option value={10}>⏱️ 10 sec</option>
              <option value={30}>⏱️ 30 sec</option>
              <option value={60}>⏱️ 1 min</option>
            </select>

            <input type="text" value={message} onChange={(e) => { setMessage(e.target.value); triggerTypingIndicator(); }} onKeyDown={(e) => e.key === 'Enter' && sendMessage()} placeholder="Type a message..." className="workspace-input" style={{ padding: '12px 16px' }} />
            
            <button onClick={sendMessage} className="premium-btn" style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '12px 18px', width: 'auto', borderRadius: '8px' }}>
              Send {Icons.Send()}
            </button>
          </div>
        </div>
      </div>

      {/* ⚙️ SYSTEM SETTINGS MODAL */}
      {isSettingsOpen && (
        <div className="modal-backdrop" onClick={() => setIsSettingsOpen(false)}>
          <div className="settings-modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-main)', margin: '0 0 4px 0' }}>Settings</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 16px 0' }}>Customize your themes, encryption level, and API settings.</p>

            {/* Theme Control */}
            <div className="settings-row">
              <div className="settings-label">
                <span className="settings-title">App Theme</span>
                <span className="settings-desc">Change the visual appearance of the app.</span>
              </div>
              <div className="settings-control">
                <select value={theme} onChange={(e) => saveSettings(e.target.value, securityLevel, e2eeEnabled)}>
                  <option value="slate">Soft Dark (Default)</option>
                  <option value="light">Soft Pastel Light</option>
                  <option value="gold">Soft Gold</option>
                </select>
              </div>
            </div>

            {/* Security Level Control */}
            <div className="settings-row">
              <div className="settings-label">
                <span className="settings-title">Encryption Level</span>
                <span className="settings-desc">Choose the type of encryption to use.</span>
              </div>
              <div className="settings-control">
                <select value={securityLevel} onChange={(e) => saveSettings(theme, e.target.value, e2eeEnabled)}>
                  <option value="Standard">Standard (AES-GCM)</option>
                  <option value="Maximum">Maximum (Double-cipher)</option>
                  <option value="Zero-Knowledge">Zero-Knowledge (Zero traces)</option>
                </select>
              </div>
            </div>

            {/* E2EE Toggle */}
            <div className="settings-row">
              <div className="settings-label">
                <span className="settings-title">Secure Chat (E2EE)</span>
                <span className="settings-desc">Protect messages with end-to-end encryption.</span>
              </div>
              <div className="settings-control">
                <label className="switch">
                  <input type="checkbox" checked={e2eeEnabled} onChange={(e) => saveSettings(theme, securityLevel, e.target.checked)} />
                  <span className="slider"></span>
                </label>
              </div>
            </div>

            {/* Backend URL Control */}
            <div className="settings-row">
              <div className="settings-label">
                <span className="settings-title">Backend API URL</span>
                <span className="settings-desc">Spring Boot backend server remote endpoint.</span>
              </div>
              <div className="settings-control">
                <input type="text" value={backendUrl} onChange={(e) => { setBackendUrl(e.target.value); localStorage.setItem('cx_backend_url', e.target.value); }} className="workspace-input" style={{ width: '220px', padding: '6px 10px', fontSize: '12px' }} />
              </div>
            </div>


            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button onClick={() => setIsSettingsOpen(false)} className="premium-btn" style={{ width: 'auto', padding: '10px 16px', borderRadius: '8px' }}>Done</button>
            </div>
          </div>
        </div>
      )}

      {/* 👥 ADD FRIEND CHANNEL MODAL */}
      {isAddModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAddModalOpen(false)}>
          <div className="premium-auth-card active" style={{ position: 'relative', width: '380px', height: 'auto', padding: '28px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>Add a Friend</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px' }}>Add a friend by entering their public Chat ID.</p>
            
            <form onSubmit={handleAddFriendSubmit}>
              <div className="form-group">
                <label>FRIEND'S NAME</label>
                <input type="text" placeholder="e.g. Mom" value={newFriendName} onChange={(e) => setNewFriendName(e.target.value)} required className="premium-input" style={{ background: 'rgba(255,255,255,0.02)', padding: '10px 12px' }} />
              </div>

              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label>FRIEND'S CHAT ID</label>
                <input type="text" placeholder="Paste Chat ID here..." value={newFriendKey} onChange={(e) => setNewFriendKey(e.target.value)} required className="premium-input" style={{ background: 'rgba(255,255,255,0.02)', padding: '10px 12px', fontFamily: 'var(--font-mono)', fontSize: '11px' }} />
              </div>

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-main)', padding: '8px 14px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" className="premium-btn" style={{ width: 'auto', padding: '8px 16px', borderRadius: '6px', fontSize: '12px' }}>Add Friend</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 👥 CREATE SECURE GROUP MODAL */}
      {isGroupModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsGroupModalOpen(false)}>
          <div className="premium-auth-card active" style={{ position: 'relative', width: '380px', height: 'auto', padding: '28px' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>Create Group</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px' }}>Create an encrypted group chat room.</p>
            
            <form onSubmit={handleAddGroupSubmit}>
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label>GROUP NAME</label>
                <input type="text" placeholder="e.g. Family" value={newGroupName} onChange={(e) => setNewGroupName(e.target.value)} required className="premium-input" style={{ background: 'rgba(255,255,255,0.02)', padding: '10px 12px' }} />
              </div>

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsGroupModalOpen(false)} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-main)', padding: '8px 14px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" className="premium-btn" style={{ width: 'auto', padding: '8px 16px', borderRadius: '6px', fontSize: '12px' }}>Create Group</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🗣️ WEBRTC INCOMING CALL OVERLAY */}
      {isIncomingCall && (
        <div className="modal-backdrop">
          <div className="settings-modal-card" style={{ width: '350px', textAlign: 'center', padding: '30px' }}>
            <h3 style={{ margin: '0 0 10px 0', color: 'var(--text-main)' }}>Incoming Call</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{callerName || callerKey} is calling you...</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
              <button onClick={acceptCall} className="premium-btn" style={{ background: 'var(--accent-green)', color: '#fff', width: 'auto', padding: '10px 20px', borderRadius: '6px' }}>Accept</button>
              <button onClick={endCall} className="premium-btn" style={{ background: 'var(--accent-red)', color: '#fff', width: 'auto', padding: '10px 20px', borderRadius: '6px' }}>Decline</button>
            </div>
          </div>
        </div>
      )}

      {/* 📞 WEBRTC ACTIVE CALL OVERLAY */}
      {callActive && !isIncomingCall && (
        <div className="call-overlay-backdrop">
          <div className="call-overlay-card">
             <div className="video-grid">
               <div className="video-wrapper">
                 <video ref={localVideoRef} autoPlay playsInline muted={true} />
                 <div className="video-label">You</div>
               </div>
               <div className="video-wrapper">
                 <video ref={remoteVideoRef} autoPlay playsInline />
                 <div className="video-label">Friend</div>
               </div>
             </div>
             <div className="call-controls">
               <button onClick={() => {
                 if (localStream) {
                   const audioTrack = localStream.getAudioTracks()[0];
                   if (audioTrack) {
                     audioTrack.enabled = !audioTrack.enabled;
                     setIsMuted(!audioTrack.enabled);
                   }
                 }
               }} className={`call-btn mute ${isMuted ? 'active' : ''}`}>
                 {isMuted ? 'Unmute' : 'Mute'}
               </button>
               <button onClick={() => {
                 if (localStream) {
                   const videoTrack = localStream.getVideoTracks()[0];
                   if (videoTrack) {
                     videoTrack.enabled = !videoTrack.enabled;
                     setIsVideoMuted(!videoTrack.enabled);
                   }
                 }
               }} className={`call-btn video ${isVideoMuted ? 'active' : ''}`}>
                 {isVideoMuted ? 'Cam On' : 'Cam Off'}
               </button>
               <button onClick={endCall} className="call-btn end">
                 Hang Up
               </button>
             </div>
          </div>
        </div>
      )}


      {/* 🧠 AI SUMMARY MODAL */}
      {showSummaryModal && (
        <div className="modal-backdrop" onClick={() => setShowSummaryModal(false)}>
          <div className="settings-modal-card" onClick={(e) => e.stopPropagation()} style={{ width: '480px' }}>
            <h3 style={{ margin: '0 0 4px 0', color: 'var(--text-main)' }}>AI Chat Summary</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 16px 0' }}>Summary generated from recent messages.</p>
            
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '16px', fontSize: '13px', lineHeight: '1.6', color: 'var(--text-main)', maxHeight: '300px', overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
              {aiSummary || "Generating summary..."}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button onClick={() => setShowSummaryModal(false)} className="premium-btn" style={{ width: 'auto', padding: '10px 20px', borderRadius: '8px' }}>Done</button>
            </div>
          </div>
        </div>
      )}

      {/* 🖼️ SHARED MEDIA GALLERY OVERLAY */}
      {showGallery && (
        <div className="modal-backdrop" onClick={() => setShowGallery(false)}>
          <div className="settings-modal-card" onClick={(e) => e.stopPropagation()} style={{ width: '550px' }}>
            <h3 style={{ margin: '0 0 4px 0', color: 'var(--text-main)' }}>Shared Media Gallery</h3>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 16px 0' }}>Extracted links and files shared in this channel.</p>
            
            <div className="gallery-container" style={{ maxHeight: '350px', overflowY: 'auto' }}>
              {mediaGallery.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '12px', textAlign: 'center', padding: '20px' }}>No media shared in this chat yet.</p>
              ) : (
                <div className="gallery-grid">
                  {mediaGallery.map((item, index) => (
                    <div key={index} className="gallery-item" onClick={() => window.open(item.url, '_blank')}>
                      {item.type === 'image' ? (
                        <img src={item.url} alt="Shared Image" />
                      ) : item.type === 'video' ? (
                        <video src={item.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '10px', textAlign: 'center', gap: '4px' }}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                          <span style={{ fontSize: '9px', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>{item.type === 'document' ? 'Doc' : 'Link'}</span>
                        </div>
                      )}
                      <div style={{ position: 'absolute', bottom: '0', insetInline: '0', background: 'rgba(0,0,0,0.6)', padding: '2px 4px', fontSize: '8px', color: '#fff', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.sender}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
              <button onClick={() => setShowGallery(false)} className="premium-btn" style={{ width: 'auto', padding: '10px 20px', borderRadius: '8px' }}>Close</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;