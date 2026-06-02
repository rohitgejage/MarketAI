//Frontend/src/pages/Login.js

import { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { AuthContext } from '../context/AuthContext';

import {
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data } = await API.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      });

      login(data.user, data.token);
      navigate('/');
      alert("Login successful! 🎉");
    } catch (error) {
      console.error(error.response?.data);
      alert(error.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#1E293B] flex items-center justify-center px-4 py-10">

      {/* Background Glow */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-cyan-500/20 blur-3xl rounded-full"></div>

      <div className="absolute bottom-0 right-0 w-72 h-72 bg-purple-500/20 blur-3xl rounded-full"></div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md">

        <div className="relative overflow-hidden rounded-[32px] bg-white/10 backdrop-blur-2xl border border-white/10 shadow-2xl">

          {/* Top Gradient Line */}
          <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600"></div>

          <div className="p-7 sm:p-9">

            {/* Logo */}
            <div className="flex justify-center mb-8">

              <div className="w-20 h-20 rounded-3xl bg-gradient-to-r from-cyan-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-cyan-500/20">
                <Sparkles className="text-white" size={36} />
              </div>
            </div>

            {/* Heading */}
            <div className="text-center mb-8">

              <h2 className="text-4xl font-extrabold text-white">
                Welcome Back
              </h2>

              <p className="text-gray-400 mt-3 text-sm sm:text-base">
                Login to continue using MarketAI
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-5">

              {/* Email */}
              <div>
                <label className="block text-sm text-gray-300 mb-2 font-medium">
                  Email Address
                </label>

                <div className="relative">

                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <Mail size={20} />
                  </div>

                  <input
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 rounded-2xl pl-12 pr-4 py-4 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm text-gray-300 mb-2 font-medium">
                  Password
                </label>

                <div className="relative">

                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <Lock size={20} />
                  </div>

                  <input
                    type="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-gray-500 rounded-2xl pl-12 pr-4 py-4 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition"
                    required
                  />
                </div>
              </div>

              {/* Forgot Password */}
              <div className="flex justify-end">
                <button
                  type="button"
                  className="text-sm text-cyan-400 hover:text-cyan-300 transition"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="group w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-lg shadow-xl shadow-cyan-500/20 hover:scale-[1.02] transition duration-300 disabled:opacity-70"
              >
                {loading ? (
                  'Logging in...'
                ) : (
                  <>
                    Login
                    <ArrowRight
                      size={20}
                      className="group-hover:translate-x-1 transition"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Register */}
            <p className="text-center text-gray-400 mt-8 text-sm sm:text-base">
              Don&apos;t have an account?{' '}

              <Link
                to="/register"
                className="text-cyan-400 hover:text-cyan-300 font-semibold transition"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;