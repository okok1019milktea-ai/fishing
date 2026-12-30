import { useEffect, useState } from 'react';
import { getElementColor, getRarityColor } from '../core/i18n';
import { SKILLS } from '../data/skills';
import { BannerId, CutsceneSpeed, GachaHistoryEntry, Locale } from '../types/game';
import { BannerEmblem, SkillIcon } from './GameIcons';

export const CUTSCENE_MS: Record<CutsceneSpeed, number> = {
  flash: 900,
  balanced: 1500,
  epic: 2500,
};

const RARITY_RANK: Record<string, number> = {
  Common: 0,
  Rare: 1,
  Epic: 2,
  Legendary: 3,
  Mythical: 4,
  Secret: 5,
};

function findTopRarity(pulls: GachaHistoryEntry[]): string {
  let best = 'Common';
  for (const p of pulls) {
    if ((RARITY_RANK[p.rarity] ?? 0) > (RARITY_RANK[best] ?? 0)) best = p.rarity;
  }
  return best;
}

interface GachaCutsceneProps {
  banner: BannerId;
  pulls: GachaHistoryEntry[];
  speed: CutsceneSpeed;
  locale: Locale;
  onFinish: () => void;
}

export function GachaCutscene({ banner, pulls, speed, locale, onFinish }: GachaCutsceneProps) {
  const duration = CUTSCENE_MS[speed];
  const [phase, setPhase] = useState<'summon' | 'reveal'>('summon');
  const topRarity = findTopRarity(pulls);
  const beamColor =
    topRarity === 'Secret'
      ? '#FFE066'
      : topRarity === 'Mythical'
      ? '#FF6B4A'
      : topRarity === 'Legendary'
      ? '#F5C45E'
      : banner === 'taiji'
      ? '#F0C76B'
      : '#6BE6FF';

  useEffect(() => {
    const revealAt = Math.round(duration * 0.58);
    const t1 = window.setTimeout(() => setPhase('reveal'), revealAt);
    return () => clearTimeout(t1);
  }, [duration]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onFinish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onFinish]);

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden p-4 select-none"
      style={{
        background:
          banner === 'taiji'
            ? 'radial-gradient(circle at 50% 45%, rgba(92,62,24,0.92) 0%, rgba(22,15,9,0.97) 75%)'
            : 'radial-gradient(circle at 50% 45%, rgba(24,56,82,0.92) 0%, rgba(12,16,28,0.98) 75%)',
      }}
    >
      {/* Screen flash */}
      <div
        className="pointer-events-none fixed inset-0 hwf-screen-flash"
        style={{ background: `radial-gradient(circle, ${beamColor}AA 0%, transparent 65%)` }}
      />

      {/* Rising heavenly beam */}
      <div
        className="pointer-events-none fixed bottom-0 left-1/2 -translate-x-1/2 w-[240px] sm:w-[340px] h-full opacity-55 hwf-beam-up"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${beamColor}55 35%, ${beamColor}CC 88%, #FFFFFF 100%)`,
          filter: 'blur(14px)',
        }}
      />

      {/* Skip button */}
      <button
        type="button"
        onClick={onFinish}
        className="absolute top-4 right-4 z-20 rpg-tile px-4 py-2 text-xs font-bold text-[#FFF0C8] cursor-pointer hover:brightness-110"
      >
        {locale === 'vi' ? 'Bỏ qua (Skip)' : 'Skip'}
      </button>

      {phase === 'summon' ? (
        <div className="relative z-10 flex flex-col items-center gap-5">
          <div className="relative flex items-center justify-center w-52 h-52 sm:w-64 sm:h-64">
            <div
              className="absolute inset-0 rounded-full border-2 border-dashed hwf-spin-slow"
              style={{ borderColor: `${beamColor}AA` }}
            />
            <div
              className="absolute inset-4 rounded-full border-2 hwf-spin-reverse"
              style={{ borderColor: `${beamColor}77` }}
            />
            <div className="hwf-spin-slow">
              <BannerEmblem banner={banner} size={140} />
            </div>
          </div>
          <div className="text-center">
            <div
              className={`text-2xl sm:text-4xl font-bold tracking-wide drop-shadow-[0_4px_16px_rgba(0,0,0,0.8)] ${
                banner === 'taiji' ? 'font-banner-taiji text-[#FFE59A]' : 'font-banner-egoless text-[#A4F2FF]'
              }`}
            >
              {banner === 'taiji'
                ? locale === 'vi'
                  ? 'Thái Cực Khai Thiên'
                  : 'Taiji Awakening'
                : locale === 'vi'
                ? 'Vô Ngã Thức Tỉnh'
                : 'Egoless Ascension'}
            </div>
            <div
              className="mt-2 inline-block px-4 py-1 rounded-none text-xs sm:text-sm font-bold uppercase tracking-[0.2em] border"
              style={{
                color: beamColor,
                borderColor: `${beamColor}88`,
                backgroundColor: 'rgba(18,12,8,0.6)',
              }}
            >
              {topRarity}
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 w-full max-w-4xl flex flex-col items-center gap-5">
          <div
            className={`text-2xl sm:text-3xl font-bold tracking-wide ${
              banner === 'taiji' ? 'font-banner-taiji text-[#FFE59A]' : 'font-banner-egoless text-[#A4F2FF]'
            }`}
          >
            {locale === 'vi' ? 'Vật Phẩm Vừa Triệu Hồi' : 'Summoned Rewards'}
          </div>

          <div
            className={`grid gap-3 w-full ${
              pulls.length === 1
                ? 'grid-cols-1 max-w-[260px]'
                : 'grid-cols-2 sm:grid-cols-5'
            }`}
          >
            {pulls.map((p, idx) => {
              const sk = SKILLS.find((s) => s.name === p.itemName);
              const rCol = getRarityColor(p.rarity);
              return (
                <div
                  key={p.id}
                  className="rpg-card rounded-none p-3 flex flex-col items-center text-center gap-2 hwf-card-pop"
                  style={{
                    animationDelay: `${idx * (speed === 'flash' ? 30 : 65)}ms`,
                    borderColor: rCol,
                    boxShadow: `0 0 22px ${rCol}44, inset 0 1px 0 rgba(255,244,200,0.45)`,
                  }}
                >
                  {sk ? (
                    <SkillIcon skill={sk} size={52} />
                  ) : (
                    <div
                      className="w-[52px] h-[52px] rounded-none border-2 flex items-center justify-center font-display font-bold text-lg"
                      style={{
                        borderColor: rCol,
                        color: rCol,
                        background: `radial-gradient(circle, ${rCol}35, rgba(24,16,10,0.92))`,
                      }}
                    >
                      {p.rarity[0]}
                    </div>
                  )}
                  <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: rCol }}>
                    {p.rarity}
                    {p.wasPity && <span className="ml-1 text-[#7EF7CC]">· PITY</span>}
                  </div>
                  <div className="text-xs font-bold text-[#FFF2D4] leading-snug line-clamp-2">
                    {p.itemName}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onFinish}
            className="rpg-btn-gold px-8 py-3 rounded-none text-sm font-bold cursor-pointer shadow-xl"
          >
            {locale === 'vi' ? 'Nhận Tất Cả' : 'Collect All'}
          </button>
        </div>
      )}
    </div>
  );
}

