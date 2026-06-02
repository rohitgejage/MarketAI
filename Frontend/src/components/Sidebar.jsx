//Frontend/src/components/Sidebar.js

import { Link, useLocation } from 'react-router-dom';

import {
  LayoutDashboard,
  Sparkles,
  History,
  CreditCard,
  ArrowRight,
  Menu,
  MessageSquare,
  Mic,
  Eye,
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/',
      icon: <LayoutDashboard size={22} />,
    },
    {
      name: 'AI Chat',
      path: '/tools/chat',
      icon: <MessageSquare size={22} />,
    },
    {
      name: 'Voice AI',
      path: '/tools/voice',
      icon: <Mic size={22} />,
    },
    {
      name: 'Vision AI',
      path: '/tools/vision',
      icon: <Eye size={22} />,
    },
    {
      name: 'AI Tools',
      path: '/tools/description',
      icon: <Sparkles size={22} />,
    },
    {
      name: 'History',
      path: '/history',
      icon: <History size={22} />,
    },
    {
      name: 'Pricing',
      path: '/pricing',
      icon: <CreditCard size={22} />,
    },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed top-0 left-0 z-50 h-screen w-72 bg-[#081120] border-r border-white/10 backdrop-blur-2xl shadow-2xl overflow-hidden">
        
        {/* Background Glow */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-cyan-500/10 blur-3xl rounded-full"></div>

        <div className="relative z-10 flex flex-col h-full p-6">
          
          {/* Logo Space */}
          <div className="pt-24">
            
            {/* Header */}
            <div className="mb-10">
              
              <div className="flex items-center gap-4">
                
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-cyan-500/20">
                  <Sparkles className="text-white" size={30} />
                </div>

                <div>
                  <h2 className="text-2xl font-extrabold text-white tracking-tight">
                    AI Workspace
                  </h2>

                  <p className="text-sm text-gray-400 mt-1">
                    Smart AI Dashboard
                  </p>
                </div>
              </div>

              <p className="text-sm text-gray-400 mt-6 leading-relaxed">
                Manage your tools, AI generations and content creation workflow in one beautiful workspace.
              </p>
            </div>

            {/* Navigation */}
            <div className="space-y-3">
              
              {menuItems.map((item) => {
                const active = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`group relative flex items-center gap-4 px-5 py-4 rounded-3xl transition-all duration-300 overflow-hidden ${
                      active
                        ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-2xl shadow-cyan-500/20'
                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {/* Glow Effect */}
                    {active && (
                      <div className="absolute inset-0 bg-white/10"></div>
                    )}

                    {/* Icon */}
                    <div
                      className={`relative z-10 flex items-center justify-center w-12 h-12 rounded-2xl transition-all duration-300 ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-white/5 text-gray-300 group-hover:bg-white/10 group-hover:text-white'
                      }`}
                    >
                      {item.icon}
                    </div>

                    {/* Text */}
                    <div className="relative z-10">
                      
                      <h4 className="font-semibold text-[15px] tracking-wide">
                        {item.name}
                      </h4>

                      <p className="text-xs opacity-70 mt-1">
                        Open {item.name}
                      </p>
                    </div>

                    {/* Active Dot */}
                    {active && (
                      <div className="ml-auto relative z-10 w-2.5 h-2.5 rounded-full bg-white shadow-lg"></div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="mt-auto pb-6">
            
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-700 p-[1px] shadow-2xl shadow-cyan-500/10">
              
              <div className="rounded-[32px] bg-[#111827] p-6">
                
                <div className="w-16 h-16 rounded-3xl bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center shadow-xl shadow-cyan-500/20">
                  <Sparkles className="text-white" size={30} />
                </div>

                <h3 className="text-2xl font-bold text-white mt-6 leading-snug">
                  Explore AI Tools
                </h3>

                <p className="text-gray-400 text-sm mt-3 leading-relaxed">
                  Create captions, SEO content, ad copies and powerful AI marketing content instantly.
                </p>

                <Link
                  to="/tools/description"
                  className="mt-6 flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-semibold hover:scale-[1.02] active:scale-[0.98] transition duration-300 shadow-lg shadow-cyan-500/20"
                >
                  Start Creating
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navbar */}
      <div className="lg:hidden fixed bottom-0 left-0 w-full z-50 border-t border-white/10 bg-[#081120]/95 backdrop-blur-2xl">
        
        <div className="grid grid-cols-4 gap-2 px-3 py-3">
          
          {menuItems.map((item) => {
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center justify-center py-3 rounded-2xl transition-all duration-300 ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-xl shadow-cyan-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <div
                  className={`flex items-center justify-center w-11 h-11 rounded-2xl ${
                    active
                      ? 'bg-white/20'
                      : 'bg-white/5'
                  }`}
                >
                  {item.icon}
                </div>

                <span className="text-[11px] mt-2 font-medium">
                  {item.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default Sidebar;