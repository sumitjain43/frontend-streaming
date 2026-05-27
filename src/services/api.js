import axios from 'axios';

const API_BASE_URL = 'https://backend-streaming-silk.vercel.app/api/v1';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  // Do NOT set default Content-Type, let axios detect it
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Only set JSON if not sending FormData
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(`${API_BASE_URL}/users/refresh-token`, {
          refreshToken,
        });

        const { accessToken } = response.data.data;
        localStorage.setItem('accessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh token failed, redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (data) => api.post('/users/login', data),
  register: (data) => api.post('/users/register', data),
  logout: () => api.post('/users/logout'),
  getCurrentUser: () => api.get('/users/current-user'),
  refreshToken: () => api.post('/users/refresh-token'),
  changePassword: (data) => api.post('/users/change-password', data),
  updateAccount: (data) => api.patch('/users/update-account', data), // FormData auto-handled
  updateAvatar: (data) => api.patch('/users/avatar', data),
  updateCoverImage: (data) => api.patch('/users/cover-image', data),
  getUserChannelProfile: (username) => api.get(`/users/c/${username}`),
  getWatchHistory: () => api.get('/users/history'),
};

// Video API
export const videoAPI = {
  getAllVideos: (params) => api.get('/videos', { params }),
  getTrendingVideos: (params) => api.get('/videos/trending', { params }),
  getUserVideos: () => api.get('/videos/user/videos'),
  getVideoById: (videoId) => api.get(`/videos/${videoId}`),
  uploadVideo: (data) => api.post('/videos', data), // FormData auto-handled
  updateVideo: (videoId, data) => api.patch(`/videos/${videoId}`, data),
  deleteVideo: (videoId) => api.delete(`/videos/${videoId}`),
  togglePublishStatus: (videoId) => api.patch(`/videos/toggle/publish/${videoId}`),
};

// Subscription API
export const subscriptionAPI = {
  getSubscribedChannels: () => api.get('/subscriptions'),
  getUserChannelSubscribers: (channelId) => api.get(`/subscriptions/c/${channelId}`),
  toggleSubscription: (channelId) => api.post(`/subscriptions/c/${channelId}`),
};

// Comment API
export const commentAPI = {
  getVideoComments: (videoId) => api.get(`/comments/video/${videoId}`),
  addVideoComment: (videoId, data) => api.post(`/comments/video/${videoId}`, data),
  updateVideoComment: (commentId, data) => api.patch(`/comments/video/c/${commentId}`, data),
  deleteVideoComment: (commentId) => api.delete(`/comments/video/c/${commentId}`),
};

// Like API
export const likeAPI = {
  toggleVideoLike: (videoId) => api.post(`/likes/toggle/v/${videoId}`),
  toggleCommentLike: (commentId) => api.post(`/likes/toggle/c/${commentId}`),
  toggleTweetLike: (tweetId) => api.post(`/likes/toggle/t/${tweetId}`),
  getLikedVideos: () => api.get('/likes/videos'),
};

// Tweet API
export const tweetAPI = {
  getAllTweets: (params) => api.get('/tweets', { params }),
  getUserTweets: (userId) => api.get(`/tweets/user/${userId}`),
  createTweet: (data) => api.post('/tweets', data),
  updateTweet: (tweetId, data) => api.patch(`/tweets/${tweetId}`, data),
  deleteTweet: (tweetId) => api.delete(`/tweets/${tweetId}`),
  toggleTweetLike: (tweetId) => api.post(`/tweets/${tweetId}/like`),
  toggleRetweet: (tweetId) => api.post(`/tweets/${tweetId}/retweet`),
  createRetweet: (tweetId, data) => api.put(`/tweets/${tweetId}/retweet`, data),
  getTweetReplies: (tweetId, params) => api.get(`/tweets/${tweetId}/replies`, { params }),
  getTrendingHashtags: () => api.get('/tweets/trending'),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export default api;

