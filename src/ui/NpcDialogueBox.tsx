import { useEffect, useMemo, useRef, useState } from 'react';
import { getIslandMerchant, IslandRodMerchant } from '../data/islandRodMerchants';
import { drawNpcPortrait } from '../engine/characterRig';
import { audioService } from '../services/audioService';

export type NpcKind = 'sage' | 'mira' | 'netter' | 'rodsmith';

interface NpcDialogueBoxProps {
  npcId: NpcKind;
  islandId: string;
  islandName: string;
  accent: string;
  playerLevel: number;
  locale: 'vi' | 'en';
  onAccept: () => void;
  onCancel: () => void;
}

function getNpcMeta(
  npcId: NpcKind,
  merchant?: IslandRodMerchant
): { name: string; roleVi: string; roleEn: string; acceptVi: string; acceptEn: string } {
  if (npcId === 'sage') {
    return {
      name: 'Sage EU',
      roleVi: 'Tiên Sư Tu Luyện',
      roleEn: 'Cultivation Sage',
      acceptVi: 'Chấp nhận · Tu luyện',
      acceptEn: 'Accept · Train',
    };
  }
  if (npcId === 'mira') {
    return {
      name: 'Mira',
      roleVi: 'Thương Nhân Bến Cảng',
      roleEn: 'Pier Merchant',
      acceptVi: 'Chấp nhận · Mở Shop',
      acceptEn: 'Accept · Open Shop',
    };
  }
  if (npcId === 'rodsmith') {
    return {
      name: merchant?.name ?? 'Thợ Cần Đảo',
      roleVi: merchant?.titleVi ?? 'Nghệ Nhân Rèn Cần',
      roleEn: merchant?.titleEn ?? 'Master Rodsmith',
      acceptVi: 'Chấp nhận · Xem 3 Cần',
      acceptEn: 'Accept · View 3 Rods',
    };
  }
  return {
    name: 'Old Netter',
    roleVi: 'Lão Ngư Trưởng',
    roleEn: 'Veteran Netter',
    acceptVi: 'Chấp nhận · Nhiệm vụ',
    acceptEn: 'Accept · Quests',
  };
}

function getNpcLine(
  npcId: NpcKind,
  islandName: string,
  playerLevel: number,
  locale: 'vi' | 'en',
  merchant?: IslandRodMerchant
): string {
  if (npcId === 'rodsmith' && merchant) {
    return locale === 'vi' ? merchant.greetingVi : merchant.greetingEn;
  }
  if (locale === 'vi') {
    if (npcId === 'sage') {
      return `Gió biển ở ${islandName} đang nổi lên... Đạo hữu cấp ${playerLevel}, muốn lão phu chỉ điểm chiêu thức, quay cầu hay cường hóa linh cần không?`;
    }
    if (npcId === 'mira') {
      return `Chào mừng tới bến ${islandName}! Cá tươi vừa câu mang lại đây nào, ta thu mua giá cao và có sẵn mồi câu hạng nặng cho ngươi!`;
    }
    return `Hừm... Sóng ở ${islandName} hôm nay khá dữ. Ta có vài nhiệm vụ săn cá lớn và thủy quái thưởng hậu hĩnh lắm, ngươi có dám nhận không?`;
  }
  if (npcId === 'sage') {
    return `The sea breeze at ${islandName} stirs... At level ${playerLevel}, would you like to study martial skills, roll gacha, or forge your rod?`;
  }
  if (npcId === 'mira') {
    return `Welcome to ${islandName} pier! Bring me your fresh catches for top cash—I also stock heavyweight bait and crafting gear!`;
  }
  return `Hmph... Rough tides at ${islandName} today. I have a few bounties for giant fish and sea bosses. Ready to take a look?`;
}

