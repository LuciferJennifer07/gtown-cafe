import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { Coffee, Lock, User, AlertCircle } from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { user } = useApp();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in as admin, redirect immediately
  useEffect(() => {
    const token = localStorage.getItem('larome_admin_token');
    if (token) {
      navigate('/admin/dashboard');
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Login failed. Please check credentials.');
      }

      const data = await res.json();
      
      // Save Admin authentication details
      localStorage.setItem('larome_admin_token', data.token);
      localStorage.setItem('larome_admin_user', JSON.stringify(data.user));

      navigate('/admin/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-cafe-cream dark:bg-cafe-dark transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-cafe-card rounded-3xl border border-cafe-gold/25 p-8 shadow-2xl relative overflow-hidden">
        
        {/* Decorative elements */}
        <div className="absolute -top-12 -right-12 w-24 h-24 bg-cafe-gold/10 rounded-full filter blur-lg"></div>

        {/* Branding header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-cafe-espresso text-cafe-gold rounded-2xl flex items-center justify-center mx-auto mb-3 border border-cafe-gold/15">
            <Coffee className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-cafe-espresso dark:text-white">Staff Entrance</h2>
          <p className="text-xs text-gray-500 mt-1">L'Arôme Administration Portal</p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-5 flex items-center gap-2 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4.5 h-4.5 text-cafe-gold" />
              <input
                type="text"
                required
                placeholder="E.g. admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-cafe-beige dark:bg-cafe-dark border border-cafe-gold/30 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cafe-gold dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 uppercase mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4.5 h-4.5 text-cafe-gold" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-cafe-beige dark:bg-cafe-dark border border-cafe-gold/30 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cafe-gold dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 py-3.5 bg-cafe-espresso text-cafe-cream hover:bg-cafe-gold hover:text-cafe-espresso font-bold rounded-xl text-sm transition-all duration-300 shadow-md"
          >
            {loading ? "Verifying..." : "Access Control"}
          </button>
        </form>

        <div className="mt-8 pt-4 border-t border-cafe-gold/15 text-center">
          <p className="text-[10px] text-gray-400">Demo Account Credentials:<br /><strong>admin</strong> / <strong>admin123</strong></p>
        </div>

      </div>
    </div>
  );
}
