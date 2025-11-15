import React, { useState, useEffect, useCallback } from 'react';
import OpportunityCard from './OpportunityCard';
import LoadingSpinner from './LoadingSpinner';
import { opportunitiesAPI } from '../services/api';

const ProgressiveOpportunityGrid = ({
  category,
  searchQuery,
  onSave,
  isOpportunitySaved,
  onTotalCountChange
}) => {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [currentOffset, setCurrentOffset] = useState(0);
  const [totalLoaded, setTotalLoaded] = useState(0);

  const BATCH_SIZE = 10; // Load 10 items at a time

  // Load initial batch
  const loadInitialBatch = useCallback(async () => {
    setLoading(true);
    setError(null);
    setOpportunities([]);
    setCurrentOffset(0);
    setTotalLoaded(0);
    setHasMore(true);

    try {
      const data = await opportunitiesAPI.getOpportunities(category, BATCH_SIZE, 0);
      const batch = data.opportunities || [];
      
      setOpportunities(batch);
      setHasMore(data.hasMore || false);
      setCurrentOffset(data.nextOffset || BATCH_SIZE);
      setTotalLoaded(batch.length);

      // Notify parent of total count
      if (onTotalCountChange) {
        onTotalCountChange(data.total || batch.length);
      }

      // NO auto-loading - user clicks button to load more
    } catch (err) {
      console.error('Error loading opportunities from backend:', err);
      setError(err.message || 'Failed to fetch opportunities. Please try again later.');
      setOpportunities([]);
    } finally {
      setLoading(false);
    }
  }, [category, onTotalCountChange]);

  // Load next batch - only when button is clicked
  const loadNextBatch = useCallback(async () => {
    if (!hasMore || loadingMore) return;

    setLoadingMore(true);
    setError(null);
    
    try {
      const data = await opportunitiesAPI.getOpportunities(category, BATCH_SIZE, currentOffset);
      const batch = data.opportunities || [];
      
      if (batch.length > 0) {
        setOpportunities(prev => [...prev, ...batch]);
        setHasMore(data.hasMore || false);
        setCurrentOffset(data.nextOffset || currentOffset + BATCH_SIZE);
        setTotalLoaded(prev => prev + batch.length);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error('Error loading more opportunities:', err);
      setError(err.message || 'Failed to load more opportunities.');
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, [category, hasMore, loadingMore, currentOffset]);

  // Filter opportunities based on search
  const filteredOpportunities = opportunities.filter(opp => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      opp.title?.toLowerCase().includes(query) ||
      opp.description?.toLowerCase().includes(query) ||
      opp.source?.toLowerCase().includes(query)
    );
  });

  // Load initial data when category changes
  useEffect(() => {
    loadInitialBatch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  // Handle search changes
  useEffect(() => {
    if (searchQuery) {
      // For search, we filter existing results
      // In a real app, you might want to search on the server
    }
  }, [searchQuery]);

  if (loading && opportunities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-text-secondary">Loading opportunities...</p>
      </div>
    );
  }

  if (error && opportunities.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-red-600 text-2xl">⚠️</span>
        </div>
        <h3 className="font-semibold mb-2 text-red-900">Error Loading Opportunities</h3>
        <p className="text-text-secondary mb-4">{error}</p>
        <button 
          onClick={loadInitialBatch}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Opportunities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOpportunities.map((opportunity, index) => (
          <div key={opportunity.id}>
            <OpportunityCard
              opportunity={opportunity}
              onSave={onSave}
              isSaved={isOpportunitySaved(opportunity.id)}
            />
          </div>
        ))}
      </div>

      {/* No Results */}
      {!loading && filteredOpportunities.length === 0 && opportunities.length > 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-background-tertiary rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-text-tertiary text-2xl">🔍</span>
          </div>
          <h3 className="font-semibold mb-2">No matching opportunities</h3>
          <p className="text-text-secondary">
            Try adjusting your search criteria
          </p>
        </div>
      )}

      {/* Load More Button */}
      {!loading && !loadingMore && hasMore && (
        <div className="text-center">
          <button
            onClick={loadNextBatch}
            disabled={loadingMore}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Load More ({totalLoaded} loaded)
          </button>
        </div>
      )}

      {/* Loading more indicator */}
      {loadingMore && (
        <div className="text-center py-4">
          <LoadingSpinner size="sm" />
          <p className="text-sm text-text-secondary mt-2">Loading more opportunities...</p>
        </div>
      )}

      {/* End message */}
      {!loading && !hasMore && opportunities.length > 0 && (
        <div className="text-center py-6">
          <p className="text-sm text-text-secondary">
            All opportunities loaded • {totalLoaded} total
          </p>
        </div>
      )}
    </div>
  );
};

export default ProgressiveOpportunityGrid;