export function NpcDialogueBox({
  npcId,
  islandId,
  islandName,
  accent,
  playerLevel,
  locale,
  onAccept,
  onCancel,
}: NpcDialogueBoxProps) {
  const merchant = useMemo(() => (npcId === 'rodsmith' ? getIslandMerchant(islandId) : undefined), [npcId, islandId]);
  const meta = getNpcMeta(npcId, merchant);
  const fullText = useMemo(
    () => getNpcLine(npcId, islandName, playerLevel, locale, merchant),
    [npcId, islandName, playerLevel, locale, merchant]
  );

  const [visibleCount, setVisibleCount] = useState(0);
  const [closing, setClosing] = useState(false);
  const portraitRef = useRef<HTMLCanvasElement | null>(null);
  const voiceStampRef = useRef(0);
  const doneRef = useRef(false);

  const isTyping = visibleCount < fullText.length;
  doneRef.current = !isTyping;

  useEffect(() => {
    setVisibleCount(0);
    setClosing(false);
  }, [npcId, fullText]);

  // Typewriter reveal with Undertale-style synthesized voice blips
  useEffect(() => {
    if (closing || visibleCount >= fullText.length) return;
    const ch = fullText[visibleCount];
    const delay = ch === '.' || ch === '!' || ch === '?' ? 140 : ch === ',' || ch === '—' ? 90 : 32;
    const timer = window.setTimeout(() => {
      const next = visibleCount + 1;
      setVisibleCount(next);
      if (/[a-zA-Z0-9À-ỹ]/.test(ch)) {
        const now = performance.now();
        const gap = npcId === 'mira' ? 58 : npcId === 'sage' ? 76 : npcId === 'rodsmith' ? 66 : 72;
        if (now - voiceStampRef.current >= gap) {
          voiceStampRef.current = now;
          audioService.playNpcVoice(npcId);
        }
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [closing, visibleCount, fullText, npcId]);

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const draw = (now: number) => {
      const c = portraitRef.current;
      if (c) {
        const ctx = c.getContext('2d');
        if (ctx) {
          drawNpcPortrait(ctx, c.width, c.height, (now - t0) / 1000, npcId, accent, !doneRef.current, merchant);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [npcId, accent, merchant]);

  const handleClose = (action: 'accept' | 'cancel') => {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      if (action === 'accept') onAccept();
      else onCancel();
    }, 150);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose('cancel');
      } else if (e.key === 'Enter' && doneRef.current) {
        e.preventDefault();
        handleClose('accept');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing]);

  return (
    <div className="fixed bottom-4 sm:bottom-5 inset-x-0 z-50 flex justify-center px-3 pointer-events-none">
      <div
        className={`w-[min(95vw,710px)] pointer-events-auto ${
          closing ? 'hwf-modal-out' : 'hwf-modal-in'
        }`}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={meta.name}
          className="rpg-panel rounded-none p-3.5 sm:p-4"
        >
          <div
            className="flex gap-3.5 sm:gap-4 items-stretch cursor-pointer select-none"
            onClick={() => {
              if (isTyping) setVisibleCount(fullText.length);
            }}
            title={locale === 'vi' ? 'Chạm để hiện hết lời thoại' : 'Tap to show full text'}
          >
            {/* Framed Live Animated NPC Portrait */}
            <div className="shrink-0 w-[88px] h-[98px] sm:w-[106px] sm:h-[114px] rounded-none overflow-hidden border-2 border-[#E9BE67] bg-[#2B1F14] shadow-[0_0_16px_rgba(233,190,103,0.28)]">
              <canvas ref={portraitRef} width={112} height={120} className="w-full h-full block" />
            </div>

            {/* Speaker Nameplate + Typewriter Dialogue */}
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-display text-lg sm:text-xl font-bold text-[#FFF2CE] leading-none">
                    {meta.name}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4CA6E]">
                    {locale === 'vi' ? meta.roleVi : meta.roleEn}
                  </span>
                </div>
                <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#FBF0DA] min-h-[48px]">
                  {fullText.slice(0, visibleCount)}
                  {isTyping && (
                    <span className="inline-block w-2 h-4 ml-0.5 align-middle bg-[#F4CA6E] animate-pulse rounded-none-[1px]" />
                  )}
                </p>
              </div>

              {isTyping && (
                <div className="text-[10px] text-[#DEC699] text-right">
                  {locale === 'vi' ? 'Chạm để bỏ qua…' : 'Tap to skip…'}
                </div>
              )}
            </div>
          </div>

          {/* Accept / Cancel Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 mt-3.5 pt-3 border-t border-[#DFB45E]/30">
            <button
              type="button"
              onClick={() => handleClose('cancel')}
              className="hwf-btn min-h-[44px] px-5 rounded-none border border-[#DFB45E]/40 bg-[#3B2A1A]/80 text-sm font-semibold text-[#F2DFBA] hover:bg-[#4F3822] cursor-pointer"
            >
              {locale === 'vi' ? 'Hủy (Cancel)' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => handleClose('accept')}
              className="hwf-btn rpg-btn-gold min-h-[44px] px-5 rounded-none text-sm font-bold cursor-pointer"
            >
              {locale === 'vi' ? meta.acceptVi : meta.acceptEn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