interface SecretSkillCutsceneProps {
  skillName: string;
  school: string;
  rarity: string;
  speed: CutsceneSpeed;
  locale: Locale;
  onFinish: () => void;
}

export function SecretSkillCutscene({
  skillName,
  school,
  rarity,
  speed,
  locale,
  onFinish,
}: SecretSkillCutsceneProps) {
  const duration = CUTSCENE_MS[speed];
  const color = getElementColor(school);
  const rColor = getRarityColor(rarity);

  useEffect(() => {
    const t = window.setTimeout(onFinish, duration);
    return () => clearTimeout(t);
  }, [duration, onFinish]);

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center overflow-hidden pointer-events-auto select-none"
      onClick={onFinish}
      style={{
        background: `radial-gradient(circle at 50% 50%, ${color}40 0%, rgba(12,8,6,0.9) 68%)`,
      }}
    >
      {/* Dynamic speed lines */}
      <div
        className="pointer-events-none absolute inset-0 hwf-speed-lines opacity-35"
        style={{
          backgroundImage: `repeating-linear-gradient(-14deg, transparent 0px, transparent 22px, ${color}66 23px, transparent 26px)`,
        }}
      />

      {/* Screen flash */}
      <div
        className="pointer-events-none absolute inset-0 hwf-screen-flash"
        style={{ background: `linear-gradient(125deg, ${rColor}AA, ${color}77, transparent)` }}
      />

      {/* Diagonal anime cut-in slash band */}
      <div
        className="relative w-[130vw] py-10 sm:py-14 -rotate-6 flex items-center justify-center gap-5 sm:gap-8 shadow-[0_0_80px_rgba(0,0,0,0.85)] border-y-4 hwf-slash-sweep"
        style={{
          background: `linear-gradient(90deg, rgba(16,10,8,0.96) 0%, ${color}CC 45%, rgba(28,18,10,0.96) 100%)`,
          borderColor: rColor,
        }}
      >
        <div className="rotate-6 relative shrink-0">
          <div
            className="absolute -inset-4 rounded-full border-2 border-dashed hwf-spin-slow opacity-90"
            style={{ borderColor: rColor }}
          />
          <SkillIcon
            skill={{
              id: skillName,
              school,
              rarity,
              healFlat: 0,
              stunSeconds: 0,
              bossDamageImmunity: false,
            }}
            size={96}
          />
        </div>

        <div className="rotate-6 text-left max-w-[68vw] hwf-title-slam">
          <div
            className="text-xs sm:text-sm font-bold uppercase tracking-[0.28em] drop-shadow"
            style={{ color: '#FFF0B8' }}
          >
            {rarity} · {school} {locale === 'vi' ? '· TUYỆT KỸ' : '· SECRET ART'}
          </div>
          <h2 className="font-banner-taiji text-3xl sm:text-6xl font-bold text-[#FFF8E4] leading-tight drop-shadow-[0_6px_18px_rgba(0,0,0,0.92)]">
            {skillName}
          </h2>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onFinish();
        }}
        className="absolute top-4 right-4 rpg-tile px-3.5 py-1.5 text-[11px] font-bold text-[#FFF0C8] cursor-pointer"
      >
        {locale === 'vi' ? 'Bỏ qua' : 'Skip'}
      </button>
    </div>
  );
}
