import React, { useState } from 'react';
import {
  Search,
  Sparkles,
  Award,
  Code,
  Briefcase,
  CalendarDays
} from 'lucide-react';
import { ThemedButton, ThemedText } from './ThemeProvider';
import ProgressiveOpportunityGrid from './ProgressiveOpportunityGrid';

const OpportunitiesSection = ({
  onSavedOpportunitiesChange,
  savedOpportunities: externalSavedOpportunities,
  onTotalCountChange
}) => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedOpportunities, setSavedOpportunities] = useState(
    externalSavedOpportunities || new Set()
  );



  const categories = [
    { id: 'all', label: 'All Opportunities', icon: Sparkles, color: 'primary' },
    { id: 'scholarship', label: 'Scholarships', icon: Award, color: 'secondary' },
    { id: 'hackathon', label: 'Hackathons', icon: Code, color: 'primary' },
    { id: 'freelance', label: 'Freelancing', icon: Briefcase, color: 'secondary' },
    { id: 'event', label: 'Events', icon: CalendarDays, color: 'primary' }
  ];

  // Handle category change
  const handleCategoryChange = (category) => {
    setActiveCategory(category);
  };

  // Handle search
  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  // Handle save/unsave opportunity
  const handleSaveOpportunity = (opportunityId) => {
    setSavedOpportunities(prev => {
      const newSet = new Set(prev);
      if (newSet.has(opportunityId)) {
        newSet.delete(opportunityId);
      } else {
        newSet.add(opportunityId);
      }

      // Notify parent component of changes
      if (onSavedOpportunitiesChange) {
        onSavedOpportunitiesChange(newSet);
      }

      return newSet;
    });
  };

  // Check if opportunity is saved
  const isOpportunitySaved = (opportunityId) => {
    return savedOpportunities.has(opportunityId);
  };



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <ThemedText variant="h2" className="text-2xl font-bold mb-2 bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            🚀 Opportunities
          </ThemedText>
          <ThemedText variant="body" className="text-text-secondary">
            Discover scholarships, hackathons, freelancing gigs, and events
          </ThemedText>
        </div>
        
        {/* Search Bar */}
        <div className="relative max-w-md w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-text-tertiary transition-colors duration-200" />
          <input
            type="text"
            placeholder="Search opportunities..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-border-primary rounded-xl bg-background-secondary focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 hover:border-primary-300"
          />
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category, index) => {
          const IconComponent = category.icon;
          const isActive = activeCategory === category.id;

          return (
            <div key={category.id}>
              <ThemedButton
                variant={isActive ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => handleCategoryChange(category.id)}
                className={`flex items-center space-x-2 transition-all duration-200 ${
                  isActive
                    ? 'shadow-lg transform scale-105'
                    : 'hover:scale-105 hover:shadow-md'
                }`}
              >
                <IconComponent className="h-4 w-4" />
                <span>{category.label}</span>
              </ThemedButton>
            </div>
          );
        })}
      </div>

      {/* Progressive Opportunities Grid */}
      <ProgressiveOpportunityGrid
        category={activeCategory === 'all' ? null : activeCategory}
        searchQuery={searchQuery}
        onSave={handleSaveOpportunity}
        isOpportunitySaved={isOpportunitySaved}
        onTotalCountChange={onTotalCountChange}
      />
    </div>
  );
};

export default OpportunitiesSection;
