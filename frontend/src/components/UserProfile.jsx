import React from 'react';

export default function UserProfile({ user, onSendMessage, onClose }) {
  if (!user) {
    return null; // Or a placeholder if no user is selected
  }

  return (
    <div className="fixed inset-0 bg-gray-100 bg-opacity-75 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative transform transition-all duration-300 scale-100 opacity-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex flex-col items-center mb-6 mt-4">
          {user.avatar ? (
            <img
              className="h-28 w-28 rounded-full object-cover mb-4 bg-gray-300 border-4 border-blue-200 shadow-md"
              src={user.avatar}
              alt={user.username}
            />
          ) : (
            <div
              className="h-28 w-28 rounded-full flex items-center justify-center mb-4 bg-blue-500 text-white text-5xl font-bold border-4 border-blue-200 shadow-md"
            >
              {user.username ? user.username.charAt(0).toUpperCase() : ''}
            </div>
          )}
          <h2 className="text-2xl font-bold text-gray-900 mb-1">{user.username}</h2>
          <p className="text-md text-gray-600">{user.email}</p>
        </div>

        <div className="border-t border-gray-200 pt-6 space-y-4">
          <div>
            <p className="text-sm text-gray-500">User ID</p>
            <p className="text-md font-medium text-gray-800">{user._id}</p>
          </div>
          {/* Add more user details as needed */}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={onSendMessage}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
          >
            Send Message
          </button>
        </div>
      </div>
    </div>
  );
}
