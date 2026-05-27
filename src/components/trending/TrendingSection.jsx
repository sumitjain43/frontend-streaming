import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Share2, TrendingUp, Hash, User, Clock } from 'lucide-react';
import { tweetAPI } from '../../services/api';

const TrendingSection = () => {
  const [tweets, setTweets] = useState([]);
  const [trendingHashtags, setTrendingHashtags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newTweet, setNewTweet] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    fetchTrendingData();
  }, []);

  const fetchTrendingData = async () => {
    try {
      const [tweetsResponse, hashtagsResponse] = await Promise.all([
        tweetAPI.getAllTweets(),
        tweetAPI.getTrendingHashtags()
      ]);
      
      setTweets(tweetsResponse.data.data || []);
      setTrendingHashtags(hashtagsResponse.data.data || []);
    } catch (err) {
      setError('Failed to load trending content');
      console.error('Error fetching trending data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePostTweet = async (e) => {
    e.preventDefault();
    if (!newTweet.trim() || newTweet.length > 280) return;

    setPosting(true);
    try {
      await tweetAPI.createTweet({ content: newTweet.trim() });
      setNewTweet('');
      fetchTrendingData(); // Refresh the feed
    } catch (err) {
      console.error('Error posting tweet:', err);
    } finally {
      setPosting(false);
    }
  };

  const handleLikeTweet = async (tweetId) => {
    try {
      await tweetAPI.toggleLike(tweetId);
      fetchTrendingData(); // Refresh to update like counts
    } catch (err) {
      console.error('Error liking tweet:', err);
    }
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const tweetDate = new Date(date);
    const diffInSeconds = Math.floor((now - tweetDate) / 1000);
    
    if (diffInSeconds < 60) return 'now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    return `${Math.floor(diffInSeconds / 86400)}d`;
  };

  const highlightHashtags = (text) => {
    return text.split(/(\s+)/).map((word, index) => {
      if (word.startsWith('#')) {
        return (
          <span key={index} className="text-blue-500 hover:text-blue-600 cursor-pointer">
            {word}
          </span>
        );
      }
      if (word.startsWith('@')) {
        return (
          <span key={index} className="text-blue-500 hover:text-blue-600 cursor-pointer">
            {word}
          </span>
        );
      }
      return word;
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse"></div>
        <div className="space-y-4">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="bg-white rounded-lg p-4 shadow-sm">
              <div className="flex space-x-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center space-x-2"
      >
        <TrendingUp className="w-6 h-6 text-blue-500" />
        <h2 className="text-2xl font-bold text-gray-900">Trending</h2>
      </motion.div>

      {/* Post Tweet Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
      >
        <form onSubmit={handlePostTweet} className="space-y-4">
          <div>
            <textarea
              value={newTweet}
              onChange={(e) => setNewTweet(e.target.value)}
              placeholder="What's happening?"
              className="w-full p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
              maxLength={280}
            />
            <div className="flex justify-between items-center mt-2">
              <span className={`text-sm ${newTweet.length > 260 ? 'text-red-500' : 'text-gray-500'}`}>
                {newTweet.length}/280
              </span>
              <button
                type="submit"
                disabled={!newTweet.trim() || newTweet.length > 280 || posting}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {posting ? 'Posting...' : 'Tweet'}
              </button>
            </div>
          </div>
        </form>
      </motion.div>

      {/* Trending Hashtags */}
      {trendingHashtags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Hash className="w-5 h-5 mr-2 text-blue-500" />
            Trending Topics
          </h3>
          <div className="space-y-3">
            {trendingHashtags.slice(0, 5).map((hashtag, index) => (
              <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex items-center space-x-3">
                  <span className="text-blue-500 font-medium">#{hashtag.hashtag}</span>
                  <span className="text-sm text-gray-500">{hashtag.count} tweets</span>
                </div>
                <TrendingUp className="w-4 h-4 text-green-500" />
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Tweets Feed */}
      <div className="space-y-4">
        {tweets.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200"
          >
            <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tweets yet</h3>
            <p className="text-gray-500">Be the first to share what's on your mind!</p>
          </motion.div>
        ) : (
          tweets.map((tweet, index) => (
            <motion.div
              key={tweet._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex space-x-4">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                </div>

                {/* Tweet Content */}
                <div className="flex-1 min-w-0">
                  {/* Header */}
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="font-semibold text-gray-900">
                      {tweet.owner?.fullName || 'Unknown User'}
                    </span>
                    <span className="text-gray-500">@</span>
                    <span className="text-gray-500">
                      {tweet.owner?.username || 'unknown'}
                    </span>
                    <span className="text-gray-400">·</span>
                    <div className="flex items-center space-x-1 text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span className="text-sm">{formatTimeAgo(tweet.createdAt)}</span>
                    </div>
                  </div>

                  {/* Tweet Text */}
                  <div className="text-gray-900 mb-4 leading-relaxed">
                    {highlightHashtags(tweet.content)}
                  </div>

                  {/* Engagement */}
                  <div className="flex items-center space-x-6">
                    <button
                      onClick={() => handleLikeTweet(tweet._id)}
                      className="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors"
                    >
                      <Heart className="w-4 h-4" />
                      <span className="text-sm">{tweet.likeCount || 0}</span>
                    </button>
                    
                    <button className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors">
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-sm">{tweet.replyCount || 0}</span>
                    </button>
                    
                    <button className="flex items-center space-x-2 text-gray-500 hover:text-green-500 transition-colors">
                      <Share2 className="w-4 h-4" />
                      <span className="text-sm">{tweet.retweetCount || 0}</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <p className="text-red-700">{error}</p>
        </motion.div>
      )}
    </div>
  );
};

export default TrendingSection;
