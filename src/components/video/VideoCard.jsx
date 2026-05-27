import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { Play, Heart, MessageCircle, Share2, MoreVertical, Eye, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { likeAPI } from '../../services/api';

const VideoCard = ({ video, index = 0 }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  
  useEffect(() => {
    // Check if the video is already liked by the user
    const checkLikeStatus = async () => {
      try {
        const response = await likeAPI.getLikedVideos();
        const likedVideos = response.data.data || [];
        const isVideoLiked = likedVideos.some(likedVideo => likedVideo._id === video._id);
        setIsLiked(isVideoLiked);
      } catch (error) {
        console.error('Error checking like status:', error);
        setIsLiked(false);
      }
    };

    checkLikeStatus();
  }, [video._id]);

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatViews = (views) => {
    if (!views) return '0 views';

    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M views`;
    } else if (views >= 1000) 
      {
      return `${(views / 1000).toFixed(1)}K views`;
    }
    return `${views} views`;
  };
  
  const formatCount = (count) => {
    if (!count) return '0';

    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    } else if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await likeAPI.toggleVideoLike(video._id);
      setIsLiked(!isLiked);
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    // TODO: Implement share functionality
    navigator.share?.({
      title: video.title,
      text: video.description,
      url: window.location.origin + `/watch/${video._id}`
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -4 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group"
    >
      <Link to={`/watch/${video._id}`} className="block">
        <div className="card card-hover overflow-hidden">
          {/* Thumbnail Container */}
          <div className="relative aspect-video overflow-hidden">
            <motion.img
              src={video.thumbnail?.url || '/placeholder-thumbnail.jpg'}
              alt={video.title}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.3 }}
            />

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Duration Badge */}
            {video.duration && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute bottom-3 right-3 bg-black/80 text-white text-xs px-2 py-1 rounded-md font-medium backdrop-blur-sm"
              >
                {formatDuration(video.duration)}
              </motion.div>
            )}

            {/* Play Button Overlay */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: isHovered ? 1 : 0,
                scale: isHovered ? 1 : 0.8
              }}
              transition={{ duration: 0.2 }}
            >
              <motion.div
                className="bg-white/90 backdrop-blur-sm rounded-full p-4 shadow-2xl"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Play className="w-6 h-6 text-primary fill-current" />
              </motion.div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              className="absolute top-3 right-3 flex space-x-2"
              initial={{ opacity: 0, y: -10 }}
              animate={{
                opacity: isHovered ? 1 : 0,
                y: isHovered ? 0 : -10
              }}
              transition={{ duration: 0.2 }}
            >
              <motion.button
                onClick={handleLike}
                className={`p-2 rounded-full backdrop-blur-sm transition-colors ${
                  isLiked
                    ? 'bg-error text-white'
                    : 'bg-white/80 text-foreground hover:bg-white'
                }`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </motion.button>

              <motion.button
                onClick={handleShare}
                className="p-2 rounded-full bg-white/80 backdrop-blur-sm text-foreground hover:bg-white transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Share2 className="w-4 h-4" />
              </motion.button>
            </motion.div>
          </div>

          {/* Content */}
          <div className="p-4">
            {/* Title */}
            <motion.h3
              className="font-semibold text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors"
              layoutId={`title-${video._id}`}
            >
              {video.title}
            </motion.h3>

            {/* Description */}
            <p className="text-muted-foreground text-sm line-clamp-2 mb-3">
              {video.description}
            </p>

            {/* Channel Info */}
            <motion.div
              className="flex items-center space-x-3 mb-3"
              layoutId={`channel-${video._id}`}
            >
              <motion.img
                src={video.videoOwner?.avatar || '/placeholder-avatar.jpg'}
                alt={video.videoOwner?.fullName}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-border"
                whileHover={{ scale: 1.1 }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {video.videoOwner?.fullName || 'Unknown'}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  @{video.videoOwner?.username || 'unknown'}
                </p>
              </div>
            </motion.div>

            {/* Video Stats */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  <Eye className="w-3 h-3" />
                  <span>{formatViews(video.views || 0)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Heart className="w-3 h-3" />
                  <span>{formatCount(video.likesCount || 0)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MessageCircle className="w-3 h-3" />
                  <span>{formatCount(video.commentsCount || 0)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatDistanceToNow(new Date(video.createdAt), { addSuffix: true })}</span>
                </div>
              </div>

              <motion.button
                className="p-1 rounded-full hover:bg-secondary/50 transition-colors opacity-0 group-hover:opacity-100"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <MoreVertical className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default VideoCard;