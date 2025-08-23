import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import OpportunityCard from './OpportunityCard';
import LoadingSpinner from './LoadingSpinner';
import { opportunitiesAPI } from '../services/api';

const ProgressiveOpportunityGrid = ({ 
  category, 
  searchQuery, 
  onSave, 
  isOpportunitySaved 
}) => {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [currentOffset, setCurrentOffset] = useState(0);
  const [totalLoaded, setTotalLoaded] = useState(0);

  const BATCH_SIZE = 5;

  // Load initial batch
  const loadInitialBatch = useCallback(async () => {
    setLoading(true);
    setError(null);
    setOpportunities([]);
    setCurrentOffset(0);
    setTotalLoaded(0);

    try {
      const data = await opportunitiesAPI.getOpportunities(category, BATCH_SIZE, 0);
      const batch = data.opportunities || [];
      
      setOpportunities(batch);
      setHasMore(data.hasMore || false);
      setCurrentOffset(data.nextOffset || BATCH_SIZE);
      setTotalLoaded(batch.length);

      // Auto-load next batches with delay
      if (data.hasMore) {
        setTimeout(() => loadNextBatch(data.nextOffset || BATCH_SIZE), 1000);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [category]);

  // Load next batch
  const loadNextBatch = useCallback(async (offset) => {
    if (!hasMore || loadingMore) return;

    setLoadingMore(true);
    try {
      const data = await opportunitiesAPI.getOpportunities(category, BATCH_SIZE, offset);
      const batch = data.opportunities || [];
      
      if (batch.length > 0) {
        // Add batch with animation delay
        setTimeout(() => {
          setOpportunities(prev => [...prev, ...batch]);
          setHasMore(data.hasMore || false);
          setCurrentOffset(data.nextOffset || offset + BATCH_SIZE);
          setTotalLoaded(prev => prev + batch.length);

          // Auto-load next batch if available
          if (data.hasMore) {
            setTimeout(() => loadNextBatch(data.nextOffset || offset + BATCH_SIZE), 1500);
          }
        }, 300);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error('Error loading more opportunities:', err);
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, [category, hasMore, loadingMore]);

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
  }, [loadInitialBatch]);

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
      {/* Progress Indicator */}
      {(loading || loadingMore || hasMore) && (
        <div className="text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-50 rounded-full">
            {loadingMore && <LoadingSpinner size="sm" />}
            <span className="text-sm text-primary-600 font-medium">
              {loading ? 'Loading opportunities...' : 
               loadingMore ? `Loading more... (${totalLoaded} loaded)` :
               hasMore ? `${totalLoaded} loaded, more coming...` : 
               `All ${totalLoaded} opportunities loaded`}
            </span>
          </div>
        </div>
      )}

      {/* Opportunities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredOpportunities.map((opportunity, index) => (
            <motion.div
              key={opportunity.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ 
                duration: 0.4, 
                delay: (index % BATCH_SIZE) * 0.1,
                ease: "easeOut"
              }}
            >
              <OpportunityCard
                opportunity={opportunity}
                onSave={onSave}
                isSaved={isOpportunitySaved(opportunity.id)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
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

      {/* Load More Button (Manual) */}
      {!loading && !loadingMore && hasMore && (
        <div className="text-center">
          <button
            onClick={() => loadNextBatch(currentOffset)}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            Load More Opportunities
          </button>
        </div>
      )}
    </div>
  );
};

export default ProgressiveOpportunityGrid;
