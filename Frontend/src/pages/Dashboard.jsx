import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import CreditBalance from '../components/CreditBalance';
import API from '../utils/api';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ totalGenerations: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await API.get('/ai/history');
        setStats({ totalGenerations: data.count });
      } catch (error) {
        console.log(error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#111827] to-[#1e293b] text-white p-4 sm:p-6 lg:p-8">
      
      {/* Welcome Section */}
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
          Welcome back,
          <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            {" "} {user?.name}
          </span>{" "}
          👋
        </h1>

        <p className="text-gray-400 mt-3 text-sm sm:text-base">
          Manage your AI tools, credits and content generation easily.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        
        {/* Credit Balance */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-1 shadow-2xl">
          <div className="rounded-3xl overflow-hidden">
            <CreditBalance credits={user?.credits || 0} />
          </div>
        </div>

        {/* Total Generations */}
        <div className="relative overflow-hidden bg-white/10 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl hover:scale-[1.02] transition duration-300">
          
          <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-500/20 blur-3xl rounded-full"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <h3 className="text-gray-300 text-sm sm:text-base font-medium">
                Total Generations
              </h3>

              <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-2xl">
                ⚡
              </div>
            </div>

            <p className="text-4xl sm:text-5xl font-bold mt-6 text-white">
              {stats.totalGenerations}
            </p>

            <p className="text-gray-400 mt-2 text-sm">
              AI contents generated successfully
            </p>
          </div>
        </div>

        {/* Current Plan */}
        <div className="relative overflow-hidden bg-white/10 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl hover:scale-[1.02] transition duration-300">
          
          <div className="absolute bottom-0 left-0 w-28 h-28 bg-purple-500/20 blur-3xl rounded-full"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <h3 className="text-gray-300 text-sm sm:text-base font-medium">
                Current Plan
              </h3>

              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center text-2xl">
                👑
              </div>
            </div>

            <p className="text-3xl sm:text-4xl font-bold mt-6 capitalize text-white">
              {user?.subscription?.plan || "Free"}
            </p>

            <p className="text-gray-400 mt-2 text-sm">
              Your active subscription plan
            </p>
          </div>
        </div>
      </div>

      {/* Quick Start */}
      <div className="mt-14">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold">
            Quick Start 🚀
          </h2>

          <span className="text-sm text-gray-400">
            Start creating AI content instantly
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          
          {/* Product Description */}
          <a
            href="/tools/description"
            className="group relative overflow-hidden rounded-3xl p-[1px] bg-gradient-to-r from-cyan-500 to-purple-600 hover:scale-[1.02] transition duration-300"
          >
            <div className="bg-[#111827] rounded-3xl p-7 h-full">
              
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-3xl">
                  ✍️
                </div>

                <span className="text-cyan-400 text-sm font-medium">
                  AI Powered
                </span>
              </div>

              <h3 className="text-2xl font-bold mt-6 group-hover:text-cyan-400 transition">
                Product Description
              </h3>

              <p className="mt-3 text-gray-400 leading-relaxed">
                Generate high-converting product descriptions with advanced AI.
              </p>

              <div className="mt-6 flex items-center gap-2 text-cyan-400 font-medium">
                Start Creating →
              </div>
            </div>
          </a>

          {/* Instagram Caption */}
          <a
            href="/tools/caption"
            className="group relative overflow-hidden rounded-3xl p-[1px] bg-gradient-to-r from-pink-500 to-rose-500 hover:scale-[1.02] transition duration-300"
          >
            <div className="bg-[#111827] rounded-3xl p-7 h-full">
              
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-pink-500/20 flex items-center justify-center text-3xl">
                  📸
                </div>

                <span className="text-pink-400 text-sm font-medium">
                  Viral Content
                </span>
              </div>

              <h3 className="text-2xl font-bold mt-6 group-hover:text-pink-400 transition">
                Instagram Captions
              </h3>

              <p className="mt-3 text-gray-400 leading-relaxed">
                Create viral Instagram captions with emojis and engagement hooks.
              </p>

              <div className="mt-6 flex items-center gap-2 text-pink-400 font-medium">
                Generate Now →
              </div>
            </div>
          </a>

          {/* AI Chatbot Assistant */}
          <a
            href="/tools/chat"
            className="group relative overflow-hidden rounded-3xl p-[1px] bg-gradient-to-r from-purple-500 to-indigo-600 hover:scale-[1.02] transition duration-300"
          >
            <div className="bg-[#111827] rounded-3xl p-7 h-full">
              
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/20 flex items-center justify-center text-3xl">
                  💬
                </div>

                <span className="text-purple-400 text-sm font-medium">
                  General Chat
                </span>
              </div>

              <h3 className="text-2xl font-bold mt-6 group-hover:text-purple-400 transition">
                AI Assistant Chat
              </h3>

              <p className="mt-3 text-gray-400 leading-relaxed">
                Chat with AI, write code, answer questions, and brainstorm ideas in real-time.
              </p>

              <div className="mt-6 flex items-center gap-2 text-purple-400 font-medium">
                Start Chatting →
              </div>
            </div>
          </a>

          {/* Voice Assistant */}
          <a
            href="/tools/voice"
            className="group relative overflow-hidden rounded-3xl p-[1px] bg-gradient-to-r from-cyan-400 to-blue-600 hover:scale-[1.02] transition duration-300"
          >
            <div className="bg-[#111827] rounded-3xl p-7 h-full">

              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-3xl">
                  🎙️
                </div>

                <span className="text-cyan-400 text-sm font-medium">
                  Voice Powered
                </span>
              </div>

              <h3 className="text-2xl font-bold mt-6 group-hover:text-cyan-400 transition">
                Voice Assistant
              </h3>

              <p className="mt-3 text-gray-400 leading-relaxed">
                Open apps, control your browser, and get instant answers — all with your voice.
              </p>

              <div className="mt-6 flex items-center gap-2 text-cyan-400 font-medium">
                Start Speaking →
              </div>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;