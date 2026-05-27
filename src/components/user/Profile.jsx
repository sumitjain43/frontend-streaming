import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { authAPI } from '../../services/api';
import { useSubscription } from '../../contexts/SubscriptionContext';

const Profile = () => {
  const { refreshProfile } = useSubscription();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: ''
  });
  const [avatar, setAvatar] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [coverPreview, setCoverPreview] = useState('');

  useEffect(() => {
    fetchUserProfile();
  }, []);

  // Listen for subscription changes to refresh profile
  useEffect(() => {
    if (refreshProfile) {
      console.log('Refreshing profile due to subscription change');
      fetchUserProfile();
    }
  }, [refreshProfile]);

  const fetchUserProfile = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      setUser(response.data.data);
      setFormData({
        fullName: response.data.data.fullName,
        email: response.data.data.email
      });
      setAvatarPreview(response.data.data.avatar);
      setCoverPreview(response.data.data.coverImage || '');
    } catch (error) {
      console.error('Error fetching user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  // Function to refresh user profile data
  const refreshUserProfile = () => {
    fetchUserProfile();
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files.length === 0) return;

    if (name === 'avatar') {
      setAvatar(files[0]);
      setAvatarPreview(URL.createObjectURL(files[0]));
    } else if (name === 'coverImage') {
      setCoverImage(files[0]);
      setCoverPreview(URL.createObjectURL(files[0]));
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      // Update account details first
      await authAPI.updateAccount({
        fullName: formData.fullName,
        email: formData.email
      });

      // Update avatar if changed
      if (avatar) {
        const avatarFormData = new FormData();
        avatarFormData.append('avatar', avatar);
        await authAPI.updateAvatar(avatarFormData);
      }

      // Update cover image if changed
      if (coverImage) {
        const coverFormData = new FormData();
        coverFormData.append('coverImage', coverImage);
        await authAPI.updateCoverImage(coverFormData);
      }

      setEditing(false);
      setAvatar(null);
      setCoverImage(null);
      fetchUserProfile(); // Refresh profile data
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="rounded-full h-32 w-32 border-b-2 border-primary"
        ></motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mt-8 text-foreground"
      >
        User not found
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-4xl mx-auto p-6"
    >
      {/* Cover Image */}
      <motion.div
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="relative h-64 bg-secondary rounded-xl overflow-hidden mb-6 shadow-lg"
      >
        {coverPreview ? (
          <img
            src={coverPreview}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-primary to-primary/80"></div>
        )}
        {editing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-4 right-4"
          >
            <input
              type="file"
              name="coverImage"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="coverImageInput"
            />
            <label
              htmlFor="coverImageInput"
              className="bg-card text-foreground px-4 py-2 rounded-lg cursor-pointer hover:bg-secondary transition-colors shadow-md"
            >
              Change Cover
            </label>
          </motion.div>
        )}
      </motion.div>

      {/* Profile Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="card p-6"
      >
        <div className="flex items-center space-x-6 mb-6">
          {/* Avatar */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="relative"
          >
            <img
              src={avatarPreview}
              alt="Avatar"
              className="w-24 h-24 rounded-full object-cover border-4 border-card shadow-lg"
            />
            {editing && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute bottom-0 right-0"
              >
                <input
                  type="file"
                  name="avatar"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="avatarInput"
                />
                <label
                  htmlFor="avatarInput"
                  className="bg-primary text-primary-foreground p-2 rounded-full cursor-pointer hover:bg-primary/90 transition-colors shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </label>
              </motion.div>
            )}
          </motion.div>

          {/* User Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex-1"
          >
            <h1 className="text-2xl font-bold text-foreground">{user.fullName}</h1>
            <p className="text-muted-foreground">@{user.username}</p>
            <p className="text-muted-foreground">{user.email}</p>
          </motion.div>

          {/* Edit Button */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {!editing ? (
              <motion.button
                onClick={() => setEditing(true)}
                className="btn btn-primary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Edit Profile
              </motion.button>
            ) : (
              <div className="flex space-x-2">
                <motion.button
                  onClick={handleUpdateProfile}
                  className="btn bg-green-600 hover:bg-green-700 text-white"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Save
                </motion.button>
                <motion.button
                  onClick={() => {
                    setEditing(false);
                    setFormData({
                      fullName: user.fullName,
                      email: user.email
                    });
                    setAvatar(null);
                    setCoverImage(null);
                    setAvatarPreview(user.avatar);
                    setCoverPreview(user.coverImage || '');
                  }}
                  className="btn btn-secondary"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel
                </motion.button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Edit Form */}
        {editing && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            onSubmit={handleUpdateProfile}
            className="space-y-4 mb-6"
          >
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-secondary border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                required
              />
            </div>
          </motion.form>
        )}

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border"
        >
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{user.subscribersCount || 0}</div>
            <div className="text-muted-foreground">Subscribers</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{user.channelsSubscribedToCount || 0}</div>
            <div className="text-muted-foreground">Subscribed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-foreground">{user.watchHistory?.length || 0}</div>
            <div className="text-muted-foreground">Videos Watched</div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default Profile;
