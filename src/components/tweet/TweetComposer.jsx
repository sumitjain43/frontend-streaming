import { useState } from 'react';
import { motion } from 'framer-motion';
import { Image, Smile, Calendar, MapPin } from 'lucide-react';
import { tweetAPI } from '../../services/api';

const TweetComposer = ({ onTweetPosted, placeholder = "What's happening?" }) => {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);
  const maxLength = 280;

  const handleContentChange = (e) => {
    const text = e.target.value;
    if (text.length <= maxLength) {
      setContent(text);
      setCharacterCount(text.length);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() || isLoading) return;

    setIsLoading(true);
    try {
      await tweetAPI.createTweet({ content: content.trim() });
      setContent('');
      setCharacterCount(0);
      if (onTweetPosted) {
        onTweetPosted();
      }
    } catch (error) {
      console.error('Error posting post:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isOverLimit = characterCount > maxLength;
  const isNearLimit = characterCount > maxLength * 0.8;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-neon rounded-2xl p-6 mb-6"
    >
      <form onSubmit={handleSubmit}>
        <div className="flex space-x-4">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">U</span>
            </div>
          </div>

          {/* Tweet Input */}
          <div className="flex-1">
            <textarea
              value={content}
              onChange={handleContentChange}
              placeholder={placeholder}
              className="w-full bg-transparent text-foreground placeholder-muted-foreground resize-none border-none outline-none text-xl min-h-[120px] font-medium"
              style={{ fieldSizing: 'content' }}
            />

            {/* Character Counter */}
            <div className="flex justify-between items-center mt-4">
              <div className="flex space-x-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-2 rounded-full hover:bg-secondary/50 transition-colors group"
                >
                  <Image className="w-5 h-5 text-primary group-hover:text-primary/80" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-2 rounded-full hover:bg-secondary/50 transition-colors group"
                >
                  <Smile className="w-5 h-5 text-primary group-hover:text-primary/80" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-2 rounded-full hover:bg-secondary/50 transition-colors group"
                >
                  <Calendar className="w-5 h-5 text-primary group-hover:text-primary/80" />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="p-2 rounded-full hover:bg-secondary/50 transition-colors group"
                >
                  <MapPin className="w-5 h-5 text-primary group-hover:text-primary/80" />
                </motion.button>
              </div>

              <div className="flex items-center space-x-3">
                {/* Character Count */}
                <div className={`text-sm font-medium ${
                  isOverLimit ? 'text-destructive' :
                  isNearLimit ? 'text-warning' : 'text-muted-foreground'
                }`}>
                  {characterCount}/{maxLength}
                </div>

                {/* Tweet Button */}
                <motion.button
                  type="submit"
                  disabled={!content.trim() || isOverLimit || isLoading}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-6 py-2 rounded-full font-bold text-sm transition-all duration-200 ${
                    content.trim() && !isOverLimit && !isLoading
                      ? 'liquid-button cursor-pointer'
                      : 'bg-muted text-muted-foreground cursor-not-allowed'
                  }`}
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                      <span>Posting...</span>
                    </div>
                  ) : (
                    'Post'
                  )}
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </motion.div>
  );
};

export default TweetComposer;