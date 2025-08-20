// Utility functions for time-based greetings and user name handling

export const getTimeBasedGreeting = () => {
  const hour = new Date().getHours();
  
  if (hour >= 5 && hour < 12) {
    return {
      greeting: "Good Morning",
      emoji: "🌅",
      gesture: "Hope you have a wonderful day ahead!"
    };
  } else if (hour >= 12 && hour < 17) {
    return {
      greeting: "Good Afternoon", 
      emoji: "☀️",
      gesture: "Hope your day is going great!"
    };
  } else if (hour >= 17 && hour < 21) {
    return {
      greeting: "Good Evening",
      emoji: "🌆", 
      gesture: "Hope you're having a lovely evening!"
    };
  } else {
    return {
      greeting: "Good Night",
      emoji: "🌙",
      gesture: "Hope you have a peaceful night!"
    };
  }
};

export const getUserDisplayName = (userProfile, currentUser) => {
  // Handle null/undefined inputs gracefully
  if (!userProfile && !currentUser) {
    return {
      firstName: "User",
      fullName: "User",
      displayName: "User"
    };
  }

  // Try multiple possible field names from backend
  const firstName = userProfile?.firstName ||
                   userProfile?.first_name ||
                   userProfile?.displayName?.split(' ')[0] ||
                   userProfile?.display_name?.split(' ')[0];

  const lastName = userProfile?.lastName ||
                  userProfile?.last_name ||
                  userProfile?.displayName?.split(' ')[1] ||
                  userProfile?.display_name?.split(' ')[1];

  // If we have first name, use it
  if (firstName) {
    return {
      firstName: firstName,
      fullName: lastName ? `${firstName} ${lastName}` : firstName,
      displayName: firstName
    };
  }

  // Fallback to email username
  if (currentUser?.email) {
    const emailName = currentUser.email.split('@')[0];
    const capitalizedName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
    return {
      firstName: capitalizedName,
      fullName: capitalizedName,
      displayName: capitalizedName
    };
  }

  // Final fallback
  return {
    firstName: "User",
    fullName: "User",
    displayName: "User"
  };
};

export const getFullGreetingMessage = (userProfile, currentUser) => {
  const { greeting, emoji, gesture } = getTimeBasedGreeting();
  const { displayName } = getUserDisplayName(userProfile, currentUser);

  return {
    greeting: `${greeting}, ${displayName}!`,
    emoji,
    gesture,
    displayName
  };
};
