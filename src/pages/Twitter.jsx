import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Twitter, TrendingUp, Users, Hash, MessageCircle, Repeat2, Heart, Share, MoreHorizontal } from 'lucide-react';
import TweetComposer from '../components/tweet/TweetComposer';
import TweetCard from '../components/tweet/TweetCard';
import { tweetAPI } from '../services/api';

const TwitterPage = () => {
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trending, setTrending] = useState([]);

  useEffect(() => {
    fetchTweets();
    fetchTrending();
  }, []);

  const fetchTweets = async () => {
    try {
      const response = await tweetAPI.getAllTweets();
      setTweets(response.data.data || []);
    } catch (error) {
      console.error('Error fetching tweets:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTrending = async () => {
    try {
      const response = await tweetAPI.getTrendingHashtags();
      setTrending(response.data.data || []);
    } catch (error) {
      console.error('Error fetching trending:', error);
    }
  };

  const handleTweetPosted = () => {
    fetchTweets(); // Refresh tweets after posting
  };

  const handleTweetDelete = (tweetId) => {
    setTweets(prev => prev.filter(tweet => tweet._id !== tweetId));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-40 glass-neon border-b border-border px-6 py-4"
      >
        <div className="flex items-center space-x-3">
          <div>
            <h1 className="text-2xl font-bold text-gradient glitch" data-text="">
               #Twiter
            </h1>
            <p className="text-muted-foreground text-sm">Share your thoughts with the world</p>
          </div>
        </div>
      </motion.div>

      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Feed */}
          <div className="lg:col-span-3">
            {/* Tweet Composer */}
            <TweetComposer onTweetPosted={handleTweetPosted} />

            {/* Tweets Feed */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="glass rounded-2xl p-6 animate-pulse"
                    >
                      <div className="flex space-x-3">
                        <div className="w-12 h-12 bg-secondary rounded-full"></div>
                        <div className="flex-1 space-y-3">
                          <div className="h-4 bg-secondary rounded w-1/4"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-secondary rounded"></div>
                            <div className="h-4 bg-secondary rounded w-3/4"></div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : tweets.length > 0 ? (
                tweets.map((tweet) => (
                  <TweetCard
                    key={tweet._id}
                    tweet={tweet}
                    onTweetDelete={handleTweetDelete}
                  />
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12"
                >
                  <svg className="w-16 h-16 text-muted-foreground mx-auto mb-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                  <h3 className="text-xl font-semibold text-foreground mb-2">No posts yet</h3>
                  <p className="text-muted-foreground">Be the first to share something amazing!</p>
                </motion.div>
              )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Trending Topics */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass rounded-2xl p-6 mb-6 sticky top-24"
            >
              <div className="flex items-center space-x-2 mb-4">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-foreground">Trending</h3>
              </div>

              {trending.length > 0 ? (
                <div className="space-y-3">
                  {trending.slice(0, 5).map((trend, index) => (
                    <motion.div
                      key={trend._id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-secondary/50 transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="font-medium text-primary">#{trend.hashtag}</p>
                        <p className="text-sm text-muted-foreground">{trend.count} tweets</p>
                      </div>
                      <Hash className="w-4 h-4 text-muted-foreground" />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">No trending topics yet</p>
              )}
            </motion.div>

            {/* Stats Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="glass rounded-2xl p-6"
            >
              <div className="flex items-center space-x-2 mb-4">
                <Users className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-foreground">Community</h3>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Total Posts</span>
                  <span className="font-bold text-primary">{tweets.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Active Users</span>
                  <span className="font-bold text-primary">1</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Trending Topics</span>
                  <span className="font-bold text-primary">{trending.length}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TwitterPage;