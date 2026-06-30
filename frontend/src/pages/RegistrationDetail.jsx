import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, Printer, Save } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import TopControls from '../components/TopControls.jsx';
import api from '../api/client.js';

const STATUSES = ['pending', 'under_review', 'approved', 'rejected'];
const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace('/api', '');

export default function RegistrationDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/admin/registrations/${id}`);
      setData(res.data.data);
    } catch (err) {
      toast.error('فشل تحميل الطلب');
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleChange = (field, value) => setData((d) => ({ ...d, [field]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/admin/registrations/${id}`, data);
      toast.success('تم الحفظ بنجاح');
    } catch (err) {
      toast.error('فشل الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handlePrint = async () => {
    const res = await api.get(`/admin/registrations/${id}/export/pdf`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    window.open(url, '_blank');
  };

  if (!data) return <div className="min-h-screen flex items-center justify-center">...</div>;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-ink text-ink dark:text-white">
      <header className="flex items-center justify-between px-6 md:px-12 py-5 bg-white dark:bg-[#1a1a1a] border-b border-gray-100 dark:border-gray-800">
        <Logo size="sm" />
        <TopControls />
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate('/admin')} className="flex items-center gap-2 text-gray-500 hover:text-gold">
            <ArrowRight size={18} /> {t('back')}
          </button>
          <div className="flex gap-2">
            <button onClick={handlePrint} className="btn-outline flex items-center gap-2">
              <Printer size={16} /> {t('print')}
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-gold flex items-center gap-2 disabled:opacity-50">
              <Save size={16} /> {saving ? '...' : t('save')}
            </button>
          </div>
        </div>

        <div className="card dark:bg-[#1a1a1a] dark:border-gray-800 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-xl font-black">#{data.request_number} — {data.full_name}</h1>
            <select
              className="input-field w-auto"
              value={data.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              {STATUSES.map((s) => <option key={s} value={s}>{t(s)}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <EditField label={t('fullName')} value={data.full_name} onChange={(v) => handleChange('full_name', v)} />
            <EditField label={t('businessName')} value={data.business_name} onChange={(v) => handleChange('business_name', v)} />
            <EditField label={t('phone')} value={data.phone} onChange={(v) => handleChange('phone', v)} />
            <EditField label={t('whatsapp')} value={data.whatsapp} onChange={(v) => handleChange('whatsapp', v)} />
            <EditField label={t('email')} value={data.email} onChange={(v) => handleChange('email', v)} />
            <EditField label={t('city')} value={data.city} onChange={(v) => handleChange('city', v)} />
            <EditField label={t('country')} value={data.country} onChange={(v) => handleChange('country', v)} />
            <EditField label={t('tripDuration')} value={data.trip_duration} onChange={(v) => handleChange('trip_duration', v)} />
            <EditField label={t('pricePerPerson')} value={data.price_per_person} onChange={(v) => handleChange('price_per_person', v)} />
            <EditField label={t('pricePerGroup')} value={data.price_per_group} onChange={(v) => handleChange('price_per_group', v)} />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-semibold mb-1">{t('description')}</label>
            <textarea
              className="input-field"
              rows={3}
              value={data.description || ''}
              onChange={(e) => handleChange('description', e.target.value)}
            />
          </div>
        </div>

        {data.files?.length > 0 && (
          <div className="card dark:bg-[#1a1a1a] dark:border-gray-800">
            <h2 className="section-title">{t('section4Title')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {data.files.map((f) => (
                <a
                  key={f.id}
                  href={`${API_ORIGIN}/uploads/${f.file_path}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block border border-gray-100 dark:border-gray-800 rounded-lg p-3 text-xs hover:border-gold transition-colors"
                >
                  {f.mime_type?.startsWith('image/') ? (
                    <img src={`${API_ORIGIN}/uploads/${f.file_path}`} alt={f.original_name} className="w-full h-24 object-cover rounded-md mb-2" />
                  ) : (
                    <div className="w-full h-24 flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-md mb-2 text-gray-400">
                      {f.file_type}
                    </div>
                  )}
                  <p className="truncate">{f.original_name}</p>
                </a>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function EditField({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1">{label}</label>
      <input className="input-field" value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
