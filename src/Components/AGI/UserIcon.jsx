import React from 'react';

const UserIcon = ({ username }) => {
  let initials = '';

  // Split the username into words
  const nameParts = username.split(' ');

  if (nameParts.length === 1) {
    // If there's only one word, take the first two letters
    initials = nameParts[0].slice(0, 1).toUpperCase();
  } else if (nameParts.length >= 2) {
    // If there are two or more words, take the first letter of the first and second word
    initials =
      nameParts[0].charAt(0).toUpperCase() +
      nameParts[1].charAt(0).toUpperCase();
  }

  return (
    <div className="h-8 w-8 ml-1 rounded-full bg-gray-500 flex justify-center items-center text-white">
      {initials}
    </div>
  );
};

export default UserIcon;
