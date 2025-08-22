import React from 'react';
import { Search, Sparkles, Award, Code, Briefcase, CalendarDays } from 'lucide-react';
import { ThemedText } from './ThemeProvider';

const EmptyState = ({ 
  title = "No opportunities found",
  description = "Try adjusting your search or filter criteria",
  icon: IconComponent = Search,
  category
}) => {
  // Get category-specific messaging
  const getCategoryMessage = () => {
    switch (category) {
      case 'scholarship':
        return {
          title: "No scholarships found",
          description: "Try broadening your search criteria or check back later for new opportunities",
          icon: Award
        };
      case 'hackathon':
        return {
          title: "No hackathons found",
          description: "Keep an eye out for upcoming coding competitions and challenges",
          icon: Code
        };
      case 'freelance':
        return {
          title: "No freelance opportunities found",
          description: "New projects are posted regularly, check back soon",
          icon: Briefcase
        };
      case 'event':
        return {
          title: "No events found",
          description: "Stay tuned for upcoming networking and career events",
          icon: CalendarDays
        };
      default:
        return {
          title,
          description,
          icon: IconComponent
        };
    }
  };

  const { title: displayTitle, description: displayDescription, icon: DisplayIcon } = getCategoryMessage();

  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-background-tertiary rounded-full flex items-center justify-center mx-auto mb-4">
        <DisplayIcon className="h-8 w-8 text-text-tertiary" />
      </div>
      <ThemedText variant="h3" className="font-semibold mb-2">
        {displayTitle}
      </ThemedText>
      <ThemedText variant="body" className="text-text-secondary max-w-md mx-auto">
        {displayDescription}
      </ThemedText>
    </div>
  );
};

export default EmptyState;
