import { Sparkles, Swords, Wrench, Zap } from 'lucide-react';
import { useState } from 'react';
import { getElementColor, getRarityColor, t } from '../core/i18n';
import { ORBS, RODS } from '../data/equipment';
import { SKILLS } from '../data/skills';
import { TRAITS } from '../data/traits';
import { CONSTANTS, GACHA_ODDS, getMaxOrbSockets, getUnlockedSkillSlots } from '../services/formulas';
import { BannerId, DerivedStats, GachaHistoryEntry, PlayerProfile } from '../types/game';
import { BannerEmblem, RodIcon, SkillIcon } from './GameIcons';
import { ModalShell } from './ModalShell';

type SageTab = 'skills' | 'gacha' | 'traits' | 'upgrade';

interface SageModalProps {
  profile: PlayerProfile;
  stats: DerivedStats;
  initialTab?: SageTab;
  lastPulls: GachaHistoryEntry[];
  onLearnSkill: (skillId: string) => void;
  onEquipSkill: (skillId: string, slot: number) => void;
  onRollGacha: (banner: BannerId, count: 1 | 10) => void;
  onBuyTicket: () => void;
  onRerollTrait: () => void;
  onBuyReroll: () => void;
  onUpgradeRod: (rodId: string) => void;
  onSocketOrb: (rodId: string, orbId: string) => void;
  onUnsocketOrb: (rodId: string, socketIdx: number) => void;
  onClose: () => void;
}

