import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { likeAPI } from '../services/api';
import VideoCard from '../components/video/VideoCard';
import VideoCardSkeleton from '../components/common/VideoCardSkeleton';

const LikedVideosPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLikedVideos = async () => {
      try {
        setLoading(true);
        const response = await likeAPI.getLikedVideos();
        console.log('Liked videos response:', response.data);
        setVideos(response.data.data || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching liked videos:', err);
        setError('Failed to load liked videos. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchLikedVideos();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.h1 
        className="text-3xl font-bold mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        Liked Videos
      </motion.h1>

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
          <h3 className="text-xl font-medium mb-2">No liked videos yet</h3>
          <p className="text-muted-foreground">
            Videos you like will appear here. Start exploring and liking videos!
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default LikedVideosPage;