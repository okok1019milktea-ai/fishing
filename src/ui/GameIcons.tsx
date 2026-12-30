import { getElementColor, getRarityColor } from '../core/i18n';
import type { RodData } from '../data/equipment';
import { getRodVisualSpec } from '../data/islandRodMerchants';
import type { SkillData } from '../data/skills';
import type { BannerId } from '../types/game';

/** Distinct hand-crafted SVG icon per rod shape with escalating power aura glow. */
export function RodIcon({
  rod,
  size = 44,
  className = '',
}: {
  rod: Pick<RodData, 'id' | 'name' | 'series' | 'materialTheme' | 'rodPower'>;
  size?: number;
  className?: string;
}) {
  const spec = getRodVisualSpec(rod);
  const uid = rod.id.replace(/[^a-zA-Z0-9]/g, '');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`rg_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={spec.auraColor} stopOpacity={spec.auraTier >= 3 ? 0.62 : spec.auraTier >= 1 ? 0.42 : 0.22} />
          <stop offset="100%" stopColor={spec.auraColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`rs_${uid}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor={spec.shaftDark} />
          <stop offset="55%" stopColor={spec.shaftColor} />
          <stop offset="100%" stopColor={spec.trimColor} />
        </linearGradient>
      </defs>

      {/* Escalating power aura */}
      {spec.auraTier >= 1 && <circle cx="32" cy="32" r={spec.auraTier >= 4 ? 30 : spec.auraTier >= 2 ? 26 : 22} fill={`url(#rg_${uid})`} />}
      {spec.auraTier >= 3 && (
        <circle
          cx="32"
          cy="32"
          r={spec.auraTier >= 4 ? 24 : 20}
          fill="none"
          stroke={spec.auraColor}
          strokeWidth={spec.auraTier >= 4 ? 1.8 : 1.3}
          strokeDasharray={spec.auraTier >= 4 ? '6 4' : '4 5'}
          opacity="0.75"
        />
      )}
      {spec.auraTier >= 4 && (
        <polygon
          points="32,4 36,12 32,10 28,12"
          fill={spec.gemColor}
          opacity="0.9"
        />
      )}

      {/* Main diagonal rod shaft */}
      <line x1="12" y1="53" x2="50" y2="14" stroke="#100A05" strokeWidth="6.4" strokeLinecap="round" />
      <line x1="12" y1="53" x2="50" y2="14" stroke={`url(#rs_${uid})`} strokeWidth="3.6" strokeLinecap="round" />

      {/* Handle wrapping & reel drum */}
      <line x1="12" y1="53" x2="21" y2="44" stroke={spec.shaftDark} strokeWidth="5.2" strokeLinecap="round" />
      <circle cx="23" cy="45" r="4.6" fill="#2A2118" stroke={spec.trimColor} strokeWidth="1.8" />
      <circle cx="23" cy="45" r="1.8" fill={spec.gemColor} />

      {/* Unique silhouette motif per rod shape */}
      {spec.shape === 'bamboo' && (
        <>
          <line x1="25" y1="36" x2="31" y2="41" stroke={spec.trimColor} strokeWidth="2.2" />
          <line x1="34" y1="27" x2="39" y2="32" stroke={spec.trimColor} strokeWidth="2.2" />
          <path d="M46 18 Q55 15 56 8 Q49 11 46 18 Z" fill="#6EE7B7" stroke="#0C2418" strokeWidth="1.2" />
        </>
      )}
      {spec.shape === 'spine' && (
        <>
          <polygon points="31,32 25,25 34,28" fill={spec.trimColor} stroke="#140E08" strokeWidth="1" />
          <polygon points="39,24 33,17 42,20" fill={spec.trimColor} stroke="#140E08" strokeWidth="1" />
          <polygon points="46,17 42,9 51,14" fill={spec.gemColor} stroke="#140E08" strokeWidth="1" />
        </>
      )}
      {spec.shape === 'gravity' && (
        <>
          <ellipse cx="41" cy="23" rx="10" ry="4" transform="rotate(-45 41 23)" fill="none" stroke={spec.auraColor} strokeWidth="2" />
          <ellipse cx="41" cy="23" rx="6" ry="2.2" transform="rotate(45 41 23)" fill="none" stroke={spec.trimColor} strokeWidth="1.5" />
          <circle cx="48" cy="15" r="3.4" fill={spec.gemColor} stroke="#160E2E" strokeWidth="1" />
        </>
      )}
      {spec.shape === 'thorn' && (
        <>
          <path d="M30 33 L24 27 M34 29 L41 34 M39 24 L33 17 M43 20 L51 24" stroke={spec.trimColor} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M49 15 Q57 12 56 22 Q52 18 49 15 Z" fill={spec.gemColor} stroke="#140E08" strokeWidth="1" />
        </>
      )}
      {spec.shape === 'starwing' && (
        <>
          <path d="M41 23 L29 12 L38 19 L44 10 L44 20 Z" fill={spec.trimColor} stroke="#5C3B0B" strokeWidth="1" />
          <path d="M43 23 L56 25 L47 28 L53 35 L42 26 Z" fill={spec.trimColor} stroke="#5C3B0B" strokeWidth="1" />
          <circle cx="49" cy="14" r="3.5" fill="#FFFFFF" />
        </>
      )}
      {spec.shape === 'frost' && (
        <>
          <polygon points="46,18 43,7 50,13 58,9 51,18 56,26 48,20" fill="#BAE6FD" stroke="#0C3B58" strokeWidth="1.2" />
          <polygon points="36,28 31,20 39,24" fill="#E0F2FE" />
        </>
      )}
      {spec.shape === 'coral' && (
        <>
          <path d="M38 26 Q34 14 40 10 M41 23 Q52 21 55 15 M46 18 Q54 27 51 32" fill="none" stroke={spec.trimColor} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="40" cy="10" r="2.2" fill={spec.gemColor} />
          <circle cx="55" cy="15" r="2.2" fill={spec.gemColor} />
        </>
      )}
      {spec.shape === 'dragon' && (
        <>
          <path d="M41 24 C45 10, 56 8, 57 18 C52 17, 49 21, 46 25 Z" fill={spec.shaftColor} stroke={spec.trimColor} strokeWidth="1.6" />
          <path d="M34 31 Q28 24 34 19" fill="none" stroke={spec.trimColor} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="51" cy="14" r="2.2" fill="#FDE047" />
        </>
      )}
      {spec.shape === 'phoenix' && (
        <>
          <path d="M40 24 Q35 8 49 6 Q45 15 49 18 Q58 14 58 24 Q50 22 44 26 Z" fill="#FB7185" stroke="#FDE047" strokeWidth="1.4" />
          <circle cx="49" cy="14" r="2.5" fill="#FFF7AD" />
        </>
      )}
      {spec.shape === 'void' && (
        <>
          <path d="M45 20 A12 12 0 1 1 51 9 A8.5 8.5 0 1 0 45 20 Z" fill="#E879F9" stroke="#220E47" strokeWidth="1.2" />
          <circle cx="47" cy="15" r="2.6" fill="#FFFFFF" />
        </>
      )}
      {spec.shape === 'primordial' && (
        <>
          <circle cx="46" cy="18" r="10.5" fill="none" stroke="#FFE9A3" strokeWidth="2" />
          <circle cx="46" cy="18" r="5.5" fill="#67E8F9" stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M46 3 L48 11 L46 9 L44 11 Z M60 18 L53 20 L55 18 L53 16 Z" fill="#FFE9A3" />
        </>
      )}
      {spec.shape === 'celestial' && (
        <>
          <circle cx="46" cy="18" r="9" fill="none" stroke="#FDE68A" strokeWidth="1.8" strokeDasharray="3 2" />
          <polygon points="46,8 48.5,15.5 56,18 48.5,20.5 46,28 43.5,20.5 36,18 43.5,15.5" fill="#FFFFFF" stroke="#4338CA" strokeWidth="0.9" />
        </>
      )}
      {spec.shape === 'anchor' && (
        <>
          <path d="M43 21 L53 11 M46 11 L53 11 L53 18" fill="none" stroke={spec.trimColor} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M48 16 Q56 26 45 31" fill="none" stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
      {spec.shape === 'crystal' && (
        <>
          <polygon points="44,21 48,7 56,11 51,22" fill={spec.shaftColor} stroke="#FFFFFF" strokeWidth="1.2" />
          <polygon points="36,28 38,20 43,24" fill={spec.gemColor} opacity="0.9" />
        </>
      )}

      {/* Fishing line glint curving off tip */}
      <path d="M50 14 Q56 28 52 44" fill="none" stroke="#FFF9E6" strokeWidth="1.2" opacity="0.7" strokeLinecap="round" />
    </svg>
  );
}

/** Distinct hand-crafted SVG icon for every skill school + mechanic, framed by rarity glow. */
export function SkillIcon({
  skill,
  size = 40,
  className = '',
}: {
  skill: Pick<SkillData, 'id' | 'school' | 'rarity' | 'stunSeconds' | 'healFlat' | 'bossDamageImmunity'>;
  size?: number;
  className?: string;
}) {
  const color = getElementColor(skill.school);
  const rarColor = getRarityColor(skill.rarity);
  const s = skill.school.toLowerCase();

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={`shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`sg_${skill.id}`} cx="50%" cy="42%" r="58%">
          <stop offset="0%" stopColor={color} stopOpacity="0.48" />
          <stop offset="100%" stopColor="#1B130C" stopOpacity="0.92" />
        </radialGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="8" fill={`url(#sg_${skill.id})`} stroke={rarColor} strokeWidth="2.4" />
      <rect x="5" y="5" width="38" height="38" rx="5.5" fill="none" stroke={color} strokeWidth="1" opacity="0.4" />

      {/* School-specific bespoke emblem */}
      {skill.healFlat > 0 ? (
        <path d="M24 10 C18 19, 13 24, 13 30 A11 11 0 0 0 35 30 C35 24, 30 19, 24 10 Z M24 22 V34 M18 28 H30" fill="none" stroke="#86EFAC" strokeWidth="2.8" strokeLinecap="round" />
      ) : skill.bossDamageImmunity ? (
        <path d="M24 8 L37 14 V25 C37 33, 24 40, 24 40 C24 40, 11 33, 11 25 V14 Z" fill={`${color}55`} stroke="#FFE9A3" strokeWidth="2.4" />
      ) : s.includes('water') || s.includes('tide') || s.includes('ocean') ? (
        <path d="M8 29 Q15 16 24 24 Q33 32 40 19 M10 35 Q18 27 26 32 Q34 37 40 28" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
      ) : s.includes('fire') || s.includes('lava') || s.includes('vermilion') ? (
        <path d="M24 8 C28 16, 36 20, 34 31 A10 10 0 0 1 14 31 C12 22, 19 18, 24 8 Z M24 20 C21 25, 20 29, 24 34 C28 29, 27 25, 24 20 Z" fill={color} stroke="#FFF0B8" strokeWidth="1.5" />
      ) : s.includes('ice') || s.includes('frost') || s.includes('crystal') ? (
        <polygon points="24,7 36,24 24,41 12,24" fill={`${color}70`} stroke="#E0F2FE" strokeWidth="2.2" />
      ) : s.includes('lightn') || s.includes('storm') ? (
        <polygon points="27,6 13,26 23,26 20,42 35,21 25,21" fill="#FDE047" stroke="#FFFFFF" strokeWidth="1.4" />
      ) : s.includes('dragon') ? (
        <path d="M12 34 Q14 14 30 12 Q24 20 36 20 Q28 32 16 36 Z" fill={color} stroke="#FDE047" strokeWidth="1.8" />
      ) : s.includes('void') || s.includes('dark') || s.includes('shadow') ? (
        <>
          <path d="M8 24 Q24 10 40 24 Q24 38 8 24 Z" fill={`${color}44`} stroke="#E879F9" strokeWidth="2" />
          <ellipse cx="24" cy="24" rx="4.5" ry="7.5" fill="#FFFFFF" />
          <ellipse cx="24" cy="24" rx="1.8" ry="6" fill="#1E0B36" />
        </>
      ) : s.includes('wind') || s.includes('sound') ? (
        <path d="M9 21 Q22 12 35 19 Q30 27 18 25 M12 31 Q26 24 39 30" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
      ) : s.includes('wood') || s.includes('nature') ? (
        <path d="M13 35 C12 18, 25 10, 38 11 C36 26, 28 36, 13 35 Z M14 34 L31 18" fill={`${color}75`} stroke="#DCFCE7" strokeWidth="1.8" />
      ) : s.includes('metal') || s.includes('sword') ? (
        <path d="M11 37 L36 11 M29 11 H36 V18 M15 27 L21 33" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      ) : s.includes('poison') || s.includes('blood') ? (
        <path d="M20 9 H28 V16 L36 32 A6 6 0 0 1 30 39 H18 A6 6 0 0 1 12 32 L20 16 Z" fill={`${color}80`} stroke="#FFE4E6" strokeWidth="1.8" />
      ) : s.includes('time') || s.includes('gravity') ? (
        <>
          <circle cx="24" cy="24" r="13" fill="none" stroke={color} strokeWidth="2.2" strokeDasharray="5 3" />
          <path d="M24 14 V24 L31 28" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : s.includes('light') || s.includes('celestial') || s.includes('astral') || s.includes('spirit') ? (
        <polygon points="24,6 28.2,18.5 41,19 30.8,26.5 34.5,39 24,31.5 13.5,39 17.2,26.5 7,19 19.8,18.5" fill="#FFE699" stroke="#FFFFFF" strokeWidth="1.2" />
      ) : (
        <path d="M24 9 L36 35 H12 Z M18 27 H30" fill={`${color}66`} stroke={rarColor} strokeWidth="2.2" strokeLinejoin="round" />
      )}

      {/* Secret rarity golden star badge */}
      {skill.rarity === 'Secret' && (
        <circle cx="39" cy="9" r="4" fill="#FFE18A" stroke="#2D1906" strokeWidth="1" />
      )}
    </svg>
  );
}

/** Custom illustrated emblem for Taiji (golden Yin-Yang Bagua) and Egoless (celestial void eye) Gacha banners. */
export function BannerEmblem({ banner, size = 76 }: { banner: BannerId; size?: number }) {
  if (banner === 'taiji') {
    return (
      <svg width={size} height={size} viewBox="0 0 96 96" className="shrink-0 drop-shadow-[0_0_12px_rgba(245,196,94,0.6)]" aria-hidden="true">
        <defs>
          <radialGradient id="tj_glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFE99E" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFE99E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="48" cy="48" r="46" fill="url(#tj_glow)" />
        {/* Outer Bagua ring */}
        <circle cx="48" cy="48" r="40" fill="none" stroke="#F0C76B" strokeWidth="2.2" />
        <circle cx="48" cy="48" r="33" fill="none" stroke="#F0C76B" strokeWidth="1.2" strokeDasharray="6 4" />
        {/* Yin-Yang core */}
        <circle cx="48" cy="48" r="24" fill="#FFF7E2" stroke="#2A1B0A" strokeWidth="2" />
        <path d="M48 24 A24 24 0 0 1 48 72 A12 12 0 0 1 48 48 A12 12 0 0 0 48 24 Z" fill="#1D1610" />
        <circle cx="48" cy="36" r="4.2" fill="#1D1610" />
        <circle cx="48" cy="60" r="4.2" fill="#FFF7E2" />
        {/* Cardinal trigrams dashes */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect key={deg} x="43" y="9" width="10" height="2.4" rx="1" fill="#FDE08A" transform={`rotate(${deg} 48 48)`} />
        ))}
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 96 96" className="shrink-0 drop-shadow-[0_0_12px_rgba(125,211,252,0.65)]" aria-hidden="true">
      <defs>
        <radialGradient id="eg_glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.6" />
          <stop offset="65%" stopColor="#818CF8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill="url(#eg_glow)" />
      <ellipse cx="48" cy="48" rx="40" ry="18" transform="rotate(-24 48 48)" fill="none" stroke="#67E8F9" strokeWidth="2" />
      <ellipse cx="48" cy="48" rx="38" ry="15" transform="rotate(28 48 48)" fill="none" stroke="#E0E7FF" strokeWidth="1.5" strokeDasharray="7 4" />
      {/* Celestial void eye */}
      <path d="M18 48 Q48 22 78 48 Q48 74 18 48 Z" fill="#131630" stroke="#A5F3FC" strokeWidth="2.4" />
      <circle cx="48" cy="48" r="11" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.6" />
      <ellipse cx="48" cy="48" rx="3.4" ry="9" fill="#0B0E24" />
      <circle cx="44.5" cy="44" r="2.6" fill="#FFFFFF" />
      <polygon points="48,10 51,18 48,16 45,18" fill="#E0F2FE" />
      <polygon points="48,86 51,78 48,80 45,78" fill="#E0F2FE" />
    </svg>
  );
}

/** Ornate circular golden compass icon matching reference screenshot bottom-left HUD. */
export function CompassHudIcon({ angleDeg = 0, size = 56 }: { angleDeg?: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="rgba(34,25,16,0.9)" stroke="#E5BA64" strokeWidth="2.6" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#9E7434" strokeWidth="1.2" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((d) => (
        <line
          key={d}
          x1="32"
          y1={d % 90 === 0 ? 5 : 8}
          x2="32"
          y2={d % 90 === 0 ? 12 : 11}
          stroke={d % 90 === 0 ? '#FFE18A' : '#B88E4A'}
          strokeWidth={d % 90 === 0 ? 2 : 1.1}
          transform={`rotate(${d} 32 32)`}
        />
      ))}
      <g transform={`rotate(${angleDeg} 32 32)`}>
        <polygon points="32,12 37,32 32,29 27,32" fill="#E04F3E" stroke="#FFE2B0" strokeWidth="0.9" />
        <polygon points="32,52 36,32 32,35 28,32" fill="#CBD5E1" stroke="#1E140B" strokeWidth="0.8" />
      </g>
      <circle cx="32" cy="32" r="3.4" fill="#F0C76B" stroke="#2B1C0E" strokeWidth="1" />
    </svg>
  );
}
