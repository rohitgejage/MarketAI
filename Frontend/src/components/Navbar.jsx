//Frontend/src/components/Navbar.js

import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';

import {
  Bell,
  Search,
  LogOut,
  Sparkles,
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  const location = useLocation();

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Dashboard';

      case '/history':
        return 'History';

      case '/pricing':
        return 'Pricing';

      case '/tools/description':
        return 'AI Description Generator';

      case '/tools/caption':
        return 'Instagram Caption Generator';

      case '/tools/seo':
        return 'SEO Generator';

      case '/tools/adcopy':
        return 'Ad Copy Generator';

      default:
        return 'MarketAI';
    }
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#081120]/80 backdrop-blur-2xl">
      
      <div className="w-full px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Left */}
          <div className="flex items-center gap-4">
            
            {/* Mobile Logo */}
            <Link
              to="/"
              className="lg:hidden flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <Sparkles className="text-white" size={22} />
              </div>

              <div>
                <h1 className="text-xl font-extrabold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                  MarketAI
                </h1>
              </div>
            </Link>

            {/* Page Title */}
            <div className="hidden sm:block">
              
              <h2 className="text-2xl font-bold text-white tracking-tight">
                {getPageTitle()}
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                AI powered content generation dashboard
              </p>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3 sm:gap-5">
            
            {/* Search */}
            <div className="hidden xl:flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-3 rounded-2xl min-w-[260px]">
              
              <Search
                size={18}
                className="text-gray-400"
              />

              <input
                type="text"
                placeholder="Search tools..."
                className="bg-transparent outline-none text-sm text-white placeholder-gray-500 w-full"
              />
            </div>

            {/* Notification */}
            <button className="hidden sm:flex items-center justify-center w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:text-white transition">
              
              <Bell size={20} />
            </button>

            {user ? (
              <>
                {/* User Card */}
                <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-3 sm:px-4 py-2 rounded-2xl hover:bg-white/10 transition">
                  
                  {/* Avatar */}
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center text-white font-bold uppercase shadow-lg shadow-cyan-500/20">
                    {user?.name?.charAt(0)}
                  </div>

                  {/* Info */}
                  <div className="hidden sm:block leading-tight">
                    
                    <p className="text-xs text-gray-400">
                      Welcome Back
                    </p>

                    <h4 className="text-sm font-semibold text-white truncate max-w-[120px]">
                      {user?.name}
                    </h4>
                  </div>
                </div>

                {/* Logout */}
                <button
                  onClick={logout}
                  className="group relative overflow-hidden flex items-center gap-2 px-4 sm:px-5 py-3 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 text-white text-sm font-semibold shadow-lg hover:scale-105 hover:shadow-red-500/30 transition duration-300"
                >
                  <LogOut
                    size={18}
                    className="group-hover:translate-x-0.5 transition"
                  />

                  <span className="hidden sm:block">
                    Logout
                  </span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="relative overflow-hidden px-5 sm:px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-sm font-semibold shadow-lg hover:scale-105 hover:shadow-cyan-500/30 transition duration-300"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;