export function SageModal({
  profile,
  stats,
  initialTab = 'gacha',
  lastPulls,
  onLearnSkill,
  onEquipSkill,
  onRollGacha,
  onBuyTicket,
  onRerollTrait,
  onBuyReroll,
  onUpgradeRod,
  onSocketOrb,
  onUnsocketOrb,
  onClose,
}: SageModalProps) {
  const loc = profile.settings.locale;
  const [tab, setTab] = useState<SageTab>(initialTab);
  const [banner, setBanner] = useState<BannerId>('taiji');
  const [skillSearch, setSkillSearch] = useState('');
  const [skillRarity, setSkillRarity] = useState('All');

  const activeTrait = TRAITS.find((tr) => tr.id === profile.activeTraitId);
  const unlockedSlots = getUnlockedSkillSlots(profile.level);
  const equippedRod = RODS.find((r) => r.id === profile.equippedRodId) ?? RODS[0];
  const rodState = profile.ownedRods[equippedRod.id] ?? { rodId: equippedRod.id, upgradeLevel: 0, socketedOrbIds: [] };
  const maxSockets = getMaxOrbSockets(rodState.upgradeLevel);
  const nextUpgradeCost = Math.round(equippedRod.upgradeCostCash * (1 + rodState.upgradeLevel * 0.45));
  const spareOrbs = Object.entries(profile.orbs).filter(([, qty]) => qty > 0);

  const filteredSkills = SKILLS.filter((sk) => {
    if (skillRarity !== 'All' && sk.rarity !== skillRarity) return false;
    if (skillSearch && !`${sk.name} ${sk.school}`.toLowerCase().includes(skillSearch.toLowerCase())) return false;
    return true;
  });

  const tabs: Array<{ id: SageTab; label: string; icon: typeof Sparkles }> = [
    { id: 'gacha', label: t(loc, 'tabGacha'), icon: Sparkles },
    { id: 'traits', label: t(loc, 'tabTraits'), icon: Zap },
    { id: 'skills', label: t(loc, 'tabSkills'), icon: Swords },
    { id: 'upgrade', label: t(loc, 'tabUpgrade'), icon: Wrench },
  ];

  const pity = profile.pity[banner];
  const odds = GACHA_ODDS[banner];

  return (
    <ModalShell
      title={t(loc, 'sageTitle')}
      subtitle={`${t(loc, 'cash')}: ${profile.cash.toLocaleString()} · ${t(loc, 'crystal')}: ${profile.crystals} · ${t(loc, 'ticket')}: ${profile.tickets} · ${t(loc, 'reroll')}: ${profile.traitRerolls}`}
      locale={loc}
      onClose={onClose}
      wide
    >
      <div className="flex flex-wrap gap-2 mb-4 pb-3 border-b border-[#DFB45E]/30">
        {tabs.map((tb) => {
          const Icon = tb.icon;
          const active = tab === tb.id;
          return (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-none text-xs sm:text-sm font-bold transition min-h-[40px] cursor-pointer ${
                active
                  ? 'rpg-btn-gold'
                  : 'bg-[#382718]/75 text-[#E8D2A7] border border-[#DFB45E]/30 hover:bg-[#4E3722]'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tb.label}
            </button>
          );
        })}
      </div>

      {/* GACHA TAB */}
      {tab === 'gacha' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['taiji', 'egoless'] as BannerId[]).map((bId) => {
              const selected = banner === bId;
              const isTaiji = bId === 'taiji';
              return (
                <button
                  key={bId}
                  onClick={() => setBanner(bId)}
                  className={`relative text-left rounded-none p-3.5 flex items-center gap-3.5 overflow-hidden transition cursor-pointer ${
                    selected ? 'rpg-card-active scale-[1.01]' : 'rpg-card hover:brightness-110'
                  }`}
                  style={{
                    background: isTaiji
                      ? selected
                        ? 'linear-gradient(135deg, rgba(102,68,26,0.92), rgba(54,36,18,0.94))'
                        : 'linear-gradient(135deg, rgba(66,46,24,0.84), rgba(38,26,16,0.9))'
                      : selected
                      ? 'linear-gradient(135deg, rgba(32,62,88,0.92), rgba(24,32,48,0.95))'
                      : 'linear-gradient(135deg, rgba(28,44,62,0.86), rgba(20,26,38,0.9))',
                  }}
                >
                  <div className="shrink-0">
                    <BannerEmblem banner={bId} size={68} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-85" style={{ color: isTaiji ? '#FFD470' : '#7EE8FF' }}>
                      {isTaiji ? (loc === 'vi' ? 'Âm Dương Kiếm Hiệp' : 'Yin-Yang Wuxia') : loc === 'vi' ? 'Thiên Đạo Hư Không' : 'Celestial Void'}
                    </div>
                    <div
                      className={`text-xl sm:text-2xl font-bold leading-tight mt-0.5 ${
                        isTaiji ? 'font-banner-taiji text-[#FFF0BE]' : 'font-banner-egoless text-[#C5F6FF]'
                      }`}
                    >
                      {t(loc, isTaiji ? 'bannerTaiji' : 'bannerEgoless')}
                    </div>
                    <div className="text-xs text-[#E4CFA7] mt-1 tabular-nums">
                      {loc === 'vi' ? 'Tổng lượt quay' : 'Total pulls'}: <strong>{profile.pity[bId].pullsTotal}</strong>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rpg-card rounded-none p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#FFF2D4]">{t(loc, 'oddsTitle')}</h3>
              <span className="text-xs text-[#E4CFA7] tabular-nums">
                {t(loc, 'ticket')}: <strong className="text-[#FFE07D] text-sm">{profile.tickets}</strong>
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center tabular-nums">
              {(Object.entries(odds) as Array<[string, number]>).map(([rar, pct]) => (
                <div key={rar} className="rounded-none border border-[#DFB45E]/30 bg-[#261A10]/85 py-2 px-1">
                  <div className="text-[11px] font-bold" style={{ color: getRarityColor(rar) }}>{rar}</div>
                  <div className="font-mono text-xs text-[#FFF2D4] mt-0.5">{pct}%</div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[#DFB45E]/25">
              <div className="text-xs font-bold text-[#EED5A4] mb-2">{t(loc, 'pityTitle')}</div>
              <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                <div className="rounded-none bg-[#261A10]/85 border border-[#DFB45E]/25 p-2">
                  <div className="text-[#F5C45E] font-semibold">Legendary</div>
                  <div className="font-mono text-[#FFF2D4] mt-0.5">{pity.sinceLegendary} / {CONSTANTS.PITY_LEGENDARY}</div>
                </div>
                <div className="rounded-none bg-[#261A10]/85 border border-[#DFB45E]/25 p-2">
                  <div className="text-[#FF8566] font-semibold">Mythical</div>
                  <div className="font-mono text-[#FFF2D4] mt-0.5">{pity.sinceMythical} / {CONSTANTS.PITY_MYTHICAL}</div>
                </div>
                <div className="rounded-none bg-[#261A10]/85 border border-[#DFB45E]/25 p-2">
                  <div className="text-[#FFE88C] font-semibold">Secret</div>
                  <div className="font-mono text-[#FFF2D4] mt-0.5">{pity.sinceSecret} / {CONSTANTS.PITY_SECRET}</div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                disabled={profile.tickets < 1}
                onClick={() => onRollGacha(banner, 1)}
                className="rpg-btn-gold min-h-[44px] px-5 rounded-none text-sm font-bold disabled:opacity-40 cursor-pointer"
              >
                {t(loc, 'roll1')}
              </button>
              <button
                disabled={profile.tickets < 10}
                onClick={() => onRollGacha(banner, 10)}
                className="min-h-[44px] px-5 rounded-none border-2 border-[#FFBA94] bg-gradient-to-b from-[#E86D4B] to-[#B03C24] text-[#FFF8E8] text-sm font-bold shadow-lg hover:brightness-110 disabled:opacity-40 cursor-pointer"
              >
                {t(loc, 'roll10')}
              </button>
              <button
                disabled={profile.crystals < CONSTANTS.TICKET_CRYSTAL_COST}
                onClick={onBuyTicket}
                className="min-h-[44px] px-4 rounded-none border border-[#DFB45E]/45 bg-[#3A2918]/85 text-sm font-semibold text-[#F8E7C2] hover:bg-[#4F3722] disabled:opacity-40 cursor-pointer"
              >
                {t(loc, 'buyTicket')}
              </button>
            </div>
          </div>

          {lastPulls.length > 0 && (
            <div className="rounded-none border border-[#F0C66B]/60 bg-[#4A341A]/75 p-3.5">
              <div className="text-xs font-bold text-[#FFE393] mb-2">{loc === 'vi' ? 'Kết quả vừa quay' : 'Latest Pulls'}</div>
              <div className="flex flex-wrap gap-2">
                {lastPulls.map((p) => {
                  const sk = SKILLS.find((s) => s.name === p.itemName);
                  return (
                    <div key={p.id} className="rounded-none border border-[#DFB45E]/35 bg-[#2A1D12]/90 px-2.5 py-1.5 text-xs flex items-center gap-2">
                      {sk && <SkillIcon skill={sk} size={26} />}
                      <div>
                        <span className="font-bold" style={{ color: getRarityColor(p.rarity) }}>[{p.rarity}]</span>{' '}
                        <span className="text-[#FFF2D4] font-semibold">{p.itemName}</span>
                        {p.wasPity && <span className="ml-1 text-[#7EF7CC] font-mono">PITY</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {profile.gachaHistory.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-[#E4CFA7] mb-2">{t(loc, 'historyTitle')}</h4>
              <div className="space-y-1 max-h-40 overflow-y-auto modal-scroll">
                {profile.gachaHistory.slice(0, 15).map((h) => (
                  <div key={h.id} className="flex items-center justify-between text-xs py-1.5 px-3 rounded-none bg-[#2A1D12]/75 border border-[#DFB45E]/15">
                    <span>
                      <strong style={{ color: getRarityColor(h.rarity) }}>{h.rarity}</strong> · <span className="text-[#FFF0D2]">{h.itemName}</span>
                    </span>
                    <span className="font-mono text-[#D6BA8A]">{h.banner}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TRAITS TAB */}
      {tab === 'traits' && (
        <div className="space-y-4">
          <div className="rpg-card-active rounded-none p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-[#DFC495]">{t(loc, 'currentTrait')}</div>
              {activeTrait ? (
                <div className="mt-1">
                  <span className="font-display text-lg font-bold text-[#FFE28A]">[{activeTrait.tier}] {activeTrait.name}</span>
                  <div className="text-xs text-[#F4E3BF] mt-1 font-mono">
                    {Object.entries(activeTrait.effects).map(([k, v]) => `${k}: ${String(v)}`).join(' · ')}
                  </div>
                </div>
              ) : (
                <div className="font-display text-lg text-[#D6BA8A] mt-1">{t(loc, 'noTrait')}</div>
              )}
              <div className="text-xs text-[#D6BA8A] mt-1 tabular-nums">
                {loc === 'vi' ? 'Tổng lượt roll (Gacha + Trait)' : 'Total rolls'}: {profile.gachaRollCount + profile.traitRollCount}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                disabled={profile.traitRerolls < 1}
                onClick={onRerollTrait}
                className="rpg-btn-gold min-h-[44px] px-4 rounded-none text-sm font-bold disabled:opacity-40 cursor-pointer"
              >
                {t(loc, 'rerollTrait')}
              </button>
              <button
                disabled={profile.crystals < CONSTANTS.REROLL_CRYSTAL_COST}
                onClick={onBuyReroll}
                className="min-h-[44px] px-4 rounded-none border border-[#DFB45E]/40 bg-[#3A2918]/85 text-sm font-semibold text-[#F8E7C2] hover:bg-[#4E3722] disabled:opacity-40 cursor-pointer"
              >
                {t(loc, 'buyReroll')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {TRAITS.map((tr) => (
              <div
                key={tr.id}
                className={`rounded-none p-2.5 text-xs ${
                  profile.activeTraitId === tr.id ? 'rpg-card-active' : 'rpg-card'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#FFF0D2]">[{tr.tier}] {tr.name}</span>
                  <span className="font-mono text-[#82F5CE] tabular-nums">{tr.rerollChancePercent}%</span>
                </div>
                <div className="text-[11px] text-[#DEC699] mt-1 font-mono truncate">
                  {Object.entries(tr.effects).map(([k, v]) => `${k}=${String(v)}`).join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SKILLS TAB */}
      {tab === 'skills' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
              placeholder={loc === 'vi' ? 'Tìm chiêu thức / hệ...' : 'Search skill / school...'}
              className="flex-1 min-w-[180px] rounded-none border border-[#DFB45E]/40 bg-[#261A10] px-3 py-2 text-sm text-[#FFF2D4] placeholder:text-[#A88C62]"
            />
            <select
              value={skillRarity}
              onChange={(e) => setSkillRarity(e.target.value)}
              className="rounded-none border border-[#DFB45E]/40 bg-[#261A10] px-3 py-2 text-sm text-[#FFF2D4]"
            >
              {['All', 'Common', 'Rare', 'Epic', 'Legendary', 'Mythical', 'Secret'].map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="text-xs text-[#E4CFA7] tabular-nums">
            {loc === 'vi' ? 'Ô kỹ năng đã mở' : 'Unlocked slots'}: {unlockedSlots} / 6 (Lv 1, 20, 50, 80, 110, 140) · {profile.learnedSkillIds.length} / {SKILLS.length} {t(loc, 'learned')}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[50vh] overflow-y-auto modal-scroll pr-1">
            {filteredSkills.slice(0, 60).map((sk) => {
              const isLearned = profile.learnedSkillIds.includes(sk.id);
              const eqSlot = profile.equippedSkillIds.indexOf(sk.id);
              return (
                <div key={sk.id} className="rpg-card rounded-none p-3 flex flex-col justify-between gap-2.5">
                  <div className="flex items-start gap-3">
                    <div className="shrink-0">
                      <SkillIcon skill={sk} size={46} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#FFF2D4] truncate">{sk.name}</span>
                        <span className="text-[11px] font-bold shrink-0" style={{ color: getRarityColor(sk.rarity) }}>{sk.rarity}</span>
                      </div>
                      <div className="text-[11px] text-[#DEC699] mt-0.5 tabular-nums">
                        <span style={{ color: getElementColor(sk.school) }}>{sk.school}</span> · x{sk.damageMultiplier} · CD {sk.cooldownSeconds}s · Lv {sk.requiredLevel}
                        {sk.stunSeconds > 0 ? ` · Stun ${sk.stunSeconds}s` : ''}
                        {sk.bossDamageImmunity ? ' · Immune' : ''}
                        {sk.healFlat > 0 ? ` · +${sk.healFlat} HP` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!isLearned ? (
                      <button
                        disabled={profile.level < sk.requiredLevel || profile.cash < sk.learningCostCash}
                        onClick={() => onLearnSkill(sk.id)}
                        className="rpg-btn-gold px-3 py-1.5 rounded-none text-xs font-bold disabled:opacity-40 cursor-pointer"
                      >
                        {t(loc, 'learnSkill')} ({sk.learningCostCash.toLocaleString()})
                      </button>
                    ) : (
                      <>
                        {Array.from({ length: unlockedSlots }).map((_, si) => (
                          <button
                            key={si}
                            onClick={() => onEquipSkill(sk.id, si)}
                            className={`px-2.5 py-1 rounded-none text-[11px] font-mono font-bold cursor-pointer ${
                              eqSlot === si
                                ? 'rpg-btn-jade'
                                : 'bg-[#3B2A1A] border border-[#DFB45E]/30 text-[#F2DFBA] hover:bg-[#523A24]'
                            }`}
                          >
                            #{si + 1}
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {filteredSkills.length > 60 && (
            <p className="text-xs text-[#E4CFA7]">
              {loc === 'vi' ? `Đang hiển thị 60 / ${filteredSkills.length} chiêu. Hãy lọc theo tên hoặc độ hiếm.` : `Showing 60 / ${filteredSkills.length} skills. Use search or rarity filter.`}
            </p>
          )}
        </div>
      )}

      {/* UPGRADE & ORB SOCKETS TAB */}
      {tab === 'upgrade' && (
        <div className="space-y-4">
          <div className="rpg-card-active rounded-none p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-none border border-[#DFB45E]/50 bg-[#261A10]/90 flex items-center justify-center shrink-0">
                  <RodIcon rod={equippedRod} size={56} />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#FFF2D4]">
                    {equippedRod.name} <span className="font-mono text-[#FFE07D]">+{rodState.upgradeLevel}</span>
                  </h3>
                  <p className="text-xs text-[#E4CFA7] mt-1 tabular-nums">
                    {t(loc, 'power')}: <strong className="text-[#FFF2D4]">{stats.rodPower.toFixed(1)}</strong> · Max Tension: {stats.maxTension.toFixed(1)} · Reel: {stats.reelRate.toFixed(2)} · Luck: +{stats.luckPoints.toFixed(1)}
                  </p>
                </div>
              </div>
              <button
                disabled={rodState.upgradeLevel >= equippedRod.upgradeLevels || profile.cash < nextUpgradeCost}
                onClick={() => onUpgradeRod(equippedRod.id)}
                className="rpg-btn-gold min-h-[44px] px-4 rounded-none text-sm font-bold disabled:opacity-40 cursor-pointer tabular-nums"
              >
                {rodState.upgradeLevel >= equippedRod.upgradeLevels
                  ? 'MAX (+10)'
                  : `${t(loc, 'upgradeRod')} (${nextUpgradeCost.toLocaleString()} Cash)`}
              </button>
            </div>

            <div className="pt-3 border-t border-[#DFB45E]/25">
              <div className="text-xs font-bold text-[#F2DFBA] mb-2">
                {t(loc, 'orbSockets')}: {rodState.socketedOrbIds.length} / {maxSockets}
                <span className="text-[#D6BA8A] font-normal ml-2">(+Lv7 = 4, +Lv10 = 5)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {Array.from({ length: maxSockets }).map((_, idx) => {
                  const oid = rodState.socketedOrbIds[idx];
                  const orb = oid ? ORBS.find((o) => o.id === oid) : null;
                  return (
                    <div key={idx} className="rounded-none border border-[#DFB45E]/30 bg-[#261A10]/85 p-3 flex flex-col gap-2">
                      <div className="text-[11px] font-mono text-[#D6BA8A]">Socket #{idx + 1}</div>
                      {orb ? (
                        <>
                          <div className="text-xs font-bold" style={{ color: getElementColor(orb.element) }}>{orb.name}</div>
                          <div className="text-[11px] text-[#E4CFA7] tabular-nums">+{orb.powerBonus} Pwr · +{orb.luckBonus} Luck</div>
                          <button
                            onClick={() => onUnsocketOrb(equippedRod.id, idx)}
                            className="mt-auto px-2.5 py-1.5 rounded-none bg-[#4A3520] text-[#FFF0C8] text-xs font-semibold hover:bg-[#5E442A] cursor-pointer"
                          >
                            {t(loc, 'unsocketFree')}
                          </button>
                        </>
                      ) : (
                        <div className="text-xs text-[#A88C62]">{loc === 'vi' ? 'Trống' : 'Empty'}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-[#E4CFA7] mb-2">{loc === 'vi' ? 'Ngọc trong túi (bấm để khảm)' : 'Spare Orbs (tap to socket)'}</h4>
            {spareOrbs.length === 0 ? (
              <p className="text-xs text-[#B5986D]">{t(loc, 'emptyList')}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {spareOrbs.map(([oid, qty]) => {
                  const orb = ORBS.find((o) => o.id === oid);
                  if (!orb) return null;
                  return (
                    <div key={oid} className="rpg-card flex items-center justify-between gap-2 rounded-none p-2.5 text-xs">
                      <div>
                        <div className="font-bold" style={{ color: getElementColor(orb.element) }}>{orb.name} ×{qty}</div>
                        <div className="text-[#DEC699] tabular-nums">+{orb.powerBonus} Pwr · +{orb.luckBonus} Luck</div>
                      </div>
                      <button
                        disabled={rodState.socketedOrbIds.length >= maxSockets || profile.cash < orb.socketCostCash}
                        onClick={() => onSocketOrb(equippedRod.id, oid)}
                        className="rpg-btn-gold px-3 py-1.5 rounded-none font-bold disabled:opacity-40 cursor-pointer"
                      >
                        {t(loc, 'socketOrb')} ({orb.socketCostCash})
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </ModalShell>
  );
}
