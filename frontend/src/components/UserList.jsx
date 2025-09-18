import React from 'react';
import UserCard from './UserCard'; // Import UserCard

export default function UserList({ users, onUserSelect, selectedUser }) {
  return (
    <>
      {users.map((user) => (
        <UserCard
          key={user._id}
          user={user}
          onUserClick={onUserSelect} // Pass onUserSelect as onUserClick to UserCard
          // You can add an 'isActive' prop to UserCard for styling based on selectedUser
          // isActive={selectedUser?._id === user._id}
        />
      ))}
    </>
  );
}
