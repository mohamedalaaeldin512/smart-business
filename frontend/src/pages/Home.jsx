import React from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ShieldCheck, Globe2, Sparkles } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import TopControls from '../components/TopControls.jsx';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-white dark:bg-ink text-ink dark:text-white transition-colors">
      <header className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-gray-100 dark:border-gray-800">
        <Logo />
        <div className="flex items-center gap-4">
          <Link to="/admin/login" className="hidden sm:block text-sm font-semibold text-gray-500 hover:text-gold transition-colors">
            {t('adminLogin')}
          </Link>
          <TopControls />
        </div>
      </header>

      <main className="px-6 md:px-12">
        <section className="max-w-3xl mx-auto text-center py-20 md:py-28">
          <span className="inline-block px-4 py-1 mb-6 rounded-full bg-gold/10 text-gold-dark dark:text-gold font-bold text-sm">
            SmaRt Business
          </span>
          <h1 className="text-3xl md:text-5xl font-black leading-tight mb-6">
            {t('heroTitle')}
          </h1>
          <p className="text-gray-500 dark:text-gray-300 text-lg mb-10 max-w-xl mx-auto">
            {t('heroDesc')}
          </p>
          <Link to="/register" className="btn-gold inline-block text-lg">
            {t('startRegister')}
          </Link>
        </section>

        <section className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 pb-24">
          {[
            { icon: ShieldCheck, title: 'موثوقية وأمان', desc: 'حماية كاملة لبياناتك ومستنداتك وفق أعلى معايير الأمان.' },
            { icon: Globe2, title: 'انتشار عالمي', desc: 'دعم كامل للغتين العربية والإنجليزية لتوسيع نطاق نشاطك.' },
            { icon: Sparkles, title: 'تجربة فاخرة', desc: 'واجهة عصرية أنيقة مصممة خصيصاً لقطاع السياحة الراقي.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card text-center dark:bg-[#1a1a1a] dark:border-gray-800">
              <Icon className="mx-auto text-gold mb-4" size={36} />
              <h3 className="font-bold text-lg mb-2">{title}</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="text-center py-6 text-sm text-gray-400 border-t border-gray-100 dark:border-gray-800">
        © {new Date().getFullYear()} SmaRt Business — جميع الحقوق محفوظة
      </footer>
    </div>
  );
}
