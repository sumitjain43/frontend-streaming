import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, TrendingUp, Clock, Eye } from 'lucide-react';
import { videoAPI, tweetAPI } from '../../services/api';

const SearchComponent = () => {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({
    videos: [],
    tweets: []
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('videos');
  const [filters, setFilters] = useState({
    sortBy: 'createdAt',
    sortType: '-1',
    category: '',
    duration: '',
    dateRange: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const searchInputRef = useRef(null);

  useEffect(() => {
    fetchTrendingTopics();
  }, []);

  // Listen for location changes to update search query
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const queryParam = urlParams.get('q');
    if (queryParam !== null && queryParam !== searchQuery) {
      setSearchQuery(queryParam);
      // Reset active tab to videos when new search is performed
      setActiveTab('videos');
    }
  }, [location.search, searchQuery]);

  useEffect(() => {
    if (searchQuery.trim()) {
      const timeoutId = setTimeout(() => {
        performSearch();
      }, 500);
      return () => clearTimeout(timeoutId);
    } else {
      setSearchResults({ videos: [], tweets: [] });
    }
  }, [searchQuery, filters]);

  const fetchTrendingTopics = async () => {
    try {
      const response = await tweetAPI.getTrendingHashtags();
      setTrendingTopics(response.data.data || []);
    } catch (error) {
      console.error('Error fetching trending topics:', error);
    }
  };

  const performSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    try {
      const [videosResponse, tweetsResponse] = await Promise.all([
        videoAPI.getAllVideos({
          query: searchQuery,
          sortBy: filters.sortBy,
          sortType: filters.sortType,
          page: 1,
          limit: 20
        }),
        tweetAPI.getAllTweets({
          search: searchQuery,
          sortBy: 'trendingScore',
          sortType: '-1',
          page: 1,
          limit: 20
        })
      ]);

      setSearchResults({
        videos: videosResponse.data.data.docs || [],
        tweets: tweetsResponse.data.data || []
      });
    } catch (error) {
      console.error('Error performing search:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTrendingTopicClick = (topic) => {
    setSearchQuery(topic);
    setActiveTab('tweets');
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const videoDate = new Date(date);
    const diffInSeconds = Math.floor((now - videoDate) / 1000);
    
    if (diffInSeconds < 60) return 'now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return `${Math.floor(diffInSeconds / 2592000)}mo ago`;
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults({ videos: [], tweets: [] });
    searchInputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-black py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">Search Results for "{searchQuery}"</h1>
          <p className="text-gray-300">Find videos, tweets, and trending topics</p>
        </motion.div>


        {/* Trending Topics */}
        {!searchQuery && trendingTopics.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-500" />
              Trending Topics
            </h2>
            <div className="flex flex-wrap gap-2">
              {trendingTopics.slice(0, 10).map((topic, index) => (
                <button
                  key={index}
                  onClick={() => handleTrendingTopicClick(topic.hashtag)}
                  className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors text-sm font-medium"
                >
                  #{topic.hashtag}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Filter className="w-4 h-4" />
                <span>Filters</span>
              </button>
              
              {searchQuery && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setActiveTab('videos')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      activeTab === 'videos'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-700 text-white hover:bg-gray-600'
                    }`}
                  >
                    Videos ({searchResults.videos.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('tweets')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      activeTab === 'tweets'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-700 text-white hover:bg-gray-600'
                    }`}
                  >
                    Tweets ({searchResults.tweets.length})
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Filter Options */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-600"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Sort By
                    </label>
                    <select
                      value={filters.sortBy}
                      onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                      className="w-full p-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white"
                    >
                      <option value="createdAt">Date</option>
                      <option value="views">Views</option>
                      <option value="title">Title</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Order
                    </label>
                    <select
                      value={filters.sortType}
                      onChange={(e) => setFilters({ ...filters, sortType: e.target.value })}
                      className="w-full p-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white"
                    >
                      <option value="-1">Newest First</option>
                      <option value="1">Oldest First</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">
                      Duration
                    </label>
                    <select
                      value={filters.duration}
                      onChange={(e) => setFilters({ ...filters, duration: e.target.value })}
                      className="w-full p-2 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 text-white"
                    >
                      <option value="">Any Duration</option>
                      <option value="short">Under 4 minutes</option>
                      <option value="medium">4-20 minutes</option>
                      <option value="long">Over 20 minutes</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Search Results */}
        {searchQuery && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <p className="mt-2 text-gray-600">Searching...</p>
              </div>
            ) : (
              <>
                {/* Video Results */}
                {activeTab === 'videos' && (
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-4">
                      Video Results ({searchResults.videos.length})
                    </h2>
                    {searchResults.videos.length === 0 ? (
                      <div className="text-center py-12 bg-gray-800 rounded-lg border border-gray-600">
                        <p className="text-gray-300">No videos found for "{searchQuery}"</p>
                        <p className="text-sm text-gray-500 mt-2">Try searching for different keywords or check your spelling</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {searchResults.videos.map((video, index) => (
                          <Link key={video._id} to={`/watch/${video._id}`}>
                            <motion.div
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="bg-gray-800 rounded-lg shadow-sm border border-gray-600 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                            >
                              <div className="relative">
                                <img
                                  src={video.thumbnail?.url}
                                  alt={video.title}
                                  className="w-full h-48 object-cover"
                                />
                                <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                                  {formatDuration(video.duration)}
                                </div>
                              </div>
                              <div className="p-4">
                                <h3 className="font-semibold text-white mb-2 line-clamp-2">
                                  {video.title}
                                </h3>
                                <p className="text-sm text-gray-300 mb-3 line-clamp-2">
                                  {video.description}
                                </p>
                                <div className="flex items-center justify-between text-sm text-gray-400">
                                  <span>{video.owner?.fullName}</span>
                                  <div className="flex items-center space-x-3">
                                    <div className="flex items-center space-x-1">
                                      <Eye className="w-4 h-4" />
                                      <span>{video.views}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                      <Clock className="w-4 h-4" />
                                      <span>{formatTimeAgo(video.createdAt)}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Tweet Results */}
                {activeTab === 'tweets' && (
                  <div>
                    <h2 className="text-xl font-semibold text-white mb-4">
                      Tweet Results ({searchResults.tweets.length})
                    </h2>
                    {searchResults.tweets.length === 0 ? (
                      <div className="text-center py-12 bg-gray-800 rounded-lg border border-gray-600">
                        <p className="text-gray-300">No tweets found for "{searchQuery}"</p>
                        <p className="text-sm text-gray-500 mt-2">Try searching for different keywords or check your spelling</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {searchResults.tweets.map((tweet, index) => (
                          <motion.div
                            key={tweet._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-gray-800 rounded-lg shadow-sm border border-gray-600 p-6"
                          >
                            <div className="flex space-x-4">
                              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                <span className="text-white font-semibold">
                                  {tweet.owner?.fullName?.charAt(0) || 'U'}
                                </span>
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <span className="font-semibold text-white">
                                    {tweet.owner?.fullName || 'Unknown User'}
                                  </span>
                                  <span className="text-gray-400">@</span>
                                  <span className="text-gray-400">
                                    {tweet.owner?.username || 'unknown'}
                                  </span>
                                  <span className="text-gray-500">·</span>
                                  <span className="text-sm text-gray-400">
                                    {formatTimeAgo(tweet.createdAt)}
                                  </span>
                                </div>
                                <p className="text-white mb-3">{tweet.content}</p>
                                <div className="flex items-center space-x-6 text-sm text-gray-400">
                                  <span>{tweet.likeCount || 0} likes</span>
                                  <span>{tweet.replyCount || 0} replies</span>
                                  <span>{tweet.retweetCount || 0} retweets</span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* No Search Query State */}
        {!searchQuery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Start Searching</h3>
            <p className="text-gray-300 mb-8">
              Enter a search term to find videos, tweets, and trending topics
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SearchComponent;
