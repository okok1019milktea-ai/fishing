import { Compass, Lock, MapPin } from 'lucide-react';
import { t } from '../core/i18n';
import { ISLANDS } from '../data/islands';
import { getIslandTheme } from '../engine/themes';
import { DerivedStats, PlayerProfile } from '../types/game';
import { ModalShell } from './ModalShell';

interface CompassModalProps {
  profile: PlayerProfile;
  stats: DerivedStats;
  lockedByCombat: boolean;
  onTravel: (islandId: string) => void;
  onClose: () => void;
}

export function CompassModal({ profile, stats, lockedByCombat, onTravel, onClose }: CompassModalProps) {
  const loc = profile.settings.locale;

  return (
    <ModalShell
      title={t(loc, 'compassTitle')}
      subtitle={`${t(loc, 'power')}: ${stats.rodPower.toFixed(1)} · ${t(loc, 'level')} ${profile.level}`}
      locale={loc}
      onClose={onClose}
      wide
    >
      {lockedByCombat && (
        <div className="mb-4 rounded-none border border-[#E05A47]/50 bg-[#E05A47]/15 px-3.5 py-2.5 text-sm text-[#FFD2CB]">
          {t(loc, 'compassLockedInFight')}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs text-[#E4CFA7]">
          {profile.unlockedIslandIds.length} / {ISLANDS.length} {loc === 'vi' ? 'đảo đã mở' : 'islands unlocked'}
        </span>
        {profile.currentIslandId !== 'ISL-001' && (
          <button
            disabled={lockedByCombat}
            onClick={() => onTravel('ISL-001')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none border border-[#DFB45E]/40 bg-[#3B2A1A]/85 text-xs font-bold text-[#F8E7C2] hover:bg-[#4F3822] disabled:opacity-40 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            {t(loc, 'returnHub')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ISLANDS.map((isl, idx) => {
          const isCurrent = profile.currentIslandId === isl.id;
          const canEnter = stats.rodPower >= isl.requiredRodPower;
          const missing = Math.max(0, Math.ceil((isl.requiredRodPower - stats.rodPower) * 10) / 10);
          const th = getIslandTheme(isl.id);

          return (
            <div
              key={isl.id}
              className={`rounded-none p-3.5 transition ${
                isCurrent
                  ? 'rpg-card-active'
                  : canEnter
                  ? 'rpg-card hover:brightness-110'
                  : 'rpg-card opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-none shrink-0" style={{ backgroundColor: th.accent }} />
                    <span className="font-mono text-xs text-[#DFC495] tabular-nums">#{String(idx + 1).padStart(2, '0')}</span>
                    <h3 className="font-display font-bold text-base text-[#FFF2D4] truncate">{isl.name}</h3>
                  </div>
                  <p className="text-xs text-[#E4CFA7] mt-1 line-clamp-2">{isl.terrainWeather}</p>
                </div>
                {isCurrent ? (
                  <MapPin className="w-4 h-4 text-[#FFE082] shrink-0 mt-1" />
                ) : !canEnter ? (
                  <Lock className="w-4 h-4 text-[#D6BA8A] shrink-0 mt-1" />
                ) : null}
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-xs tabular-nums">
                <div className="text-[#EED5A4]">
                  {t(loc, 'requiredPower')}: <strong className="text-[#FFF2D4]">{isl.requiredRodPower}</strong>
                </div>
                <div className="text-[#EED5A4]">
                  {t(loc, 'recommendedLv')}: <strong className="text-[#FFF2D4]">{isl.recommendedLevel}</strong>
                </div>
                <div className="text-[#EED5A4] col-span-2 truncate">
                  {t(loc, 'primaryBoss')}: <strong className="text-[#FFE07D]">{isl.primaryBoss}</strong>
                </div>
                <div className="text-[#D6BA8A]">
                  {t(loc, 'marketFactor')}: <span className="font-mono">{isl.marketFactor.toFixed(2)}×</span>
                </div>
                <div className="text-[#D6BA8A]">
                  {th.weather}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                {!canEnter ? (
                  <span className="text-xs text-[#FF9E8A] font-semibold tabular-nums">
                    {t(loc, 'missingPower')} {missing} {t(loc, 'power')}
                  </span>
                ) : (
                  <span className="text-xs text-[#82F5CE] font-semibold">
                    {isl.fishPool.length} {loc === 'vi' ? 'loài cá' : 'species'}
                  </span>
                )}

                <button
                  disabled={lockedByCombat || isCurrent || !canEnter}
                  onClick={() => onTravel(isl.id)}
                  className={`min-h-[38px] px-3.5 rounded-none text-xs font-bold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    isCurrent ? 'rpg-btn-jade' : 'rpg-btn-gold'
                  }`}
                >
                  {isCurrent ? t(loc, 'currentHere') : t(loc, 'travel')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
}
