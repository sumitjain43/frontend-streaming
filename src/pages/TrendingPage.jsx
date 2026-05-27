import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { videoAPI } from '../services/api';
import VideoCard from '../components/video/VideoCard';
import VideoCardSkeleton from '../components/common/VideoCardSkeleton';

const TrendingPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTrendingVideos = async () => {
      try {
        setLoading(true);
        // Get videos sorted by views in descending order
        const response = await videoAPI.getAllVideos({ 
          sortBy: 'views', 
          sortType: -1,
          limit: 20
        });
        console.log('Trending videos response:', response.data);
        setVideos(response.data.data.docs || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching trending videos:', err);
        setError('Failed to load trending videos. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingVideos();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.h1 
        className="text-3xl font-bold mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        Trending Videos
      </motion.h1>

      <motion.p
        className="text-muted-foreground mb-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        Watch what's popular right now
      </motion.p>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, index) => (
            <VideoCardSkeleton key={index} />
          ))}
        </div>
      ) : videos.length > 0 ? (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1 }}
        >
          {videos.map((video, index) => (
            <VideoCard key={video._id} video={video} index={index} />
          ))}
        </motion.div>
      ) : (
        <motion.div 
          className="text-center py-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <h3 className="text-xl font-medium mb-2">No trending videos available</h3>
          <p className="text-muted-foreground">
            Check back later for trending content!
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default TrendingPage;