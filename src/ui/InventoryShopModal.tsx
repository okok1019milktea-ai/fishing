import { MapPin, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { getElementColor, getRarityColor, t } from '../core/i18n';
import { BAITS, ORBS, RODS } from '../data/equipment';
import { getIslandMerchant } from '../data/islandRodMerchants';
import { formatBigWeight } from '../services/formulas';
import { CaughtFishRecord, PlayerProfile } from '../types/game';
import { RodIcon } from './GameIcons';
import { ModalShell } from './ModalShell';

type InvTab = 'fish' | 'rods' | 'baits' | 'orbs' | 'mats' | 'shop';

interface InventoryShopModalProps {
  profile: PlayerProfile;
  onSellFish: (uid: string) => void;
  onSellAllFish: () => void;
  onConvertFish: (fish: CaughtFishRecord) => void;
  onEquipRod: (rodId: string) => void;
  onEquipBait: (baitId: string | null) => void;
  onBuyBait: (baitId: string) => void;
  onCraftBait: (baitId: string) => void;
  onOpenIslandShop?: () => void;
  onClose: () => void;
}

export function InventoryShopModal({
  profile,
  onSellFish,
  onSellAllFish,
  onConvertFish,
  onEquipRod,
  onEquipBait,
  onBuyBait,
  onCraftBait,
  onOpenIslandShop,
  onClose,
}: InventoryShopModalProps) {
  const loc = profile.settings.locale;
  const [tab, setTab] = useState<InvTab>('fish');
  const merchant = getIslandMerchant(profile.currentIslandId);

  const tabs: Array<{ id: InvTab; label: string }> = [
    { id: 'fish', label: `${t(loc, 'tabFish')} (${profile.caughtFish.length})` },
    { id: 'rods', label: `${t(loc, 'tabRods')} (${Object.keys(profile.ownedRods).length})` },
    { id: 'baits', label: t(loc, 'tabBaits') },
    { id: 'orbs', label: t(loc, 'tabOrbs') },
    { id: 'mats', label: t(loc, 'tabMats') },
    { id: 'shop', label: loc === 'vi' ? 'Cần Theo Đảo' : 'Island Rods' },
  ];

  return (
    <ModalShell
      title={t(loc, 'invTitle')}
      subtitle={`${t(loc, 'cash')}: ${profile.cash.toLocaleString()} · ${t(loc, 'crystal')}: ${profile.crystals}`}
      locale={loc}
      onClose={onClose}
      wide
    >
      <div className="flex flex-wrap gap-1.5 mb-4 pb-3 border-b border-[#DFB45E]/30">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`px-3 py-2 rounded-none text-xs font-bold min-h-[38px] transition cursor-pointer ${
              tab === tb.id
                ? 'rpg-btn-gold'
                : 'bg-[#382718]/75 text-[#E8D2A7] border border-[#DFB45E]/30 hover:bg-[#4E3722]'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* FISH */}
      {tab === 'fish' && (
        <div className="space-y-3">
          {profile.caughtFish.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={onSellAllFish}
                className="rpg-btn-gold px-4 py-2 rounded-none text-xs font-bold cursor-pointer"
              >
                {t(loc, 'sellAll')}
              </button>
            </div>
          )}
          {profile.caughtFish.length === 0 ? (
            <p className="text-sm text-[#DEC699] py-6 text-center">{t(loc, 'emptyList')}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[54vh] overflow-y-auto modal-scroll pr-1">
              {profile.caughtFish.map((f) => (
                <div key={f.uid} className="rpg-card rounded-none p-3 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-[#FFF2D4]">{f.name}</div>
                      <div className="text-xs text-[#DEC699] tabular-nums mt-0.5">
                        <span style={{ color: getRarityColor(f.rarity) }}>{f.rarity}</span> ·{' '}
                        <span style={{ color: getElementColor(f.element) }}>{f.element}</span> · {f.quality}
                      </div>
                    </div>
                    <span className="font-mono text-xs text-[#FFE082] tabular-nums">{formatBigWeight(f.weightKgStr)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSellFish(f.uid)}
                      className="rpg-btn-jade flex-1 py-1.5 rounded-none text-xs font-bold cursor-pointer tabular-nums"
                    >
                      +{Number(f.sellCashStr).toLocaleString()} Cash
                    </button>
                    <button
                      onClick={() => onConvertFish(f)}
                      className="px-3 py-1.5 rounded-none bg-[#4A3520] border border-[#DFB45E]/35 text-[#F6E4BE] text-xs font-semibold hover:bg-[#5E442A] cursor-pointer"
                    >
                      Essence
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* OWNED RODS WITH BESPOKE SVG ICONS */}
      {tab === 'rods' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[56vh] overflow-y-auto modal-scroll pr-1">
          {Object.values(profile.ownedRods).map((owned) => {
            const rod = RODS.find((r) => r.id === owned.rodId);
            if (!rod) return null;
            const eq = profile.equippedRodId === rod.id;
            return (
              <div
                key={rod.id}
                className={`rounded-none p-3 flex items-center gap-3 ${eq ? 'rpg-card-active' : 'rpg-card'}`}
              >
                <div className="w-14 h-14 rounded-none border border-[#DFB45E]/35 bg-[#24180F]/90 flex items-center justify-center shrink-0">
                  <RodIcon rod={rod} size={48} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#FFF2D4] truncate">{rod.name}</span>
                    <span className="font-mono text-xs text-[#FFE07D] shrink-0">+{owned.upgradeLevel}</span>
                  </div>
                  <div className="text-[11px] text-[#DEC699] mt-0.5 tabular-nums">
                    Pwr {rod.rodPower} · Tension {rod.maxTension} · Reel {rod.reelRate} · Luck +{rod.luckBonus}
                  </div>
                  <button
                    disabled={eq}
                    onClick={() => onEquipRod(rod.id)}
                    className={`mt-2 w-full py-1.5 rounded-none text-xs font-bold cursor-pointer disabled:cursor-default ${
                      eq ? 'rpg-btn-jade' : 'rpg-btn-gold'
                    }`}
                  >
                    {eq ? t(loc, 'equipped') : t(loc, 'equip')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* BAITS */}
      {tab === 'baits' && (
        <div className="space-y-2.5">
          <div className="flex justify-end">
            <button
              onClick={() => onEquipBait(null)}
              className="px-3 py-1.5 rounded-none border border-[#DFB45E]/35 bg-[#3A2918]/80 text-xs text-[#F6E4BE] hover:bg-[#4F3722] cursor-pointer"
            >
              {t(loc, 'noBait')}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[52vh] overflow-y-auto modal-scroll pr-1">
            {BAITS.map((b) => {
              const count = profile.baits[b.id] ?? 0;
              const eq = profile.equippedBaitId === b.id;
              return (
                <div key={b.id} className={`rounded-none p-3 ${eq ? 'rpg-card-active' : 'rpg-card'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#FFF2D4]">{b.name}</span>
                    <span className="font-mono text-xs text-[#82F5CE] tabular-nums">×{count}</span>
                  </div>
                  <div className="text-[11px] text-[#DEC699] mt-1 tabular-nums">
                    +{b.luckBonusPoints} Luck · Boss ×{b.bossEncounterMultiplier} · Bite +{Math.round(b.biteChanceBonus * 100)}% · Wt +{Math.round(b.weightBonus * 100)}%
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    <button
                      disabled={count <= 0 || eq}
                      onClick={() => onEquipBait(b.id)}
                      className={`px-2.5 py-1.5 rounded-none text-xs font-bold disabled:opacity-40 cursor-pointer ${
                        eq ? 'rpg-btn-jade' : 'bg-[#4E3722] text-[#F6E4BE] border border-[#DFB45E]/30'
                      }`}
                    >
                      {eq ? t(loc, 'equipped') : t(loc, 'equip')}
                    </button>
                    <button
                      disabled={profile.cash < b.purchaseCash}
                      onClick={() => onBuyBait(b.id)}
                      className="rpg-btn-gold px-2.5 py-1.5 rounded-none text-xs font-bold disabled:opacity-40 cursor-pointer tabular-nums"
                    >
                      {t(loc, 'buy')} ({b.purchaseCash})
                    </button>
                    <button
                      onClick={() => onCraftBait(b.id)}
                      className="px-2.5 py-1.5 rounded-none border border-[#DFB45E]/35 text-xs text-[#F6E4BE] hover:bg-[#4F3722] cursor-pointer"
                    >
                      {t(loc, 'craft')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ORBS */}
      {tab === 'orbs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {Object.entries(profile.orbs).filter(([, q]) => q > 0).length === 0 ? (
            <p className="text-sm text-[#DEC699] col-span-full py-6 text-center">{t(loc, 'emptyList')}</p>
          ) : (
            Object.entries(profile.orbs)
              .filter(([, q]) => q > 0)
              .map(([oid, qty]) => {
                const orb = ORBS.find((o) => o.id === oid);
                if (!orb) return null;
                return (
                  <div key={oid} className="rpg-card rounded-none p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm" style={{ color: getElementColor(orb.element) }}>{orb.name}</span>
                      <span className="font-mono text-xs text-[#FFF2D4]">×{qty}</span>
                    </div>
                    <div className="text-xs text-[#DEC699] mt-1 tabular-nums">
                      +{orb.powerBonus} Pwr · +{Math.round(orb.elementalDamageBonus * 100)}% Elem · +{orb.luckBonus} Luck
                    </div>
                  </div>
                );
              })
          )}
        </div>
      )}

      {/* MATERIALS */}
      {tab === 'mats' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {Object.entries(profile.materials).filter(([, q]) => q > 0).length === 0 ? (
            <p className="text-sm text-[#DEC699] col-span-full py-6 text-center">{t(loc, 'emptyList')}</p>
          ) : (
            Object.entries(profile.materials)
              .filter(([, q]) => q > 0)
              .map(([mid, qty]) => (
                <div key={mid} className="rpg-card rounded-none p-2.5 flex items-center justify-between text-xs">
                  <span className="truncate font-mono text-[#F4E3BF]">{mid}</span>
                  <span className="font-mono font-bold text-[#FFE07D] ml-2">×{qty}</span>
                </div>
              ))
          )}
        </div>
      )}

      {/* SHOP REDIRECT TO PER-ISLAND ROD MERCHANT */}
      {tab === 'shop' && (
        <div className="space-y-3">
          <div className="rpg-card-active rounded-none p-5 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-14 h-14 rounded-none bg-[#2E2013] border border-[#F0C66B]/60 flex items-center justify-center shrink-0">
              <MapPin className="w-7 h-7 text-[#FFE082]" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-display text-lg font-bold text-[#FFF2D4]">
                {loc === 'vi'
                  ? `Mua cần câu tại ${merchant.name} trên bến tàu!`
                  : `Buy exclusive rods from ${merchant.name} on the pier!`}
              </h3>
              <p className="text-xs sm:text-sm text-[#E4CFA7] mt-1 leading-relaxed">
                {loc === 'vi'
                  ? 'Mỗi đảo trong 13 đảo giờ đều có một Thợ Cần Đảo riêng bán 3 mẫu cần độc quyền (Cơ Bản → Trung Cấp → Trấn Đảo) với hình dạng và hào quang riêng biệt.'
                  : 'Every one of the 13 islands now has its own Master Rodsmith selling 3 exclusive rods (Basic → Advanced → Masterpiece) with unique shapes & escalating auras.'}
              </p>
            </div>
            {onOpenIslandShop && (
              <button
                type="button"
                onClick={onOpenIslandShop}
                className="rpg-btn-gold px-5 py-3 rounded-none text-xs sm:text-sm font-bold shrink-0 cursor-pointer"
              >
                {loc === 'vi' ? 'Mở Tiệm Cần Đảo' : 'Open Rod Shop'}
              </button>
            )}
          </div>

          <div className="rpg-card rounded-none p-4 flex items-center gap-3 text-xs text-[#F2DFBA]">
            <Sparkles className="w-5 h-5 text-[#FFE07D] shrink-0" />
            <span>
              {loc === 'vi'
                ? 'Mẹo: Nhập mã quà tặng HWF trong mục Giftcode để nhận miễn phí Golden Starwing Rod!'
                : 'Tip: Redeem Giftcode HWF in the Codes panel to unlock the Golden Starwing Rod!'}
            </span>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
