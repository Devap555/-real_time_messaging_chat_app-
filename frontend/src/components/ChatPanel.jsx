import React, { useState, useRef, useEffect } from 'react';
import { format } from 'timeago.js';
import io from 'socket.io-client'; // Import socket.io-client
import axios from 'axios'; // Import axios

const SOCKET_ENDPOINT = import.meta.env.VITE_API_BASE ? new URL(import.meta.env.VITE_API_BASE).origin : 'http://localhost:5000';

export default function ChatPanel({ contact, onClose, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showChatInterface, setShowChatInterface] = useState(false);
  const messagesEndRef = useRef(null);
  const socket = useRef(null); // Socket.io instance

  useEffect(() => {
    if (!currentUser || !currentUser._id) return; // Only proceed if currentUser is valid

    // Initialize socket connection if not already connected or if user changes
    if (!socket.current) {
      socket.current = io(SOCKET_ENDPOINT);

      socket.current.on('connect', () => {
        console.log('ChatPanel Socket connected', socket.current.id);
        socket.current.emit('join', currentUser._id); // Emit join event with current user ID
      });

      socket.current.on('disconnect', () => {
        console.log('ChatPanel Socket disconnected');
      });

      socket.current.on('error', (err) => {
        console.error('ChatPanel Socket error:', err);
      });
    }

    // Listener for receiving messages
    const handleReceiveMessage = (message) => {
      console.log('Received message in ChatPanel:', message);
      // Only add if the message is for the current chat (sender or receiver is current user/contact)
      if ((message.sender === currentUser._id && message.receiver === contact._id) ||
          (message.sender === contact._id && message.receiver === currentUser._id)) {
        setMessages((prevMessages) => {
          // Prevent duplicate messages if optimistic update already added it
          if (prevMessages.find(msg => msg._id === message._id)) {
            return prevMessages;
          }
          return [...prevMessages, message];
        });
      }
    };

    socket.current.on('receive_message', handleReceiveMessage);

    // Cleanup function
    return () => {
      if (socket.current) {
        socket.current.off('receive_message', handleReceiveMessage);
        // Optionally, disconnect if this is the only component using the socket
        // socket.current.disconnect();
        // socket.current = null;
      }
    };
  }, [currentUser, contact]); // Re-run effect if currentUser or contact changes

  // ✅ Fetch chat history when contact or currentUser changes, or when chat interface is opened
  useEffect(() => {
    const fetchChatHistory = async () => {
      if (!contact || !currentUser || !showChatInterface) return;
      try {
        const token = localStorage.getItem('accessToken');
        if (!token) return;
        const res = await axios.get(`${SOCKET_ENDPOINT}/api/chat/${contact._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMessages(res.data);
      } catch (err) {
        console.error("Error fetching chat history:", err);
      }
    };

    fetchChatHistory();

    return () => {
      // No specific cleanup needed here for chat history fetch
    };
  }, [currentUser, contact, showChatInterface]); // Re-run effect if currentUser, contact, or showChatInterface changes

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;

    // Ensure currentUser and currentUser._id are available before sending
    if (!currentUser || !currentUser._id) {
      console.error("Error: Current user not available for sending message.");
      return; // Prevent sending message if sender is not identified
    }

    const messageData = {
      // Generate a temporary _id for optimistic update
      _id: `temp-${Date.now()}`,
      sender: currentUser._id,
      receiver: contact._id,
      message: newMessage,
      createdAt: new Date().toISOString(),
    };

    // Emit message via socket
    if (socket.current) {
      socket.current.emit('send_message', messageData); // Emit to backend
    }

    // Optimistic update: Add message to local state immediately
    setMessages((prevMessages) => [...prevMessages, messageData]);
    setNewMessage('');
  };

  const handleOpenChat = () => {
    setShowChatInterface(true);
  };

  return (
    <div className="w-full max-w-3xl p-6 h-[600px] bg-white rounded-xl shadow-xl flex flex-col relative transform transition-all duration-300 scale-100 opacity-100">
        {/* Profile Header (Always visible in this panel) */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-blue-600 text-white rounded-t-xl">
          <div className="flex items-center">
            {contact.avatar ? (
              <img
                className="h-10 w-10 rounded-full object-cover mr-3 bg-gray-300"
                src={contact.avatar}
                alt={contact.username}
              />
            ) : (
              <div
                className="h-10 w-10 rounded-full flex items-center justify-center mr-3 bg-blue-400 text-white text-lg font-semibold"
              >
                {contact.email ? contact.email.charAt(0).toUpperCase() : ''}
              </div>
            )}
            <h3 className="text-lg font-semibold">{contact.username}</h3>
          </div>
          <button onClick={onClose} className="text-white hover:text-gray-200 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {!showChatInterface ? (
          // User Profile View
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            {contact.avatar ? (
              <img
                className="h-28 w-28 rounded-full object-cover mb-4 bg-gray-300 border-4 border-blue-200 shadow-md"
                src={contact.avatar}
                alt={contact.username}
              />
            ) : (
              <div
                className="h-28 w-28 rounded-full flex items-center justify-center mb-4 bg-blue-500 text-white text-5xl font-bold border-4 border-blue-200 shadow-md"
              >
                {contact.email ? contact.email.charAt(0).toUpperCase() : ''}
              </div>
            )}
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{contact.username}</h2>
            <p className="text-md text-gray-600 mb-6">{contact.email}</p>

            <button
              onClick={handleOpenChat}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
            >
              Send Message
            </button>
          </div>
        ) : (
          // Chat Interface
          <>
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50 custom-scrollbar">
              {messages.length === 0 && (
                <p className="text-center text-gray-500">No messages yet. Say hello!</p>
              )}
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`flex ${msg.sender === currentUser._id ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-xl shadow-sm relative ${msg.sender === currentUser._id
                      ? 'bg-blue-500 text-white rounded-br-none'
                      : 'bg-gray-200 text-gray-800 rounded-bl-none'
                    }`}
                  >
                    <p className="text-sm mb-1">{msg.message}</p>
                    <span className="text-xs opacity-80 block text-right">{format(msg.createdAt)}</span>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="border-t border-gray-200 p-4 flex bg-white rounded-b-xl">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 p-3 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition-colors shadow-md"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </form>
          </>
        )}
      </div>
  );
}
