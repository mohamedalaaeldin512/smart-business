import React from 'react';
import { Moon, Sun, Globe } from 'lucide-react';
import { useLang } from '../context/LangContext.jsx';

export default function TopControls() {
  const { lang, setLang, dark, toggleDark } = useLang();

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
        className="flex items-center gap-1 text-sm font-bold px-3 py-2 rounded-lg border border-gold text-gold hover:bg-gold hover:text-ink transition-colors"
      >
        <Globe size={16} />
        {lang === 'ar' ? 'EN' : 'AR'}
      </button>
      <button
        onClick={toggleDark}
        className="p-2 rounded-lg border border-gold text-gold hover:bg-gold hover:text-ink transition-colors"
        aria-label="toggle dark mode"
      >
        {dark ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </div>
  );
}
