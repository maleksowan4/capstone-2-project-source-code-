'use client';

import { useLanguage } from './language-provider';

export function Trans({ k, fallback }: { k: string, fallback?: string }) {
  const { t } = useLanguage();
  return <>{t(k) || fallback}</>;
}
