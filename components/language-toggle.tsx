'use client';

import { useLanguage } from './language-provider';
import { Globe } from 'lucide-react';

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <button
      onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center gap-2 text-xs font-bold"
      title={language === 'en' ? 'Switch to Arabic' : 'التحويل إلى الإنجليزية'}
    >
      <Globe className="w-4 h-4" />
      <span>{language === 'en' ? 'AR' : 'EN'}</span>
    </button>
  );
}
