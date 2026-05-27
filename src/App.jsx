import { Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Upload, Edit, Trash2, Eye, EyeOff, X, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from './components/common/Header';
import Sidebar from './components/common/Sidebar';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Profile from './components/user/Profile';
import VideoUpload from './components/video/VideoUpload';
import VideoWatch from './pages/VideoWatch';
import History from './pages/History';
import Home from './pages/Home';
import TwitterPage from './pages/Twitter';
import Trending from './pages/Trending';
import VideoCard from './components/video/VideoCard';
import VideoCardSkeleton from './components/common/VideoCardSkeleton';
import SearchComponent from './components/search/SearchComponent';
import CategoriesPage from './pages/CategoriesPage';
import { likeAPI, videoAPI, subscriptionAPI } from './services/api';
import { SubscriptionProvider } from './contexts/SubscriptionContext';

function App() {
  return (
    <SubscriptionProvider>
      <div className="min-h-screen bg-background quantum-particles">
        <Header />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 p-6 relative">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/upload" element={<VideoUpload />} />
              <Route path="/twitter" element={<TwitterPage />} />
              <Route path="/my-videos" element={<MyVideosPage />} />
              <Route path="/watch/:videoId" element={<VideoWatch />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/subscriptions" element={<SubscriptionsPage />} />
              <Route path="/liked" element={<LikedVideosPage />} />
              <Route path="/watch-history" element={<History />} />
              <Route path="/trending" element={<Trending />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/search" element={<SearchComponent />} />
            </Routes>
          </main>
        </div>
      </div>
    </SubscriptionProvider>
  );
}


const MyVideosPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingVideo, setEditingVideo] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '' });
  const [editThumbnail, setEditThumbnail] = useState(null);

  useEffect(() => {
    fetchMyVideos();
  }, []);

  const fetchMyVideos = async () => {
    try {
      console.log('Fetching my videos...');
      const response = await videoAPI.getUserVideos();
      console.log('My videos response:', response);
      console.log('My videos data:', response.data);
      setVideos(response.data?.data?.docs || []);
    } catch (err) {
      console.error('Error fetching my videos:', err);
      setError(`Failed to load videos: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleEditVideo = (video) => {
    setEditingVideo(video);
    setEditForm({
      title: video.title,
      description: video.description
    });
    setEditThumbnail(null);
  };

  const handleUpdateVideo = async (e) => {
    e.preventDefault();
    if (!editingVideo) return;

    try {
      const formData = new FormData();
      if (editForm.title !== editingVideo.title) {
        formData.append('title', editForm.title);
      }
      if (editForm.description !== editingVideo.description) {
        formData.append('description', editForm.description);
      }
      if (editThumbnail) {
        formData.append('thumbnail', editThumbnail);
      }

      if (formData.has('title') || formData.has('description') || formData.has('thumbnail')) {
        await videoAPI.updateVideo(editingVideo._id, formData);
        setEditingVideo(null);
        setEditForm({ title: '', description: '' });
        setEditThumbnail(null);
        fetchMyVideos(); // Refresh the list
      }
    } catch (error) {
      console.error('Error updating video:', error);
      alert('Failed to update video. Please try again.');
    }
  };

  const handleDeleteVideo = async (videoId) => {
    if (!confirm('Are you sure you want to delete this video? This action cannot be undone.')) {
      return;
    }

    try {
      await videoAPI.deleteVideo(videoId);
      fetchMyVideos(); // Refresh the list
    } catch (error) {
      console.error('Error deleting video:', error);
      alert('Failed to delete video. Please try again.');
    }
  };

  const handleTogglePublish = async (videoId) => {
    try {
      await videoAPI.togglePublishStatus(videoId);
      fetchMyVideos(); // Refresh the list
    } catch (error) {
      console.error('Error toggling publish status:', error);
      alert('Failed to update video status. Please try again.');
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
          Manage Your Content
        </h1>
        <p className="text-lg text-muted-foreground">
          View and manage all your uploaded videos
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
            <Upload className="w-12 h-12 text-white" />
          </motion.div>
          <h3 className="text-2xl font-bold text-gradient mb-2">No videos uploaded yet</h3>
          <p className="text-muted-foreground mb-8 text-lg">Start creating and sharing your content!</p>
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
            <motion.div
              key={video._id}
              className="relative group"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <VideoCard video={video} index={index} />

              {/* Action Buttons Overlay */}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="flex space-x-1">
                  <motion.button
                    onClick={() => handleEditVideo(video)}
                    className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors shadow-lg"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="Edit video"
                  >
                    <Edit className="w-4 h-4" />
                  </motion.button>

                  <motion.button
                    onClick={() => handleTogglePublish(video._id)}
                    className={`p-2 text-white rounded-full shadow-lg ${
                      video.isPublished ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-500 hover:bg-green-600'
                    }`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title={video.isPublished ? 'Unpublish video' : 'Publish video'}
                  >
                    {video.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </motion.button>

                  <motion.button
                    onClick={() => handleDeleteVideo(video._id)}
                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="Delete video"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Edit Video Modal */}
      {editingVideo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            className="bg-background rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Edit Video</h3>
              <button
                onClick={() => setEditingVideo(null)}
                className="p-2 hover:bg-secondary rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateVideo} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Title</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full p-3 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full p-3 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  rows={4}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Thumbnail (optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditThumbnail(e.target.files[0])}
                  className="w-full p-3 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingVideo(null)}
                  className="flex-1 px-4 py-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  className="flex-1 btn btn-primary"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Update Video
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

const VideoWatchPage = () => (
  <div>
    <h1 className="text-2xl font-bold mb-6">Watch Video</h1>
    <p>Video player and details will be shown here</p>
  </div>
);

const DashboardPage = () => (
  <div>
    <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
    <p>Your dashboard with stats and recent activity</p>
  </div>
);

const SubscriptionsPage = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      console.log('Fetching subscriptions...');
      const response = await subscriptionAPI.getSubscribedChannels();
      console.log('Subscriptions response:', response);
      console.log('Subscriptions data:', response.data);
      setSubscriptions(response.data?.data || []);
    } catch (err) {
      console.error('Error fetching subscriptions:', err);
      setError(`Failed to load subscriptions: ${err.message}`);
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
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="card p-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-secondary/50 rounded-full animate-pulse"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-secondary/50 rounded animate-pulse w-24"></div>
                  <div className="h-3 bg-secondary/30 rounded animate-pulse w-16"></div>
                </div>
              </div>
            </div>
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
          Your Subscriptions
        </h1>
        <p className="text-lg text-muted-foreground">
          Channels you've subscribed to and their latest content
        </p>
      </motion.div>

      {subscriptions.length === 0 ? (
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
            <User className="w-12 h-12 text-white" />
          </motion.div>
          <h3 className="text-2xl font-bold text-gradient mb-2">No subscriptions yet</h3>
          <p className="text-muted-foreground mb-8 text-lg">Subscribe to channels to see their content here!</p>
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {subscriptions.map((subscription, index) => (
            <motion.div
              key={subscription._id || subscription.channel}
              className="card p-6 hover:shadow-lg transition-shadow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              whileHover={{ y: -2 }}
            >
              <div className="flex items-center space-x-4">
                <motion.img
                  src={subscription.avatar || '/placeholder-avatar.jpg'}
                  alt={subscription.fullName || subscription.username}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/20"
                  whileHover={{ scale: 1.05 }}
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground truncate">
                    {subscription.fullName || subscription.username}
                  </h3>
                  <p className="text-sm text-muted-foreground truncate">
                    @{subscription.username || subscription.fullName?.toLowerCase().replace(/\s+/g, '')}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {subscription.subscribersCount || 0} subscribers
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Latest activity</span>
                  <span className="text-primary font-medium">
                    {subscription.latestVideo ? 'Active' : 'No recent videos'}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

const LikedVideosPage = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLikedVideos();
  }, []);

  const fetchLikedVideos = async () => {
    try {
      console.log('Fetching liked videos...');
      const response = await likeAPI.getLikedVideos();
      console.log('Liked videos response:', response);
      console.log('Liked videos data:', response.data);
      console.log('Liked videos docs:', response.data?.data);
      const likedVideos = response.data?.data || [];
      console.log('Setting videos to:', likedVideos);
      setVideos(likedVideos);
    } catch (err) {
      console.error('Error fetching liked videos:', err);
      setError(`Failed to load liked videos: ${err.message}`);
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
          Your Favourite Videos
        </h1>
        <p className="text-lg text-muted-foreground">
          Videos you've liked and saved for later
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
            <Heart className="w-12 h-12 text-white fill-current" />
          </motion.div>
          <h3 className="text-2xl font-bold text-gradient mb-2">No liked videos yet</h3>
          <p className="text-muted-foreground mb-8 text-lg">Start liking videos to see them here!</p>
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

const WatchHistoryPage = () => (
  <div>
    <h1 className="text-2xl font-bold mb-6">Watch History</h1>
    <p>Your watch history</p>
  </div>
);

const TrendingPage = () => (
  <div>
    <h1 className="text-2xl font-bold mb-6">Trending</h1>
    <p>Trending videos</p>
  </div>
);


export default App;
