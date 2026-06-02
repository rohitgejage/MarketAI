import { useState, useEffect } from 'react';
import API from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get('/admin/users');
        setUsers(data.data);
      } catch (error) {
        console.error("Failed to load users", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-white">All Users</h1>
        <p className="text-gray-400">{users.length} Users Found</p>
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden">
        <table className="w-full text-white">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left p-6">Name</th>
              <th className="text-left p-6">Email</th>
              <th className="text-left p-6">Plan</th>
              <th className="text-left p-6">Credits</th>
              <th className="text-left p-6">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-b border-white/10 hover:bg-white/5">
                <td className="p-6 font-medium">{user.name}</td>
                <td className="p-6 text-gray-300">{user.email}</td>
                <td className="p-6">
                  <span className={`capitalize px-4 py-1 rounded-full text-sm ${
                    user.subscription?.plan === 'monthly' || user.subscription?.plan === 'yearly'
                      ? 'bg-emerald-500/20 text-emerald-400' 
                      : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {user.subscription?.plan || "Free"}
                  </span>
                </td>
                <td className="p-6 font-mono">{user.credits}</td>
                <td className="p-6 text-gray-400">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Users;