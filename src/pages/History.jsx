import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Trash2 } from 'lucide-react';
import { authAPI } from '../services/api';
import VideoCard from '../components/video/VideoCard';
import VideoCardSkeleton from '../components/common/VideoCardSkeleton';

const History = () => {
  const [watchHistory, setWatchHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWatchHistory();
  }, []);

  const fetchWatchHistory = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getWatchHistory();
      setWatchHistory(response.data.data);
    } catch (error) {
      console.error('Error fetching watch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    // This would require a backend endpoint to clear history
    // For now, we'll just clear the local state
    setWatchHistory([]);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Clock className="w-6 h-6" />
            <h1 className="text-2xl font-bold">Watch History</h1>
          </div>
          <button
            onClick={clearHistory}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear History</span>
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }, (_, i) => (
              <VideoCardSkeleton key={i} index={i} />
            ))}
          </div>
        ) : watchHistory.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {watchHistory.map((video, index) => (
              <VideoCard key={video._id} video={video} index={index} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16">
            <Clock className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No watch history</h2>
            <p className="text-muted-foreground text-center max-w-md">
              Videos you watch will appear here. Start exploring videos now!
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default History;