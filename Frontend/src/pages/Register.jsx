import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';

import {
  User,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Loader2
} from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await API.post('/auth/register', { name, email, password });
      
      alert("Registration successful! Please login now.");
      navigate('/login');
    } catch (error) {
      alert(error.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#1E293B] flex items-center justify-center px-4 py-10">
      
      <div className="absolute top-0 left-0 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full"></div>

      <div className="relative z-10 w-full max-w-md">
        <div className="relative overflow-hidden rounded-[32px] bg-white/10 backdrop-blur-2xl border border-white/10 shadow-2xl">
          
          <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600"></div>

          <div className="p-7 sm:p-9">
            <div className="flex justify-center mb-8">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-cyan-500/20">
                <Sparkles className="text-white" size={36} />
              </div>
            </div>

            <div className="text-center mb-8">
              <h2 className="text-4xl font-extrabold text-white">Create Account</h2>
              <p className="text-gray-400 mt-3">Join MarketAI and unlock AI power</p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <label className="block text-sm text-gray-300 mb-2 font-medium">Full Name</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <User size={20} />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 rounded-2xl pl-12 pr-4 py-4 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2 font-medium">Email Address</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <Mail size={20} />
                  </div>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 rounded-2xl pl-12 pr-4 py-4 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2 font-medium">Password</label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <Lock size={20} />
                  </div>
                  <input
                    type="password"
                    placeholder="Create strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 rounded-2xl pl-12 pr-4 py-4 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-lg shadow-xl shadow-cyan-500/20 hover:scale-[1.02] transition duration-300 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition" />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-gray-400 mt-8 text-sm sm:text-base">
              Already have an account?{' '}
              <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;