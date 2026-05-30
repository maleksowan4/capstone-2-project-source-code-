'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRtl: boolean;
}

const translations = {
  en: {
    dashboard: 'Dashboard',
    login: 'Login',
    logout: 'Logout',
    volunet: 'VoluNet',
    home: 'Home',
    search_placeholder: 'Search opportunities',
    all_locations: 'All Locations',
    all_categories: 'All Categories',
    filter: 'Filter',
    top_recommended: 'Top Recommended for You',
    all_opportunities: 'All Opportunities',
    skills: 'Required Skills',
    safer_analysis: 'S.A.F.E. Match Analysis',
    impact_mission: 'The Impact Mission',
    verified_host: 'Verified Host',
    date_time: 'Date & Time',
    location: 'Location',
    target_capacity: 'Target Capacity',
    volunteers: 'Volunteers',
    login_to_apply: 'Login to Apply',
    application_sent: 'Application Sent',
    apply_now: 'Apply Now',
    event_closed: 'Event Closed',
    org_cannot_apply: 'Organizations cannot apply to events.',
  },
  ar: {
    dashboard: 'لوحة التحكم',
    login: 'تسجيل الدخول',
    logout: 'تسجيل الخروج',
    volunet: 'فولونت',
    home: 'الرئيسية',
    search_placeholder: 'البحث عن الفرص',
    all_locations: 'جميع المحافظات',
    all_categories: 'جميع الفئات',
    filter: 'تصفية',
    top_recommended: 'أعلى التوصيات لك',
    all_opportunities: 'جميع الفرص التطوعية',
    skills: 'المهارات المطلوبة',
    safer_analysis: 'تحليل المطابقة S.A.F.E.',
    impact_mission: 'مهمة الأثر التطوعي',
    verified_host: 'منظم موثق',
    date_time: 'التاريخ والوقت',
    location: 'الموقع',
    target_capacity: 'العدد المطلوب',
    volunteers: 'متطوعين',
    login_to_apply: 'سجل دخولك للتقديم',
    application_sent: 'تم إرسال الطلب',
    apply_now: 'قدم الآن',
    event_closed: 'الفعالية مغلقة',
    org_cannot_apply: 'لا يمكن للمؤسسات التقديم على الفعاليات.',
  }
};

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem('language') as Language;
    if (saved === 'en' || saved === 'ar') {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    const dict = translations[language] as any;
    return dict[key] || key;
  };

  const isRtl = language === 'ar';

  useEffect(() => {
    if (isRtl) {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = 'en';
    }
  }, [isRtl]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRtl }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
