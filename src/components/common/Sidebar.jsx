import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  Play,
  Heart,
  Clock,
  User,
  Settings,
  TrendingUp,
  Grid3X3,
  ChevronRight
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const mainMenuItems = [
    {
      name: 'Home',
      path: '/',
      icon: Home,
      description: 'Discover videos'
    },
    {
      name: 'Your Videos',
      path: '/my-videos',
      icon: Play,
      description: 'Manage your content'
    },
    {
      name: 'Subscriptions',
      path: '/subscriptions',
      icon: User,
      description: 'Followed channels'
    },
    {
      name: 'Liked Videos',
      path: '/liked',
      icon: Heart,
      description: 'Your favorites'
    },
    {
      name: 'Watch History',
      path: '/watch-history',
      icon: Clock,
      description: 'Recently watched'
    }
  ];

  const exploreItems = [
    {
      name: 'Trending',
      path: '/trending',
      icon: TrendingUp,
      description: 'Popular content'
    },
    // {
    //   name: 'Categories',
    //   path: '/categories',
    //   icon: Grid3X3,
    //   description: 'Browse by topic'
    // }
  ];
  
  const categoryItems = [
    { name: 'Music', path: '/categories?category=Music' },
    { name: 'Gaming', path: '/categories?category=Gaming' },
    { name: 'Sports', path: '/categories?category=Sports' },
    { name: 'Education', path: '/categories?category=Education' },
    { name: 'Entertainment', path: '/categories?category=Entertainment' }
  ];

  const MenuItem = ({ item, isActive }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Link
        to={item.path}
        className={`group flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
          isActive
            ? 'bg-primary/10 text-primary border-r-2 border-primary'
            : 'text-foreground hover:bg-secondary/50 hover:text-primary'
        }`}
      >
        <motion.div
          className={`p-2 rounded-lg transition-colors ${
            isActive ? 'bg-primary text-primary-foreground' : 'bg-secondary group-hover:bg-primary/10'
          }`}
          whileHover={{ rotate: 5 }}
        >
          <item.icon className="w-5 h-5" />
        </motion.div>
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">{item.name}</div>
          <div className={`text-xs transition-colors ${
            isActive ? 'text-primary/70' : 'text-muted-foreground group-hover:text-primary/60'
          }`}>
            {item.description}
          </div>
        </div>
        {isActive && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-primary"
          >
            <ChevronRight className="w-4 h-4" />
          </motion.div>
        )}
      </Link>
    </motion.div>
  );

  return (
    <motion.div
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-80 bg-card/50 backdrop-blur-xl border-r border-border h-full overflow-hidden"
    >
      <div className="p-6">
        {/* Logo/Brand */}
        <motion.div
          className="flex items-center space-x-3 mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">V</span>
          </div>
          <span className="text-lg font-bold text-gradient">VideoApp</span>
        </motion.div>

        {/* Main Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-4">
            Main
          </h3>
          <nav className="space-y-1">
            {mainMenuItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
              >
                <MenuItem
                  item={item}
                  isActive={location.pathname === item.path}
                />
              </motion.div>
            ))}
          </nav>
        </motion.div>

        {/* Explore Section */}
        <motion.div
          className="mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-4">
            Explore
          </h3>
          <nav className="space-y-1">
            {exploreItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
              >
                <MenuItem
                  item={item}
                  isActive={location.pathname === item.path}
                />
              </motion.div>
            ))}
          </nav>
        </motion.div>

        {/* Categories Section */}
        <motion.div
          className="mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-4">
            Categories
          </h3>
          <nav className="space-y-1">
            {categoryItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 + index * 0.1 }}
              >
                <Link
                  to={item.path}
                  className={`group flex items-center px-4 py-2 rounded-xl transition-all duration-200 ${
                    location.search.includes(`category=${item.name}`)
                      ? 'text-primary'
                      : 'text-foreground hover:text-primary'
                  }`}
                >
                  <span className="text-sm">{item.name}</span>
                </Link>
              </motion.div>
            ))}
          </nav>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          className="mt-8 p-4 bg-secondary/30 rounded-xl border border-border/50"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
        >
          <h4 className="text-sm font-medium mb-3 text-gradient">Quick Stats</h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Videos Watched</span>
              <span className="font-medium">24</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subscriptions</span>
              <span className="font-medium">12</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Liked Videos</span>
              <span className="font-medium">8</span>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          className="mt-8 pt-4 border-t border-border"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              © 2024 VideoApp
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Made with ❤️ for creators
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Sidebar;