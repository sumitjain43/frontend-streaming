import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, Play } from 'lucide-react';
import { videoAPI } from '../services/api';
import VideoCard from '../components/video/VideoCard';
import VideoCardSkeleton from '../components/common/VideoCardSkeleton';

const Home = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      console.log('Fetching videos...');
      const response = await videoAPI.getAllVideos();
      console.log('Videos response:', response);
      console.log('Videos data:', response.data);
      console.log('Videos docs:', response.data?.data?.docs);
      setVideos(response.data?.data?.docs || []);
    } catch (err) {
      console.error('Error fetching videos:', err);
      setError(`Failed to load videos: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <div className="mb-8">
          <div className="h-8 bg-secondary/50 rounded w-64 mb-2 animate-pulse"></div>
          <div className="h-5 bg-secondary/30 rounded w-96 animate-pulse"></div>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {Array.from({ length: 8 }, (_, index) => (
            <VideoCardSkeleton key={index} index={index} />
          ))}
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center mt-8">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <h1 className="text-4xl font-bold text-gradient mb-2">
          Welcome to VideoApp
        </h1>
        <p className="text-lg text-muted-foreground">
          Discover and share amazing videos with creators worldwide
        </p>
      </motion.div>

      {videos.length === 0 ? (
        <motion.div
          className="text-center py-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <motion.div
            className="w-24 h-24 mx-auto mb-6 gradient-primary rounded-2xl flex items-center justify-center shadow-glow"
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ duration: 0.3 }}
          >
            <Play className="w-12 h-12 text-white" />
          </motion.div>
          <h3 className="text-2xl font-bold text-gradient mb-2">No videos yet</h3>
          <p className="text-muted-foreground mb-8 text-lg">Be the first to upload amazing content!</p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link
              to="/upload"
              className="btn btn-primary inline-flex items-center space-x-2 px-6 py-3 text-lg"
            >
              <Upload className="w-5 h-5" />
              <span>Upload Your First Video</span>
            </Link>
          </motion.div>
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {videos.map((video, index) => (
            <VideoCard key={video._id} video={video} index={index} />
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default Home;