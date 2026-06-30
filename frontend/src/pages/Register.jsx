import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2 } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import TopControls from '../components/TopControls.jsx';
import api from '../api/client.js';

const ACTIVITY_TYPES = ['tour_guide', 'tour_company', 'tourist_site', 'transport_company', 'hotel', 'other'];
const LANGUAGE_OPTIONS = ['العربية', 'English', 'Français', 'Deutsch', 'Español', 'Italiano', '中文', 'Русский'];

const initialForm = {
  full_name: '', business_name: '', activity_type: 'tour_guide', phone: '', whatsapp: '', email: '',
  service_name: '', description: '', city: '', country: '', address: '', google_maps_url: '',
  trip_duration: '', price_per_person: '', price_per_group: '', min_people: '', max_people: '',
  languages: [], included_services: '', excluded_services: '', cancellation_policy: '',
};

export default function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(null);
  const totalSteps = 4;

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const toggleLanguage = (lang) => {
    setForm((f) => ({
      ...f,
      languages: f.languages.includes(lang) ? f.languages.filter((l) => l !== lang) : [...f.languages, lang],
    }));
  };

  const handleFile = (field, fileList, multiple = false) => {
    setFiles((f) => ({ ...f, [field]: multiple ? Array.from(fileList) : fileList[0] }));
  };

  const validateStep = () => {
    if (step === 1) {
      if (!form.full_name || !form.activity_type || !form.phone || !form.email) {
        toast.error(t('required'));
        return false;
      }
    }
    return true;
  };

  const next = () => validateStep() && setStep((s) => Math.min(s + 1, totalSteps));
  const back = () => setStep((s) => Math.max(s - 1, 1));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (Array.isArray(value)) value.forEach((v) => fd.append(key, v));
        else fd.append(key, value ?? '');
      });
      Object.entries(files).forEach(([field, val]) => {
        if (Array.isArray(val)) val.forEach((file) => fd.append(field, file));
        else if (val) fd.append(field, val);
      });

      const { data } = await api.post('/register', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDone(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'حدث خطأ، حاول مرة أخرى');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-ink px-6">
        <div className="text-center max-w-md">
          <CheckCircle2 className="mx-auto text-gold mb-6" size={64} />
          <h1 className="text-2xl font-black mb-2 dark:text-white">{t('successTitle')}</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-2">{t('successDesc')}</p>
          <p className="font-bold text-gold mb-8">{t('requestNumber')}: #{done.request_number}</p>
          <Link to="/" className="btn-gold inline-block">{t('backHome')}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-ink text-ink dark:text-white">
      <header className="flex items-center justify-between px-6 md:px-12 py-5 bg-white dark:bg-[#1a1a1a] border-b border-gray-100 dark:border-gray-800">
        <Link to="/"><Logo size="sm" /></Link>
        <TopControls />
      </header>

      <main className="max-w-2xl mx-auto px-6 py-10">
        <div className="mb-8">
          <div className="flex justify-between text-sm font-semibold text-gray-500 mb-2">
            <span>{t('step')} {step} {t('of')} {totalSteps}</span>
            <span>{Math.round((step / totalSteps) * 100)}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-l from-gold to-gold-dark transition-all duration-300" style={{ width: `${(step / totalSteps) * 100}%` }} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card dark:bg-[#1a1a1a] dark:border-gray-800">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="section-title">{t('section1Title')}</h2>
              <Field label={t('fullName')} required value={form.full_name} onChange={(v) => update('full_name', v)} />
              <Field label={t('businessName')} value={form.business_name} onChange={(v) => update('business_name', v)} />
              <div>
                <label className="block text-sm font-semibold mb-1">{t('activityType')} *</label>
                <select className="input-field" value={form.activity_type} onChange={(e) => update('activity_type', e.target.value)}>
                  {ACTIVITY_TYPES.map((type) => (
                    <option key={type} value={type}>{t({
                      tour_guide: 'guide', tour_company: 'company', tourist_site: 'site',
                      transport_company: 'transport', hotel: 'hotel', other: 'other',
                    }[type])}</option>
                  ))}
                </select>
              </div>
              <Field label={t('phone')} required value={form.phone} onChange={(v) => update('phone', v)} />
              <Field label={t('whatsapp')} value={form.whatsapp} onChange={(v) => update('whatsapp', v)} />
              <Field label={t('email')} type="email" required value={form.email} onChange={(v) => update('email', v)} />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="section-title">{t('section2Title')}</h2>
              <Field label={t('serviceName')} value={form.service_name} onChange={(v) => update('service_name', v)} />
              <div>
                <label className="block text-sm font-semibold mb-1">{t('description')}</label>
                <textarea className="input-field" rows={4} value={form.description} onChange={(e) => update('description', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t('city')} value={form.city} onChange={(v) => update('city', v)} />
                <Field label={t('country')} value={form.country} onChange={(v) => update('country', v)} />
              </div>
              <Field label={t('address')} value={form.address} onChange={(v) => update('address', v)} />
              <Field label={t('mapsUrl')} value={form.google_maps_url} onChange={(v) => update('google_maps_url', v)} />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="section-title">{t('section3Title')}</h2>
              <Field label={t('tripDuration')} value={form.trip_duration} onChange={(v) => update('trip_duration', v)} />
              <div className="grid grid-cols-2 gap-4">
                <Field label={t('pricePerPerson')} type="number" value={form.price_per_person} onChange={(v) => update('price_per_person', v)} />
                <Field label={t('pricePerGroup')} type="number" value={form.price_per_group} onChange={(v) => update('price_per_group', v)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label={t('minPeople')} type="number" value={form.min_people} onChange={(v) => update('min_people', v)} />
                <Field label={t('maxPeople')} type="number" value={form.max_people} onChange={(v) => update('max_people', v)} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">{t('languages')}</label>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <button
                      type="button"
                      key={lang}
                      onClick={() => toggleLanguage(lang)}
                      className={`px-3 py-1.5 rounded-full text-sm border ${
                        form.languages.includes(lang)
                          ? 'bg-gold text-ink border-gold font-bold'
                          : 'border-gray-300 text-gray-500'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">{t('included')}</label>
                <textarea className="input-field" rows={2} value={form.included_services} onChange={(e) => update('included_services', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">{t('excluded')}</label>
                <textarea className="input-field" rows={2} value={form.excluded_services} onChange={(e) => update('excluded_services', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">{t('cancellation')}</label>
                <textarea className="input-field" rows={2} value={form.cancellation_policy} onChange={(e) => update('cancellation_policy', e.target.value)} />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="section-title">{t('section4Title')}</h2>
              <FileField label={t('profilePhoto')} accept="image/*" onChange={(e) => handleFile('profile_photo', e.target.files)} />
              <FileField label={t('companyLogo')} accept="image/*" onChange={(e) => handleFile('company_logo', e.target.files)} />
              <FileField label={t('galleryPhotos')} accept="image/*" multiple onChange={(e) => handleFile('gallery_photos', e.target.files, true)} />
              <FileField label={t('introVideo')} accept="video/*" onChange={(e) => handleFile('intro_video', e.target.files)} />
              <FileField label={t('passportId')} accept="image/*,application/pdf" onChange={(e) => handleFile('passport_id', e.target.files)} />
              <FileField label={t('tourismLicense')} accept="image/*,application/pdf" onChange={(e) => handleFile('tourism_license', e.target.files)} />
              <FileField label={t('commercialRegister')} accept="image/*,application/pdf" onChange={(e) => handleFile('commercial_register', e.target.files)} />
              <FileField label={t('taxCard')} accept="image/*,application/pdf" onChange={(e) => handleFile('tax_card', e.target.files)} />
            </div>
          )}

          <div className="flex justify-between mt-8">
            {step > 1 ? (
              <button type="button" onClick={back} className="btn-outline">{t('back')}</button>
            ) : <span />}
            {step < totalSteps ? (
              <button type="button" onClick={next} className="btn-gold">{t('next')}</button>
            ) : (
              <button type="submit" disabled={loading} className="btn-gold disabled:opacity-50">
                {loading ? '...' : t('submit')}
              </button>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', required = false }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1">{label} {required && '*'}</label>
      <input
        type={type}
        className="input-field"
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function FileField({ label, onChange, accept, multiple = false }) {
  return (
    <div>
      <label className="block text-sm font-semibold mb-1">{label}</label>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={onChange}
        className="block w-full text-sm text-gray-500 file:me-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gold file:text-ink file:font-bold hover:file:bg-gold-dark cursor-pointer"
      />
    </div>
  );
}
