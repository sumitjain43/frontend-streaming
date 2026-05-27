import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ThumbsUp, ThumbsDown, Share2, Download, Flag, MessageCircle, User } from 'lucide-react';
import { videoAPI, commentAPI, likeAPI, subscriptionAPI, authAPI } from '../services/api';
import VideoPlayer from '../components/video/VideoPlayer';
import VideoCard from '../components/video/VideoCard';
import VideoCardSkeleton from '../components/common/VideoCardSkeleton';
import { useSubscription } from '../contexts/SubscriptionContext';

const VideoWatch = () => {
  const { videoId } = useParams();
  const { triggerProfileRefresh } = useSubscription();
  const [video, setVideo] = useState(null);
  const [relatedVideos, setRelatedVideos] = useState([]);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribersCount, setSubscribersCount] = useState(0);

  useEffect(() => {
    fetchVideo();
    fetchRelatedVideos();
    fetchComments();
    
    // Update view count when video is watched
    const updateViewCount = async () => {
      try {
        await videoAPI.getVideoById(videoId); // This will trigger view count increment on backend
      } catch (error) {
        console.error('Error updating view count:', error);
      }
    };
    
    updateViewCount();
  }, [videoId]);

  useEffect(() => {
    if (video && video.videoOwner) {
      checkSubscriptionStatus();
      checkLikeStatus();
    }
  }, [video]);

  const checkSubscriptionStatus = async () => {
    try {
      if (video && video.videoOwner) {
        // Get current user's subscribed channels
        const response = await subscriptionAPI.getSubscribedChannels();
        const subscribedChannels = response.data?.data || [];
        const isUserSubscribed = Array.isArray(subscribedChannels) &&
          subscribedChannels.some(channel => channel._id === video.videoOwner._id);

        setIsSubscribed(isUserSubscribed);

        // Get updated subscriber count for the channel
        const channelResponse = await authAPI.getUserChannelProfile(video.videoOwner.username);
        const updatedSubscribersCount = channelResponse.data?.data?.subscribersCount || 0;
        setSubscribersCount(updatedSubscribersCount);

        console.log("Subscription status:", isUserSubscribed, "Subscribers:", updatedSubscribersCount);
      }
    } catch (error) {
      console.error('Error checking subscription status:', error);
    }
  };

  const checkLikeStatus = async () => {
    try {
      const response = await likeAPI.getLikedVideos();
      const likedVideos = response.data?.data || [];
      const isVideoLiked = Array.isArray(likedVideos) && likedVideos.some(likedVideo => likedVideo._id === videoId);
      setIsLiked(isVideoLiked);
    } catch (error) {
      console.error('Error checking like status:', error);
      setIsLiked(false);
    }
  };

  const fetchVideo = async () => {
    try {
      const response = await videoAPI.getVideoById(videoId);
      setVideo(response.data.data);
      setLikesCount(response.data.data.likes || 0);
    } catch (error) {
      console.error('Error fetching video:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedVideos = async () => {
    try {
      const response = await videoAPI.getAllVideos({ limit: 10 });
      setRelatedVideos(response.data.data.docs.filter(v => v._id !== videoId));
    } catch (error) {
      console.error('Error fetching related videos:', error);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await commentAPI.getVideoComments(videoId);
      const commentsData = response.data?.data?.docs || response.data?.data;
      setComments(Array.isArray(commentsData) ? commentsData : []);
      console.log("Fetched comments:", commentsData);
    } catch (error) {
      console.error('Error fetching comments:', error);
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  };

  const handleLike = async () => {
    try {
      await likeAPI.toggleVideoLike(videoId);
      setIsLiked(!isLiked);
      setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };
  
  const handleShare = async () => {
    try {
      // Create a shareable link
      const shareableLink = `${window.location.origin}/watch/${videoId}`;
      
      // Use Web Share API if available
      if (navigator.share) {
        await navigator.share({
          title: video.title,
          text: video.description,
          url: shareableLink,
        });
      } else {
        // Fallback to clipboard copy
        await navigator.clipboard.writeText(shareableLink);
        alert('Link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing video:', error);
    }
  };
  
  const handleDownload = async () => {
    try {
      // Create a temporary anchor element
      const link = document.createElement('a');
      link.href = video.videoFile;
      link.download = `${video.title}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading video:', error);
    }
  };

  const handleSubscribe = async () => {
    try {
      if (video && video.videoOwner && video.videoOwner._id) {
        const response = await subscriptionAPI.toggleSubscription(video.videoOwner._id);
        console.log("Subscription response:", response);

        // Always refresh the subscription status from the backend to ensure accuracy
        await checkSubscriptionStatus();

        // Trigger profile refresh to update subscriber counts
        console.log('Triggering profile refresh after subscription change');
        triggerProfileRefresh();
      }
    } catch (error) {
      console.error('Error toggling subscription:', error);
      toast.error("Failed to update subscription. Please try again.");
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await commentAPI.addVideoComment(videoId, { content: newComment });
      setNewComment('');
      fetchComments(); // Refresh comments
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const formatViews = (views) => {
    if (!views) return '0 views';
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K views`;
    return `${views} views`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="aspect-video bg-secondary/50 rounded-xl animate-pulse" />
            <div className="mt-4 space-y-3">
              <div className="h-6 bg-secondary/50 rounded animate-pulse" />
              <div className="h-4 bg-secondary/30 rounded w-3/4 animate-pulse" />
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-secondary/50 rounded-full animate-pulse" />
                <div className="space-y-2">
                  <div className="h-4 bg-secondary/50 rounded w-24 animate-pulse" />
                  <div className="h-3 bg-secondary/30 rounded w-16 animate-pulse" />
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            {Array.from({ length: 5 }, (_, i) => (
              <VideoCardSkeleton key={i} index={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Video not found</h2>
          <p className="text-muted-foreground">The video you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <motion.div
          className="lg:col-span-2 space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Video Player */}
          <VideoPlayer video={video} />

          {/* Video Info */}
          <motion.div
            className="card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-foreground mb-2">{video.title}</h1>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
                  <span>{formatViews(video.views || 0)}</span>
                  <span>•</span>
                  <span>{formatDate(video.createdAt)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2">
                <motion.button
                  onClick={handleLike}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-colors ${
                    isLiked
                      ? 'bg-red-500 text-white'
                      : 'bg-secondary hover:bg-secondary/80 text-foreground'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                  <span>{likesCount}</span>
                </motion.button>

                <motion.button
                  onClick={handleShare}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </motion.button>

                <motion.button
                  onClick={handleDownload}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </motion.button>
              </div>
            </div>

            {/* Channel Info */}
            <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl">
              <div className="flex items-center space-x-3">
                <img
                  src={video.videoOwner?.avatar}
                  alt={video.videoOwner?.fullName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h3 className="font-semibold text-foreground">{video.videoOwner?.fullName}</h3>
                  <p className="text-sm text-muted-foreground">
                    {subscribersCount} subscribers
                  </p>
                </div>
              </div>

              <motion.button
                onClick={handleSubscribe}
                className={`btn ${isSubscribed ? 'btn-secondary' : 'btn-primary'}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </motion.button>
            </div>

            {/* Description */}
            <div className="mt-4 p-4 bg-secondary/30 rounded-xl">
              <p className="text-foreground whitespace-pre-wrap">{video.description}</p>
            </div>
          </motion.div>

          {/* Comments Section */}
          <motion.div
            className="card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <div className="flex items-center space-x-2 mb-6">
              <MessageCircle className="w-5 h-5" />
              <h3 className="text-lg font-semibold">Comments</h3>
              <span className="text-muted-foreground">({comments.length})</span>
            </div>

            {/* Add Comment */}
            <form onSubmit={handleComment} className="mb-6">
              <div className="flex space-x-3">
                <img
                  src={video.videoOwner?.avatar}
                  alt="Your avatar"
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div className="flex-1">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    className="w-full p-3 bg-secondary/50 border border-border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    rows={3}
                  />
                  <div className="flex justify-end mt-2 space-x-2">
                    <button
                      type="button"
                      onClick={() => setNewComment('')}
                      className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Cancel
                    </button>
                    <motion.button
                      type="submit"
                      disabled={!newComment.trim()}
                      className="btn btn-primary disabled:opacity-50"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Comment
                    </motion.button>
                  </div>
                </div>
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-4">
              {commentsLoading ? (
                Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className="flex space-x-3">
                    <div className="w-8 h-8 bg-secondary/50 rounded-full animate-pulse" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-secondary/50 rounded animate-pulse w-24" />
                      <div className="h-3 bg-secondary/30 rounded animate-pulse w-full" />
                    </div>
                  </div>
                ))
              ) : comments.length === 0 ? (
                <div className="text-center py-8">
                  <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No comments yet. Be the first to comment!</p>
                </div>
              ) : (
                comments.map((comment) => (
                  <motion.div
                    key={comment._id}
                    className="flex space-x-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <img
                      src={comment.owner?.avatar}
                      alt={comment.owner?.fullName}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-sm">{comment.owner?.fullName}</span>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm text-foreground">{comment.content}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <button className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                          Like
                        </button>
                        <button className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                          Reply
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* Sidebar - Related Videos */}
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <h3 className="text-lg font-semibold text-foreground mb-4">Related Videos</h3>
          {relatedVideos.map((relatedVideo, index) => (
            <VideoCard key={relatedVideo._id} video={relatedVideo} index={index} />
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default VideoWatch;