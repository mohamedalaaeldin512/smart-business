import React, { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const LangContext = createContext();

export function LangProvider({ children }) {
  const { i18n } = useTranslation();
  const [lang, setLangState] = useState(localStorage.getItem('lang') || 'ar');
  const [dark, setDark] = useState(localStorage.getItem('dark') === 'true');

  const setLang = (l) => {
    setLangState(l);
    localStorage.setItem('lang', l);
    i18n.changeLanguage(l);
  };

  const toggleDark = () => {
    setDark((d) => {
      localStorage.setItem('dark', !d);
      return !d;
    });
  };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <LangContext.Provider value={{ lang, setLang, dark, toggleDark, isRtl: lang === 'ar' }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);
