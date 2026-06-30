import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Users, Building2, MapPin, FileText, Search, Download, Eye, Trash2, LogOut } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import TopControls from '../components/TopControls.jsx';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const ACTIVITY_TYPES = ['tour_guide', 'tour_company', 'tourist_site', 'transport_company', 'hotel', 'other'];
const STATUSES = ['pending', 'under_review', 'approved', 'rejected'];

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  under_review: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [activityType, setActivityType] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/stats');
      setStats(data.data);
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchRegistrations = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/registrations', {
        params: { search, activity_type: activityType, status, page, limit: 15 },
      });
      setRows(data.data);
      setPagination(data.pagination);
    } catch (err) {
      toast.error('فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
  }, [search, activityType, status]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => {
    const timer = setTimeout(() => fetchRegistrations(1), 350);
    return () => clearTimeout(timer);
  }, [fetchRegistrations]);

  const handleDelete = async (id) => {
    if (!window.confirm(t('confirmDelete'))) return;
    try {
      await api.delete(`/admin/registrations/${id}`);
      toast.success('تم الحذف بنجاح');
      fetchRegistrations(pagination.page);
      fetchStats();
    } catch (err) {
      toast.error('فشل الحذف');
    }
  };

  const handleExportExcel = async () => {
    try {
      const res = await api.get('/admin/registrations/export/excel', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'smart-business-registrations.xlsx';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error('فشل التصدير');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const STAT_CARDS = stats ? [
    { label: t('totalRequests'), value: stats.total_requests, icon: FileText },
    { label: t('totalGuides'), value: stats.total_guides, icon: Users },
    { label: t('totalCompanies'), value: stats.total_companies, icon: Building2 },
    { label: t('totalSites'), value: stats.total_sites, icon: MapPin },
    { label: t('newRequests'), value: stats.new_requests, icon: FileText },
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-ink text-ink dark:text-white">
      <header className="flex items-center justify-between px-6 md:px-12 py-5 bg-white dark:bg-[#1a1a1a] border-b border-gray-100 dark:border-gray-800">
        <Logo size="sm" />
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-400 hidden sm:block">{admin?.full_name}</span>
          <TopControls />
          <button onClick={handleLogout} className="p-2 rounded-lg border border-gray-300 dark:border-gray-700 hover:border-gold hover:text-gold transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <main className="px-6 md:px-12 py-8">
        <h1 className="text-2xl font-black mb-6">{t('dashboard')}</h1>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {STAT_CARDS.map(({ label, value, icon: Icon }) => (
            <div key={label} className="card dark:bg-[#1a1a1a] dark:border-gray-800">
              <Icon className="text-gold mb-2" size={22} />
              <p className="text-2xl font-black">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        <div className="card dark:bg-[#1a1a1a] dark:border-gray-800">
          <div className="flex flex-col md:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute top-3 start-3 text-gray-400" size={18} />
              <input
                className="input-field ps-10"
                placeholder={t('search')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select className="input-field md:w-48" value={activityType} onChange={(e) => setActivityType(e.target.value)}>
              <option value="">{t('filterActivity')}</option>
              {ACTIVITY_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <select className="input-field md:w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">{t('filterStatus')}</option>
              {STATUSES.map((s) => <option key={s} value={s}>{t(s)}</option>)}
            </select>
            <button onClick={handleExportExcel} className="btn-outline flex items-center gap-2 whitespace-nowrap">
              <Download size={16} /> {t('exportExcel')}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-gray-500 border-b border-gray-100 dark:border-gray-800">
                  <th className="py-3 px-2 text-start">{t('requestNo')}</th>
                  <th className="py-3 px-2 text-start">{t('name')}</th>
                  <th className="py-3 px-2 text-start">{t('activity')}</th>
                  <th className="py-3 px-2 text-start">{t('phone')}</th>
                  <th className="py-3 px-2 text-start">{t('date')}</th>
                  <th className="py-3 px-2 text-start">{t('status')}</th>
                  <th className="py-3 px-2 text-start">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-8 text-gray-400">...</td></tr>
                ) : rows.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-8 text-gray-400">لا توجد نتائج</td></tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id} className="border-b border-gray-50 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/40">
                      <td className="py-3 px-2 font-bold text-gold">#{row.request_number}</td>
                      <td className="py-3 px-2">{row.full_name}</td>
                      <td className="py-3 px-2">{row.activity_type}</td>
                      <td className="py-3 px-2">{row.phone}</td>
                      <td className="py-3 px-2 text-gray-500">{new Date(row.created_at).toLocaleDateString()}</td>
                      <td className="py-3 px-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${STATUS_COLORS[row.status]}`}>
                          {t(row.status)}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex gap-2">
                          <Link to={`/admin/registrations/${row.id}`} className="p-1.5 rounded-lg hover:bg-gold/10 text-gold">
                            <Eye size={16} />
                          </Link>
                          <button onClick={() => handleDelete(row.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => fetchRegistrations(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-bold ${
                    p === pagination.page ? 'bg-gold text-ink' : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
