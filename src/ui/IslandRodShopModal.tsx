import { Check, Sparkles, Star } from 'lucide-react';
import { getIslandMerchant, getIslandShopRods, getRodVisualSpec } from '../data/islandRodMerchants';
import { Locale, PlayerProfile } from '../types/game';
import { RodIcon } from './GameIcons';
import { ModalShell } from './ModalShell';

interface IslandRodShopModalProps {
  profile: PlayerProfile;
  islandId: string;
  islandName: string;
  onBuyRod: (rodId: string) => void;
  onEquipRod: (rodId: string) => void;
  onClose: () => void;
}

const TIER_META: Array<{ labelVi: string; labelEn: string; color: string; bg: string }> = [
  { labelVi: 'Cơ Bản', labelEn: 'Basic', color: '#E2C999', bg: 'rgba(226,201,153,0.14)' },
  { labelVi: 'Trung Cấp', labelEn: 'Advanced', color: '#7FE6FF', bg: 'rgba(127,230,255,0.14)' },
  { labelVi: 'Trấn Đảo', labelEn: 'Masterpiece', color: '#FFD466', bg: 'rgba(255,212,102,0.18)' },
];

export function IslandRodShopModal({
  profile,
  islandId,
  islandName,
  onBuyRod,
  onEquipRod,
  onClose,
}: IslandRodShopModalProps) {
  const loc: Locale = profile.settings.locale;
  const merchant = getIslandMerchant(islandId);
  const shopRods = getIslandShopRods(islandId);

  return (
    <ModalShell
      title={`${merchant.name} · ${loc === 'vi' ? 'Cửa Hàng Cần Câu' : 'Island Rod Shop'}`}
      subtitle={`${islandName} · ${loc === 'vi' ? merchant.titleVi : merchant.titleEn} · ${loc === 'vi' ? 'Tiền' : 'Cash'}: ${profile.cash.toLocaleString()}`}
      locale={loc}
      onClose={onClose}
      wide
    >
      <div className="mb-4 rounded-none border border-[#DFB45E]/40 bg-[#3B2A1A]/70 px-4 py-2.5 text-xs sm:text-sm text-[#FBEFD4] flex items-center justify-between gap-3">
        <span>
          {loc === 'vi'
            ? `3 mẫu cần độc quyền của ${islandName}, sắp xếp từ thấp đến mạnh — mỗi cần sở hữu hình dạng và hào quang riêng!`
            : `3 exclusive rods forged for ${islandName}, ranked from Basic to Masterpiece — each with a unique silhouette & aura!`}
        </span>
        <span className="shrink-0 font-mono text-xs font-bold text-[#FFE28A] tabular-nums">
          Lv {profile.level}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {shopRods.map((rod, idx) => {
          const tier = TIER_META[Math.min(2, idx)];
          const spec = getRodVisualSpec(rod);
          const owned = Boolean(profile.ownedRods[rod.id]);
          const equipped = profile.equippedRodId === rod.id;
          const canBuy = profile.cash >= rod.purchaseCash && profile.level >= rod.requiredLevel;
          const missingLevel = profile.level < rod.requiredLevel;

          return (
            <div
              key={rod.id}
              className={`rounded-none p-4 flex flex-col justify-between gap-3 transition-transform hover:-translate-y-0.5 ${
                equipped
                  ? 'rpg-card-active'
                  : idx === 2
                  ? 'rpg-card border-[#F3C866]/70 shadow-[0_0_24px_rgba(243,200,102,0.18)]'
                  : 'rpg-card'
              }`}
            >
              <div>
                {/* Tier Header */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span
                    className="inline-flex items-center gap-1 rounded-none px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider border"
                    style={{
                      color: tier.color,
                      borderColor: `${tier.color}66`,
                      backgroundColor: tier.bg,
                    }}
                  >
                    {idx === 2 && <Sparkles className="w-3 h-3" />}
                    {loc === 'vi' ? tier.labelVi : tier.labelEn}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-[#FFE082]" title="Aura Tier">
                    {Array.from({ length: Math.max(1, spec.auraTier) }).map((_, si) => (
                      <Star key={si} className="w-3 h-3 fill-[#FFD15C] text-[#FFD15C]" />
                    ))}
                  </span>
                </div>

                {/* Bespoke SVG Rod Preview Pedestal */}
                <div
                  className="relative h-28 rounded-none border border-[#DFB45E]/35 flex items-center justify-center overflow-hidden mb-3"
                  style={{
                    background: `radial-gradient(circle at 50% 55%, ${spec.auraColor}30 0%, rgba(28,19,12,0.88) 72%)`,
                  }}
                >
                  <RodIcon rod={rod} size={86} />
                  <div className="absolute bottom-1.5 right-2 text-[10px] font-mono uppercase tracking-wider text-[#E8CFA0]/80">
                    {spec.shape}
                  </div>
                </div>

                {/* Rod Title */}
                <h3 className="font-display text-base font-bold text-[#FFF2D4] leading-snug">
                  {rod.name}
                </h3>
                <div className="text-[11px] text-[#DFC495] mt-0.5 tabular-nums">
                  {loc === 'vi' ? 'Yêu cầu' : 'Req'}: <strong className={missingLevel ? 'text-[#FF9E8A]' : 'text-[#8FF7CF]'}>Lv {rod.requiredLevel}</strong> ·{' '}
                  {rod.materialTheme}
                </div>

                {/* Stats Grid */}
                <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px] tabular-nums">
                  <div className="rounded-none bg-[#24180F]/80 border border-[#DFB45E]/25 px-2.5 py-1.5">
                    <div className="text-[#CBB082]">{loc === 'vi' ? 'Sức mạnh' : 'Power'}</div>
                    <div className="font-mono font-bold text-[#FFE393] text-xs">{rod.rodPower}</div>
                  </div>
                  <div className="rounded-none bg-[#24180F]/80 border border-[#DFB45E]/25 px-2.5 py-1.5">
                    <div className="text-[#CBB082]">Tension</div>
                    <div className="font-mono font-bold text-[#FBF0D6] text-xs">{rod.maxTension}</div>
                  </div>
                  <div className="rounded-none bg-[#24180F]/80 border border-[#DFB45E]/25 px-2.5 py-1.5">
                    <div className="text-[#CBB082]">Reel</div>
                    <div className="font-mono font-bold text-[#7EE8C9] text-xs">{rod.reelRate}</div>
                  </div>
                  <div className="rounded-none bg-[#24180F]/80 border border-[#DFB45E]/25 px-2.5 py-1.5">
                    <div className="text-[#CBB082]">Luck</div>
                    <div className="font-mono font-bold text-[#89DCFF] text-xs">+{rod.luckBonus}</div>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              {owned ? (
                <button
                  type="button"
                  disabled={equipped}
                  onClick={() => onEquipRod(rod.id)}
                  className={`w-full min-h-[42px] rounded-none text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-default ${
                    equipped ? 'rpg-btn-jade opacity-90' : 'rpg-btn-gold'
                  }`}
                >
                  {equipped && <Check className="w-4 h-4" />}
                  {equipped
                    ? loc === 'vi'
                      ? 'Đang trang bị'
                      : 'Equipped'
                    : loc === 'vi'
                    ? 'Trang bị ngay'
                    : 'Equip Rod'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onBuyRod(rod.id)}
                  className="rpg-btn-gold w-full min-h-[42px] rounded-none text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed tabular-nums"
                >
                  {missingLevel
                    ? loc === 'vi'
                      ? `Cần cấp ${rod.requiredLevel}`
                      : `Requires Lv ${rod.requiredLevel}`
                    : `${loc === 'vi' ? 'Mua' : 'Buy'} · ${rod.purchaseCash.toLocaleString()} Cash`}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
}
