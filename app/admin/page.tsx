'use client';
import { useState, useEffect } from 'react';
import AdminDashboard from '@/app/components/AdminDashboard';

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    if (password === 'maestra2025') { // Change this password
      setIsAuthenticated(true);
    } else {
      alert('Galat Password!');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="bg-[#1a1a1a] p-10 rounded-2xl border border-purple-500/30 w-96">
          <h2 className="text-3xl font-bold text-white text-center mb-8">Admin Login</h2>
          <input
            type="password"
            placeholder="Enter Admin Password"
            className="w-full bg-[#252525] text-white p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none mb-6"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
          <button
            onClick={handleLogin}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 py-4 rounded-xl font-semibold text-lg transition-all"
          >
            Login to Admin
          </button>
        </div>
      </div>
    );
  }

  return <AdminDashboard />;
}