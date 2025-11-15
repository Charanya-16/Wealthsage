// Utility functions for time-based greetings and user name handling

export const getTimeBasedGreeting = (language = 'en') => {
  const hour = new Date().getHours();
  
  const greetings = {
    en: {
      morning: { greeting: "Good Morning", emoji: "🌅", gesture: "Hope you have a wonderful day ahead!" },
      afternoon: { greeting: "Good Afternoon", emoji: "☀️", gesture: "Hope your day is going great!" },
      evening: { greeting: "Good Evening", emoji: "🌆", gesture: "Hope you're having a lovely evening!" },
      night: { greeting: "Good Night", emoji: "🌙", gesture: "Hope you have a peaceful night!" }
    },
    hi: {
      morning: { greeting: "सुप्रभात", emoji: "🌅", gesture: "आपका दिन शुभ हो!" },
      afternoon: { greeting: "नमस्कार", emoji: "☀️", gesture: "आपका दिन अच्छा जा रहा है!" },
      evening: { greeting: "शुभ संध्या", emoji: "🌆", gesture: "आपकी शाम अच्छी बीत रही है!" },
      night: { greeting: "शुभ रात्रि", emoji: "🌙", gesture: "आपकी रात शांतिपूर्ण हो!" }
    },
    es: {
      morning: { greeting: "Buenos Días", emoji: "🌅", gesture: "¡Que tengas un día maravilloso!" },
      afternoon: { greeting: "Buenas Tardes", emoji: "☀️", gesture: "¡Que tengas un gran día!" },
      evening: { greeting: "Buenas Tardes", emoji: "🌆", gesture: "¡Que tengas una hermosa tarde!" },
      night: { greeting: "Buenas Noches", emoji: "🌙", gesture: "¡Que tengas una noche tranquila!" }
    }
  };

  const langGreetings = greetings[language] || greetings.en;
  
  if (hour >= 5 && hour < 12) {
    return langGreetings.morning;
  } else if (hour >= 12 && hour < 17) {
    return langGreetings.afternoon;
  } else if (hour >= 17 && hour < 21) {
    return langGreetings.evening;
  } else {
    return langGreetings.night;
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

export const getFullGreetingMessage = (userProfile, currentUser, language = 'en') => {
  const { greeting, emoji, gesture } = getTimeBasedGreeting(language);
  const { displayName } = getUserDisplayName(userProfile, currentUser);

  return {
    greeting: `${greeting}, ${displayName}!`,
    emoji,
    gesture,
    displayName
  };
};
