import React from 'react';

export default function UserCard({ user, onUserClick }) {
  return (
    <div
      onClick={() => onUserClick(user)}
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer p-6 flex flex-col items-center text-center border border-gray-200 hover:border-blue-300"
    >
      {user.avatar ? (
        <img
          className="w-24 h-24 rounded-full object-cover mb-4 bg-gray-300 border-4 border-blue-300"
          src={user.avatar}
          alt={user.username}
        />
      ) : (
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center mb-4 bg-blue-500 text-white text-4xl font-bold border-4 border-blue-300"
        >
          {user.username ? user.username.charAt(0).toUpperCase() : ''}
        </div>
      )}
      <h3 className="text-xl font-semibold text-gray-900 mb-1 truncate w-full">{user.username}</h3>
      <p className="text-sm text-gray-600 truncate w-full">{user.email}</p>
      {user._id && <p className="text-xs text-gray-400 mt-1 truncate w-full">ID: {user._id}</p>} {/* Display User ID */}
    </div>
  );
}
