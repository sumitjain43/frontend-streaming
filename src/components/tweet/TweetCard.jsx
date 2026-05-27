import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, MessageCircle, Repeat2, Share, MoreHorizontal, Trash2, Edit, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { tweetAPI } from '../../services/api';

// Reply Button Component
const ReplyButton = ({ reply, onReplySuccess }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim() || isReplying) return;

    setIsReplying(true);
    try {
      console.log('Creating nested reply:', { content: replyContent.trim(), parentTweetId: reply._id });
      await tweetAPI.createTweet({
        content: replyContent.trim(),
        parentTweetId: reply._id
      });
      setReplyContent('');
      setShowReplyForm(false);
      if (onReplySuccess) {
        onReplySuccess();
      }
    } catch (error) {
      console.error('Error creating nested reply:', error);
      alert('Failed to post reply. Please try again.');
    } finally {
      setIsReplying(false);
    }
  };

  if (showReplyForm) {
    return (
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="absolute left-0 right-0 top-full mt-2 p-3 bg-secondary/30 rounded-lg border border-border z-10"
      >
        <form onSubmit={handleReply} className="space-y-2">
          <div className="flex space-x-2">
            <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-xs">
                {reply.owner?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Reply to this comment..."
                className="w-full p-2 bg-background border border-border rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent resize-none"
                rows={2}
                maxLength={280}
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-muted-foreground">
                  {replyContent.length}/280
                </span>
                <div className="flex space-x-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowReplyForm(false);
                      setReplyContent('');
                    }}
                    className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!replyContent.trim() || isReplying}
                    className="px-2 py-1 bg-primary text-primary-foreground text-xs rounded hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isReplying ? '...' : 'Reply'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowReplyForm(true)}
        className="text-xs text-muted-foreground hover:text-blue-500 transition-colors"
      >
        Reply
      </button>
    </div>
  );
};

