import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import TopControls from '../components/TopControls.jsx';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.token, data.admin);
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'فشل تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <header className="flex items-center justify-between px-6 md:px-12 py-5">
        <Link to="/"><Logo size="sm" /></Link>
        <TopControls />
      </header>
      <main className="flex-1 flex items-center justify-center px-6">
        <form onSubmit={handleSubmit} className="bg-[#1a1a1a] border border-gray-800 rounded-2xl p-8 w-full max-w-sm shadow-xl">
          <div className="flex justify-center mb-6">
            <span className="w-14 h-14 rounded-full bg-gold/10 flex items-center justify-center">
              <Lock className="text-gold" size={24} />
            </span>
          </div>
          <h1 className="text-xl font-bold text-white text-center mb-6">{t('adminLogin')}</h1>
          <div className="space-y-4">
            <input
              type="email"
              placeholder={t('email')}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field dark"
            />
            <input
              type="password"
              placeholder={t('password')}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field dark"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-gold w-full mt-6 disabled:opacity-50">
            {loading ? '...' : t('login')}
          </button>
        </form>
      </main>
    </div>
  );
}
