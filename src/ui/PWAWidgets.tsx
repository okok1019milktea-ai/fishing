import { Download, Wifi, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { t } from '../core/i18n';
import { Locale } from '../types/game';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PWAInstallButton({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isStandalone) {
      setInstalled(true);
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed || !promptEvent) return null;

  const handleInstall = async () => {
    await promptEvent.prompt();
    const res = await promptEvent.userChoice;
    if (res.outcome === 'accepted') setInstalled(true);
    setPromptEvent(null);
  };

  return (
    <button
      onClick={handleInstall}
      className={`inline-flex items-center gap-1.5 rounded-none border border-[#E8B14C]/50 bg-[#E8B14C]/15 text-[#F6D588] font-semibold hover:bg-[#E8B14C]/25 transition cursor-pointer ${
        compact ? 'px-2.5 py-1.5 text-xs min-h-[36px]' : 'px-4 py-2.5 text-sm min-h-[44px]'
      }`}
    >
      <Download className="w-4 h-4 shrink-0" />
      <span>{t(locale, 'installApp')}</span>
    </button>
  );
}

export function OfflineIndicator({ locale }: { locale: Locale }) {
  const [online, setOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));

  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);

  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-medium ${
        online ? 'text-[#7CEFD0]' : 'text-[#F6C86E]'
      }`}
      title={online ? 'Online' : 'Offline — Local Save Active'}
    >
      {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
      <span className="hidden sm:inline">{t(locale, online ? 'onlineBadge' : 'offlineBadge')}</span>
    </span>
  );
}
