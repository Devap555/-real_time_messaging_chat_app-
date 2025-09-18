import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ChatPanel from '../components/ChatPanel';

export default function UserProfile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(`${API_BASE}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const users = response.data;
        const foundUser = users.find(u => u._id === userId);
        if (foundUser) {
          setProfileUser(foundUser);
        } else {
          setError('User not found.');
        }
      } catch (err) {
        console.error('Error fetching user profile:', err);
        setError('Failed to load user profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchUserProfile();
  }, [userId, API_BASE]);

  const handleSendMessage = () => {
    setShowChat(true);
  };

  const handleCloseChat = () => {
    setShowChat(false);
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><p>Loading profile...</p></div>;
  }

  if (error) {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-red-500">{error}</p></div>;
  }

  if (!profileUser) {
    return <div className="min-h-screen flex items-center justify-center"><p>No user data available.</p></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-lg text-center">
        <h1 className="text-3xl font-bold text-blue-600 mb-6">User Profile</h1>
        <div className="flex flex-col items-center mb-6">
          <img
            className="h-32 w-32 rounded-full object-cover mb-4 bg-gray-300"
            src={profileUser.avatar || `https://ui-avatars.com/api/?name=${profileUser.username}&background=random`}
            alt={profileUser.username}
          />
          <p className="text-2xl font-semibold text-gray-900">{profileUser.username}</p>
          <p className="text-md text-gray-500">{profileUser.email}</p>
        </div>

        {currentUser?._id !== profileUser._id && (
          <button
            onClick={handleSendMessage}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Send Message
          </button>
        )}

        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-6 py-3 bg-gray-300 text-gray-800 rounded-lg hover:bg-gray-400 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
      {showChat && profileUser && (
        <ChatPanel contact={profileUser} onClose={handleCloseChat} />
      )}
    </div>
  );
}