const TweetCard = ({ tweet, onTweetUpdate, onTweetDelete }) => {
  const [isLiked, setIsLiked] = useState(tweet.likes?.includes(tweet.currentUserId) || false);
  const [likesCount, setLikesCount] = useState(tweet.likeCount || 0);
  const [isRetweeted, setIsRetweeted] = useState(tweet.retweets?.includes(tweet.currentUserId) || false);
  const [retweetsCount, setRetweetsCount] = useState(tweet.retweetCount || 0);
  const [isLiking, setIsLiking] = useState(false);
  const [isRetweeting, setIsRetweeting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [replies, setReplies] = useState([]);
  const [showReplies, setShowReplies] = useState(false);
  const [loadingReplies, setLoadingReplies] = useState(false);

  const handleLike = async () => {
    if (isLiking) return;

    setIsLiking(true);
    try {
      await tweetAPI.toggleTweetLike(tweet._id);
      setIsLiked(!isLiked);
      setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
    } catch (error) {
      console.error('Error toggling like:', error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleRetweet = async () => {
    if (isRetweeting) return;

    setIsRetweeting(true);
    try {
      await tweetAPI.toggleRetweet(tweet._id);
      setIsRetweeted(!isRetweeted);
      setRetweetsCount(prev => isRetweeted ? prev - 1 : prev + 1);
    } catch (error) {
      console.error('Error toggling retweet:', error);
    } finally {
      setIsRetweeting(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim() || isReplying) return;

    setIsReplying(true);
    try {
      console.log('Creating reply:', { content: replyContent.trim(), parentTweetId: tweet._id });
      const response = await tweetAPI.createTweet({
        content: replyContent.trim(),
        parentTweetId: tweet._id
      });
      console.log('Reply created:', response);
      setReplyContent('');
      setShowReplyForm(false);
      // Refresh replies if they're currently shown
      if (showReplies) {
        await loadReplies();
      }
      // Update parent tweet reply count
      if (onTweetUpdate) {
        onTweetUpdate();
      }
    } catch (error) {
      console.error('Error creating reply:', error);
      alert('Failed to post reply. Please try again.');
    } finally {
      setIsReplying(false);
    }
  };

  const loadReplies = async () => {
    if (loadingReplies) return;

    setLoadingReplies(true);
    try {
      console.log('Loading replies for tweet:', tweet._id);
      const response = await tweetAPI.getTweetReplies(tweet._id);
      console.log('Replies response:', response);
      setReplies(response.data?.data || []);
    } catch (error) {
      console.error('Error loading replies:', error);
      setReplies([]);
    } finally {
      setLoadingReplies(false);
    }
  };

  const toggleReplies = async () => {
    if (!showReplies) {
      await loadReplies();
    }
    setShowReplies(!showReplies);
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await tweetAPI.deleteTweet(tweet._id);
        if (onTweetDelete) {
          onTweetDelete(tweet._id);
        }
      } catch (error) {
        console.error('Error deleting post:', error);
      }
    }
  };

  const formatTweetContent = (content) => {
    // Simple hashtag and mention highlighting
    return content
      .replace(/#(\w+)/g, '<span class="text-primary font-medium">#$1</span>')
      .replace(/@(\w+)/g, '<span class="text-primary font-medium">@$1</span>');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass border border-border rounded-2xl p-6 mb-4 hover:shadow-glow transition-all duration-300"
    >
      <div className="flex space-x-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold">
              {tweet.owner?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        </div>

        {/* Tweet Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-foreground hover:text-primary cursor-pointer transition-colors">
                {tweet.owner?.fullName || 'Unknown User'}
              </h3>
              <span className="text-muted-foreground text-sm">
                @{tweet.owner?.username || 'unknown'}
              </span>
              <span className="text-muted-foreground text-sm">·</span>
              <span className="text-muted-foreground text-sm">
                {formatDistanceToNow(new Date(tweet.createdAt), { addSuffix: true })}
              </span>
            </div>

            {/* Menu */}
            <div className="relative">
              <motion.button
                onClick={() => setShowMenu(!showMenu)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-full hover:bg-secondary/50 transition-colors"
              >
                <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
              </motion.button>

              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="absolute right-0 mt-2 w-48 glass border border-border rounded-xl shadow-hard py-2 z-50"
                >
                  <button className="flex items-center space-x-3 w-full px-4 py-2 text-sm hover:bg-secondary/50 transition-colors">
                    <Edit className="w-4 h-4" />
                    <span>Edit Post</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex items-center space-x-3 w-full px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Post</span>
                  </button>
                </motion.div>
              )}
            </div>
          </div>

          {/* Tweet Text */}
          <div
            className="text-foreground mb-4 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: formatTweetContent(tweet.content) }}
          />

          {/* Actions */}
          <div className="flex items-center justify-between max-w-md">
            <motion.button
              onClick={handleLike}
              disabled={isLiking}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`flex items-center space-x-2 p-2 rounded-full transition-all duration-200 ${
                isLiked
                  ? 'text-red-500 hover:bg-red-500/10'
                  : 'text-muted-foreground hover:text-red-500 hover:bg-red-500/10'
              }`}
            >
              <motion.div
                animate={{ scale: isLiked ? [1, 1.2, 1] : 1 }}
                transition={{ duration: 0.3 }}
              >
                <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              </motion.div>
              <span className="text-sm font-medium">{likesCount}</span>
            </motion.button>

            <motion.button
              onClick={() => setShowReplyForm(!showReplyForm)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="flex items-center space-x-2 p-2 rounded-full text-muted-foreground hover:text-blue-500 hover:bg-blue-500/10 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm font-medium">{tweet.replyCount || 0}</span>
            </motion.button>

            {/* Show Replies Button */}
            {tweet.replyCount > 0 && (
              <motion.button
                onClick={toggleReplies}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                {showReplies ? 'Hide replies' : `View ${tweet.replyCount} repl${tweet.replyCount === 1 ? 'y' : 'ies'}`}
              </motion.button>
            )}

            <motion.button
              onClick={handleRetweet}
              disabled={isRetweeting}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`flex items-center space-x-2 p-2 rounded-full transition-all duration-200 ${
                isRetweeted
                  ? 'text-green-500 hover:bg-green-500/10'
                  : 'text-muted-foreground hover:text-green-500 hover:bg-green-500/10'
              }`}
            >
              <motion.div
                animate={{ scale: isRetweeted ? [1, 1.2, 1] : 1 }}
                transition={{ duration: 0.3 }}
              >
                <Repeat2 className={`w-5 h-5 ${isRetweeted ? 'fill-current' : ''}`} />
              </motion.div>
              <span className="text-sm font-medium">{retweetsCount}</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <Share className="w-5 h-5" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Reply Form */}
      {showReplyForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 p-4 bg-secondary/30 rounded-xl border border-border"
        >
          <form onSubmit={handleReply} className="space-y-3">
            <div className="flex space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">
                  {tweet.owner?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex-1">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Post your reply..."
                  className="w-full p-3 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder-muted-foreground resize-none"
                  rows={3}
                  maxLength={280}
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-muted-foreground">
                    {replyContent.length}/280
                  </span>
                  <div className="flex space-x-2">
                    <motion.button
                      type="button"
                      onClick={() => {
                        setShowReplyForm(false);
                        setReplyContent('');
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      type="submit"
                      disabled={!replyContent.trim() || isReplying}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {isReplying ? 'Replying...' : 'Reply'}
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </motion.div>
      )}

      {/* Replies Section */}
      {showReplies && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 ml-8 space-y-3"
        >
          {loadingReplies ? (
            <div className="flex items-center space-x-2 text-muted-foreground">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm">Loading replies...</span>
            </div>
          ) : replies.length > 0 ? (
            replies.map((reply) => (
              <motion.div
                key={reply._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex space-x-3 p-3 bg-secondary/30 rounded-lg border border-border"
              >
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xs">
                      {reply.owner?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-medium text-sm text-foreground">
                      {reply.owner?.fullName || 'Unknown User'}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      @{reply.owner?.username || 'unknown'}
                    </span>
                    <span className="text-muted-foreground text-xs">·</span>
                    <span className="text-muted-foreground text-xs">
                      {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-foreground mb-2">{reply.content}</p>
                  <div className="flex items-center space-x-4">
                    <button className="flex items-center space-x-1 text-xs text-muted-foreground hover:text-red-500 transition-colors">
                      <Heart className="w-3 h-3" />
                      <span>{reply.likeCount || 0}</span>
                    </button>
                    <ReplyButton reply={reply} onReplySuccess={() => loadReplies()} />
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              <p className="text-sm">No replies yet</p>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
};

export default TweetCard;