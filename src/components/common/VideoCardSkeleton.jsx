import { motion } from 'framer-motion';

const VideoCardSkeleton = ({ index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="card overflow-hidden"
    >
      {/* Thumbnail Skeleton */}
      <div className="relative aspect-video bg-secondary/50">
        <motion.div
          className="w-full h-full bg-gradient-to-r from-secondary/30 via-secondary/50 to-secondary/30"
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear"
          }}
          style={{
            backgroundSize: '200% 100%'
          }}
        />

        {/* Duration Badge Skeleton */}
        <div className="absolute bottom-3 right-3 w-12 h-5 bg-secondary/80 rounded-md" />

        {/* Play Button Skeleton */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 bg-secondary/80 rounded-full" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="p-4">
        {/* Title Skeleton */}
        <div className="h-5 bg-secondary/50 rounded mb-2" />
        <div className="h-4 bg-secondary/30 rounded w-3/4 mb-3" />

        {/* Description Skeleton */}
        <div className="h-3 bg-secondary/30 rounded mb-1" />
        <div className="h-3 bg-secondary/30 rounded w-2/3 mb-3" />

        {/* Channel Info Skeleton */}
        <div className="flex items-center space-x-3 mb-3">
          <div className="w-9 h-9 bg-secondary/50 rounded-full" />
          <div className="flex-1">
            <div className="h-4 bg-secondary/50 rounded w-24 mb-1" />
            <div className="h-3 bg-secondary/30 rounded w-16" />
          </div>
        </div>

        {/* Stats Skeleton */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-3 bg-secondary/30 rounded w-12" />
            <div className="h-3 bg-secondary/30 rounded w-16" />
          </div>
          <div className="w-6 h-6 bg-secondary/30 rounded" />
        </div>
      </div>
    </motion.div>
  );
};

export default VideoCardSkeleton;