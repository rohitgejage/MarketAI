import { useState, useEffect } from 'react';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalGenerations: 0,
    activeSubscriptions: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await API.get('/admin/dashboard');
        setStats(data.data);
      } catch (error) {
        console.error("Failed to load admin dashboard", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-4xl font-bold text-white mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-gradient-to-br from-blue-600 to-cyan-600 p-6 rounded-3xl text-white">
          <p className="text-sm opacity-80">Total Users</p>
          <h3 className="text-5xl font-bold mt-3">{stats.totalUsers}</h3>
        </div>

        <div className="bg-gradient-to-br from-purple-600 to-violet-600 p-6 rounded-3xl text-white">
          <p className="text-sm opacity-80">Total Generations</p>
          <h3 className="text-5xl font-bold mt-3">{stats.totalGenerations}</h3>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 p-6 rounded-3xl text-white">
          <p className="text-sm opacity-80">Active Subscriptions</p>
          <h3 className="text-5xl font-bold mt-3">{stats.activeSubscriptions}</h3>
        </div>

        <div className="bg-gradient-to-br from-amber-600 to-orange-600 p-6 rounded-3xl text-white">
          <p className="text-sm opacity-80">Total Revenue</p>
          <h3 className="text-5xl font-bold mt-3">₹{stats.totalRevenue}</h3>
        </div>
      </div>

      <div className="mt-10 bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
        <h2 className="text-2xl font-semibold text-white mb-6">Recent Activity</h2>
        <p className="text-gray-400">Recent generations and payments will appear here.</p>
      </div>
    </div>
  );
};

export default AdminDashboard;