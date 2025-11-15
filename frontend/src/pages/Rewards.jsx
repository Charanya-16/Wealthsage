import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Gift, 
  Star, 
  Trophy, 
  Target,
  CheckCircle,
  Clock,
  Award,
  Zap,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { ThemedCard, ThemedButton, ThemedText } from '../components/ThemeProvider';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const Rewards = () => {
  const { currentUser } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('achievements');
  const [rewards, setRewards] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userPoints, setUserPoints] = useState(1250);

  useEffect(() => {
    loadRewardsData();
  }, []);

  const loadRewardsData = async () => {
    try {
      setLoading(true);
      
      // Get session token for authentication
      const sessionToken = localStorage.getItem('session_token');
      const headers = {
        'Content-Type': 'application/json',
        ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
      };
      
      // Fetch points and achievements from API
      const [pointsResponse, achievementsResponse] = await Promise.all([
        fetch('/api/rewards/points', { headers }),
        fetch('/api/rewards/achievements', { headers })
      ]);
      
      if (pointsResponse.ok) {
        const pointsData = await pointsResponse.json();
        if (pointsData.success && pointsData.points) {
          setUserPoints(pointsData.points.total_points || 0);
        }
      }
      
      let allRewards = [];
      if (achievementsResponse.ok) {
        const achievementsData = await achievementsResponse.json();
        if (achievementsData.success && achievementsData.achievements) {
          allRewards = achievementsData.achievements;
          setAchievements(achievementsData.achievements.filter(a => a.is_unlocked));
        }
      }
      
      // Transform API data to component format
      if (allRewards.length > 0) {
        // Map API achievements to rewards format
        const transformedRewards = allRewards.map(achievement => ({
          id: achievement.id,
          title: achievement.title,
          description: achievement.description,
          points: achievement.points,
          category: achievement.category,
          icon: achievement.icon,
          color: achievement.color,
          isUnlocked: achievement.is_unlocked || false,
          unlockedAt: achievement.unlocked_at,
          progress: achievement.progress
        }));
        setRewards(transformedRewards);
      } else {
        // Fallback: show empty state if no data
        setRewards([]);
      }
    } catch (error) {
      console.error('Error loading rewards data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'common': return 'text-gray-600 bg-gray-100';
      case 'uncommon': return 'text-green-600 bg-green-100';
      case 'rare': return 'text-blue-600 bg-blue-100';
      case 'epic': return 'text-purple-600 bg-purple-100';
      case 'legendary': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const unlockedRewards = rewards.filter(reward => reward.isUnlocked);
  const lockedRewards = rewards.filter(reward => !reward.isUnlocked);
  const totalPoints = achievements.reduce((sum, achievement) => sum + achievement.points, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4"></div>
          <ThemedText variant="body" className="text-text-secondary">Loading rewards data...</ThemedText>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <ThemedText variant="h1" className="text-white mb-2">
                Rewards & Achievements
              </ThemedText>
              <ThemedText variant="body" className="text-pink-100">
                Earn points and unlock rewards for your financial progress
              </ThemedText>
            </div>
            <div className="text-right">
              <ThemedText variant="h2" className="text-white font-bold">
                {userPoints.toLocaleString()}
              </ThemedText>
              <ThemedText variant="body" className="text-pink-100">
                Total Points
              </ThemedText>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Points Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Current Points
                </ThemedText>
                <ThemedText variant="h3" className="text-pink-600 font-bold">
                  {userPoints.toLocaleString()}
                </ThemedText>
              </div>
              <Star className="w-8 h-8 text-pink-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Achievements
                </ThemedText>
                <ThemedText variant="h3" className="text-blue-600 font-bold">
                  {achievements.length}
                </ThemedText>
              </div>
              <Trophy className="w-8 h-8 text-blue-600" />
            </div>
          </ThemedCard>

          <ThemedCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <ThemedText variant="small" className="text-text-secondary mb-1">
                  Rewards Unlocked
                </ThemedText>
                <ThemedText variant="h3" className="text-green-600 font-bold">
                  {unlockedRewards.length}
                </ThemedText>
              </div>
              <Gift className="w-8 h-8 text-green-600" />
            </div>
          </ThemedCard>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-8">
          <button
            onClick={() => setActiveTab('achievements')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'achievements'
                ? 'bg-white text-pink-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Trophy className="h-4 w-4 inline mr-2" />
            Achievements
          </button>
          <button
            onClick={() => setActiveTab('rewards')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'rewards'
                ? 'bg-white text-pink-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Gift className="h-4 w-4 inline mr-2" />
            Rewards
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'leaderboard'
                ? 'bg-white text-pink-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Award className="h-4 w-4 inline mr-2" />
            Leaderboard
          </button>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'achievements' && (
            <motion.div
              key="achievements"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {achievements.map((achievement) => (
                  <ThemedCard key={achievement.id} className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="text-3xl">{achievement.icon}</div>
                      <div className="flex-1">
                        <ThemedText variant="h4" className="font-bold">
                          {achievement.title}
                        </ThemedText>
                        <ThemedText variant="small" className="text-text-secondary">
                          +{achievement.points} points
                        </ThemedText>
                      </div>
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <ThemedText variant="body" className="text-text-secondary mb-4">
                      {achievement.description}
                    </ThemedText>
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRarityColor(achievement.rarity)}`}>
                        {achievement.rarity}
                      </span>
                      <ThemedText variant="small" className="text-text-secondary">
                        {achievement.unlockedAt}
                      </ThemedText>
                    </div>
                  </ThemedCard>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'rewards' && (
            <motion.div
              key="rewards"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {/* Unlocked Rewards */}
              <div className="mb-8">
                <ThemedText variant="h3" className="mb-6">Unlocked Rewards</ThemedText>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {unlockedRewards.map((reward) => (
                    <ThemedCard key={reward.id} className="p-6">
                      <div className={`w-full h-32 bg-gradient-to-r ${reward.color} rounded-lg flex items-center justify-center mb-4`}>
                        <span className="text-4xl">{reward.icon}</span>
                      </div>
                      <ThemedText variant="h4" className="font-bold mb-2">
                        {reward.title}
                      </ThemedText>
                      <ThemedText variant="body" className="text-text-secondary mb-4">
                        {reward.description}
                      </ThemedText>
                      <div className="flex items-center justify-between">
                        <ThemedText variant="small" className="text-text-secondary">
                          +{reward.points} points
                        </ThemedText>
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                    </ThemedCard>
                  ))}
                </div>
              </div>

              {/* Locked Rewards */}
              <div>
                <ThemedText variant="h3" className="mb-6">Available Rewards</ThemedText>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {lockedRewards.map((reward) => (
                    <ThemedCard key={reward.id} className="p-6 opacity-75">
                      <div className={`w-full h-32 bg-gradient-to-r ${reward.color} rounded-lg flex items-center justify-center mb-4 relative`}>
                        <span className="text-4xl">{reward.icon}</span>
                        <div className="absolute top-2 right-2">
                          <Clock className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <ThemedText variant="h4" className="font-bold mb-2">
                        {reward.title}
                      </ThemedText>
                      <ThemedText variant="body" className="text-text-secondary mb-4">
                        {reward.description}
                      </ThemedText>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <ThemedText variant="small" className="text-text-secondary">
                            Progress
                          </ThemedText>
                          <ThemedText variant="small" className="font-medium">
                            {reward.progress}%
                          </ThemedText>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-pink-500 to-rose-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${reward.progress}%` }}
                          ></div>
                        </div>
                        <div className="flex items-center justify-between">
                          <ThemedText variant="small" className="text-text-secondary">
                            +{reward.points} points
                          </ThemedText>
                          <Clock className="w-4 h-4 text-text-secondary" />
                        </div>
                      </div>
                    </ThemedCard>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'leaderboard' && (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              <ThemedCard className="p-6">
                <ThemedText variant="h3" className="mb-6">Community Leaderboard</ThemedText>
                <div className="space-y-4">
                  {[
                    { rank: 1, name: 'Sarah Johnson', points: 5420, avatar: '👑' },
                    { rank: 2, name: 'Mike Chen', points: 4890, avatar: '🥈' },
                    { rank: 3, name: 'Emily Davis', points: 4320, avatar: '🥉' },
                    { rank: 4, name: 'Alex Rodriguez', points: 3890, avatar: '🏅' },
                    { rank: 5, name: 'You', points: userPoints, avatar: '👤', isCurrentUser: true }
                  ].map((user) => (
                    <div
                      key={user.rank}
                      className={`flex items-center justify-between p-4 rounded-lg ${
                        user.isCurrentUser ? 'bg-primary-50 border-2 border-primary-200' : 'bg-background-secondary'
                      }`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="text-2xl">{user.avatar}</div>
                        <div>
                          <ThemedText variant="body" className="font-medium">
                            {user.name}
                          </ThemedText>
                          <ThemedText variant="small" className="text-text-secondary">
                            Rank #{user.rank}
                          </ThemedText>
                        </div>
                      </div>
                      <div className="text-right">
                        <ThemedText variant="body" className="font-bold">
                          {user.points.toLocaleString()}
                        </ThemedText>
                        <ThemedText variant="small" className="text-text-secondary">
                          points
                        </ThemedText>
                      </div>
                    </div>
                  ))}
                </div>
              </ThemedCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Rewards;