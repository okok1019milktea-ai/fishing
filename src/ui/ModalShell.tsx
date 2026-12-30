import { X } from 'lucide-react';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { t } from '../core/i18n';
import { Locale } from '../types/game';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  locale: Locale;
  onClose: () => void;
  wide?: boolean;
  children: ReactNode;
}

export function ModalShell({ title, subtitle, locale, onClose, wide = false, children }: ModalShellProps) {
  const [closing, setClosing] = useState(false);

  const triggerClose = useCallback(() => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => onClose(), 180);
  }, [closing, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') triggerClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerClose]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#1A120A]/58 backdrop-blur-[2px] p-2 sm:p-4 ${
        closing ? 'hwf-backdrop-out' : 'hwf-backdrop-in'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) triggerClose();
      }}
    >
      <div
        className={`rpg-panel w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'} max-h-[90vh] flex flex-col rounded-none overflow-hidden ${
          closing ? 'hwf-modal-out' : 'hwf-modal-in'
        }`}
      >
        <div className="flex items-start justify-between gap-4 px-4 sm:px-5 py-3.5 border-b border-[#C99B49]/55 bg-gradient-to-b from-[#493420]/95 to-[#2D1F13]/95">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#FFF2D4] truncate drop-shadow-sm">{title}</h2>
            {subtitle && <p className="text-xs text-[#E4CFA7] mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={triggerClose}
            aria-label={t(locale, 'close')}
            className="hwf-btn shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-none border border-[#E5BC66]/55 bg-[#4B3520]/85 text-[#FFF0C8] hover:bg-[#66482B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto modal-scroll p-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
}
