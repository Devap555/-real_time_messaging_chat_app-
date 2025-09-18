

import React, { useState, useEffect } from 'react'; // Import useEffect
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ChatPanel from '../components/ChatPanel';
import UserCard from '../components/UserCard';
import UserList from '../components/UserList';
import axios from 'axios'; // Import axios for API calls
// import dummyUsers from '../dummyUsers'; // Remove dummyUsers import

export default function Dashboard() {
  const { user: currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [selectedUser, setSelectedUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [users, setUsers] = useState([]); // State to store real users
  const [loadingUsers, setLoadingUsers] = useState(true); // Loading state for users
  const [errorFetchingUsers, setErrorFetchingUsers] = useState(null); // Error state for fetching users

  // ✅ Backend base URL from AuthContext
  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

  // Fetch users from the backend
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoadingUsers(true);
        const token = localStorage.getItem('accessToken');
        if (!token) {
          setLoadingUsers(false);
          return navigate('/login');
        }
        const res = await axios.get(`${API_BASE}/auth/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Filter out the current user from the list
        const filteredUsers = res.data.filter(u => u._id !== currentUser?._id);
        setUsers(filteredUsers);
        setLoadingUsers(false);
      } catch (err) {
        console.error("Error fetching users:", err);
        setErrorFetchingUsers('Failed to load users.');
        setLoadingUsers(false);
        // Optionally, handle token expiration/invalid token
        if (err.response && (err.response.status === 401 || err.response.status === 403)) {
          navigate('/login');
        }
      }
    };
    if (currentUser) { // Fetch users only if currentUser is available
      fetchUsers();
    }
  }, [currentUser, navigate, API_BASE]); // Re-run when currentUser or navigate changes

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleUserCardClick = (user) => {
    setSelectedUser(user);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const handleBackToUsers = () => {
    setSelectedUser(null);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans overflow-hidden">
      {/* Mobile Sidebar Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-blue-600 text-white shadow-lg transition-transform duration-300 ease-in-out"
      >
        {isSidebarOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 md:w-1/5 bg-white border-r border-gray-200 shadow-lg z-40 transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 md:flex-shrink-0`}
      >
        <div className="flex flex-col h-full p-4">
          <div className="border-b border-gray-200 pb-4 mb-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-blue-700">Deva Chat</h1> {/* Changed from ChatApp to Deva Chat */}
          </div>
          <nav className="flex-1">
            <ul>
              <li className="mb-2">
                <button
                  onClick={() => { setSelectedUser(null); if(window.innerWidth < 768) setIsSidebarOpen(false); }}
                  className={`flex items-center w-full px-4 py-2 rounded-lg text-lg font-medium transition-colors
                    ${!selectedUser ? 'bg-blue-600 text-white' : 'text-white'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h-2A3 3 0 0012 17V7a3 3 0 00-3-3H7a3 3 0 00-3 3v10a3 3 0 003 3h2a3 3 0 003-3v-4m-7-2h10m-7-6h10m-3-6h7v-1.5a2.5 2.5 0 00-2.5-2.5H12a2.5 2.5 0 00-2.5 2.5V4h7v-1.5a2.5 2.5 0 00-2.5-2.5H12a2.5 2.5 0 00-2.5 2.5V4z" />
                  </svg>
                  Users
                </button>
              </li>
            </ul>
          </nav>
          {/* Removed User List from Sidebar */}
          {/* <div className="flex-1 overflow-y-auto custom-scrollbar mt-4">
            {loadingUsers ? (
              <p className="text-center text-gray-500">Loading users...</p>
            ) : errorFetchingUsers ? (
              <p className="text-center text-red-500">{errorFetchingUsers}</p>
            ) : users.length > 0 ? (
              <UserList users={users} onUserSelect={handleUserCardClick} selectedUser={selectedUser} />
            ) : ( 
              <p className="text-center text-gray-500">No other users found.</p>
            )}
          </div> */}
          <div className="mt-auto px-2 py-4 border-t border-gray-200 text-xs text-gray-600 overflow-hidden">
            <p className="truncate">Logged in as: <span className="font-medium">{currentUser?.email || 'N/A'}</span></p> {/* Adjusted padding and font size */}
            <p>User ID: <span className="font-medium">{currentUser?._id || 'N/A'}</span></p>
            <button onClick={handleLogout} className="mt-4 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-sm w-full">
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden md:ml-0 p-4 bg-gray-100">
        {!selectedUser ? (
          loadingUsers ? (
            <p className="text-center text-gray-500 text-xl">Loading users...</p>
          ) : errorFetchingUsers ? (
            <p className="text-center text-red-500 text-xl">{errorFetchingUsers}</p>
          ) : users.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full h-full overflow-y-auto custom-scrollbar p-2 bg-white rounded-xl shadow-lg">
              <UserList users={users} onUserSelect={handleUserCardClick} selectedUser={selectedUser} />
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center text-gray-500 text-xl bg-white rounded-xl shadow-lg">
              No other users found.
            </div>
          )
        ) : (
          <div className="flex flex-1 items-center justify-center p-4">
            <ChatPanel contact={selectedUser} onClose={handleBackToUsers} currentUser={currentUser} />
          </div>
        )}
      </main>
    </div>
  );
}
