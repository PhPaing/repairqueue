import { Info } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function InfoBanner() {
  const { t } = useApp();
  return (
    <div className="border-b border-primary-100 bg-primary-50 px-4 py-2.5">
      <div className="mx-auto flex max-w-2xl items-start gap-2">
        <Info size={16} className="mt-0.5 shrink-0 text-primary-600" />
        <p className="font-thai text-xs leading-relaxed text-primary-800">{t('bannerText')}</p>
      </div>
    </div>
  );
}
