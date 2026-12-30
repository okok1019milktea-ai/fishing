import { getElementColor, getRarityColor } from '../core/i18n';
import { RenderStyleFilter } from '../types/game';

export type FishArchetype =
  | 'carp'
  | 'pike'
  | 'eel'
  | 'lantern'
  | 'ray'
  | 'shark'
  | 'dragon'
  | 'turtle'
  | 'leviathan'
  | 'phoenix';

export function classifyFishArchetype(name: string, rarity: string, isBoss = false): FishArchetype {
  const n = name.toLowerCase();
  if (n.includes('phoenix') || n.includes('vermilion') || n.includes('birdblood')) return 'phoenix';
  if (n.includes('dragon') || n.includes('oarfish') || n.includes('arowana') || n.includes('serpent')) return 'dragon';
  if (n.includes('turtle') || n.includes('tortoise') || n.includes('coelacanth') || n.includes('plate')) return 'turtle';
  if (n.includes('whale') || n.includes('leviathan') || n.includes('colossus') || n.includes('titan') || n.includes('kraken')) return 'leviathan';
  if (n.includes('shark') || n.includes('megalodon') || n.includes('hammerhead') || n.includes('marlin') || n.includes('spear')) return 'shark';
  if (n.includes('ray') || n.includes('manta') || n.includes('halibut') || n.includes('angel') || n.includes('butterfly')) return 'ray';
  if (n.includes('eel') || n.includes('loach') || n.includes('ribbon') || n.includes('viper')) return 'eel';
  if (n.includes('lantern') || n.includes('angler') || n.includes('puffer') || n.includes('glow')) return 'lantern';
  if (n.includes('pike') || n.includes('barracuda') || n.includes('gar') || n.includes('trout') || n.includes('salmon') || n.includes('sturgeon')) return 'pike';
  if (isBoss && (rarity === 'Mythical' || rarity === 'Secret' || rarity === 'Legendary')) return 'leviathan';
  return 'carp';
}

export function computeFishVisualScale(weightKgStr: string, isBoss: boolean, rarity: string): number {
  let w = 20;
  try {
    w = Math.max(1, Number(BigInt(weightKgStr)));
  } catch {
    w = 20;
  }
  // Logarithmic boost so giant fish look genuinely huge without overflowing the canvas
  const wBoost = Math.min(1.15, Math.log10(Math.max(10, w)) * 0.145);
  const rarityBoost =
    rarity === 'Secret' ? 0.35 : rarity === 'Mythical' ? 0.28 : rarity === 'Legendary' ? 0.2 : rarity === 'Epic' ? 0.1 : 0;
  return (isBoss ? 1.48 : 0.78) + wBoost + rarityBoost;
}

export interface DrawFishOptions {
  name: string;
  element: string;
  rarity: string;
  weightKgStr?: string;
  isBoss?: boolean;
  hitFlash?: boolean;
  stunned?: boolean;
  invulnerable?: boolean;
  time: number;
  renderStyle?: RenderStyleFilter;
  overrideScale?: number;
}

/** Draw rich multi-part fish / boss sprite facing left toward the angler. */
export function drawDetailedFish(ctx: CanvasRenderingContext2D, x: number, y: number, opts: DrawFishOptions) {
  const arch = classifyFishArchetype(opts.name, opts.rarity, opts.isBoss);
  const scale = opts.overrideScale ?? computeFishVisualScale(opts.weightKgStr ?? '20', Boolean(opts.isBoss), opts.rarity);
  const elem = getElementColor(opts.element);
  const rar = getRarityColor(opts.rarity);
  const ink = opts.renderStyle === 'watercolor' ? 'rgba(18,28,36,0.65)' : '#0B1720';
  const outlineW = opts.renderStyle === 'retro' ? 2.6 : opts.renderStyle === 'watercolor' ? 1.4 : 2.1;

  const baseColor = opts.hitFlash ? '#FFFFFF' : elem;
  const finColor = opts.hitFlash ? '#FFFFFF' : rar;
  const wagSpeed = opts.stunned ? 2.4 : opts.isBoss ? 8.5 : 11.5;
  const wag = Math.sin(opts.time * wagSpeed) * 9;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Subtle aura for bosses / legendary+ / giant species
  if (opts.isBoss || opts.rarity === 'Legendary' || opts.rarity === 'Mythical' || opts.rarity === 'Secret') {
    const r = opts.isBoss ? 82 : 58;
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r);
    g.addColorStop(0, `${elem}55`);
    g.addColorStop(0.55, `${rar}28`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Archetype body geometry
  if (arch === 'eel' || arch === 'dragon') {
    const segs = 7;
    const isDrag = arch === 'dragon';
    // Flowing dragon mane/fins
    ctx.fillStyle = finColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = outlineW;
    ctx.beginPath();
    for (let i = 0; i < segs; i++) {
      const sx = -26 + i * 15;
      const sy = Math.sin(opts.time * wagSpeed * 0.7 - i * 0.85) * (4 + i * 1.6);
      const topY = sy - (isDrag ? 22 - i * 2 : 14 - i * 1.2);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, topY);
    }
    ctx.lineTo(74, Math.sin(opts.time * wagSpeed * 0.7 - segs) * 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Serpentine body segments
    for (let i = segs - 1; i >= 0; i--) {
      const sx = -26 + i * 15;
      const sy = Math.sin(opts.time * wagSpeed * 0.7 - i * 0.85) * (4 + i * 1.6);
      const rx = 20 - i * 1.4;
      const ry = 14 - i * 1.2;
      ctx.fillStyle = i % 2 === 0 ? baseColor : shadeHex(baseColor, -18);
      ctx.beginPath();
      ctx.ellipse(sx, sy, Math.max(6, rx), Math.max(5, ry), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (isDrag) {
      // Regal antlers & glowing whiskers
      ctx.strokeStyle = opts.hitFlash ? '#FFF' : '#FFE299';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-28, -10);
      ctx.lineTo(-14, -29);
      ctx.lineTo(-4, -24);
      ctx.moveTo(-18, -22);
      ctx.lineTo(-22, -33);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-42, 4);
      ctx.quadraticCurveTo(-60, 12 + wag * 0.5, -68, -2 + wag * 0.8);
      ctx.stroke();
    }
  } else if (arch === 'ray') {
    // Winged manta / ray silhouette
    ctx.fillStyle = baseColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = outlineW;
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.quadraticCurveTo(-12, -34 + wag * 0.4, 24, -6);
    ctx.lineTo(66, wag * 0.8);
    ctx.lineTo(24, 8);
    ctx.quadraticCurveTo(-12, 34 - wag * 0.4, -42, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Glowing wing markings
    ctx.fillStyle = opts.hitFlash ? '#FFF' : 'rgba(255,250,230,0.42)';
    ctx.beginPath();
    ctx.ellipse(-6, -11, 14, 5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(-6, 11, 14, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (arch === 'turtle') {
    // Armored shell dome
    ctx.fillStyle = finColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = outlineW;
    ctx.beginPath();
    ctx.ellipse(2, -3, 36, 23, 0, Math.PI, 0);
    ctx.lineTo(36, 10);
    ctx.lineTo(-32, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Shell hex plates
    ctx.strokeStyle = 'rgba(255,245,220,0.35)';
    ctx.lineWidth = 1.6;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * 15, -8, 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Head & flippers
    ctx.fillStyle = baseColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = outlineW;
    ctx.beginPath();
    ctx.ellipse(-38, 4, 15, 11, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-10, 18 + wag * 0.25, 14, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(20, 16 - wag * 0.25, 12, 5.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Carp, Pike, Shark, Lantern, Leviathan, Phoenix
    const rx = arch === 'leviathan' ? 52 : arch === 'pike' || arch === 'shark' ? 46 : arch === 'lantern' ? 32 : 39;
    const ry = arch === 'leviathan' ? 28 : arch === 'pike' ? 16 : arch === 'lantern' ? 27 : arch === 'shark' ? 19 : 22;

    // Flowing tail fin with rays
    ctx.fillStyle = finColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = outlineW;
    ctx.beginPath();
    ctx.moveTo(rx * 0.78, 0);
    if (arch === 'phoenix') {
      ctx.bezierCurveTo(rx + 26, -34 + wag, rx + 50, -14 + wag, rx + 42, 4 + wag * 0.5);
      ctx.bezierCurveTo(rx + 56, 20 + wag, rx + 26, 36 + wag, rx * 0.78, 4);
    } else if (arch === 'shark') {
      ctx.lineTo(rx + 28, -28 + wag);
      ctx.lineTo(rx + 12, wag * 0.3);
      ctx.lineTo(rx + 24, 22 + wag);
    } else {
      ctx.quadraticCurveTo(rx + 20, -24 + wag, rx + 30, -18 + wag);
      ctx.quadraticCurveTo(rx + 18, wag * 0.3, rx + 30, 18 + wag);
      ctx.quadraticCurveTo(rx + 20, 24 + wag, rx * 0.78, 4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fin ray lines
    ctx.strokeStyle = 'rgba(255,250,235,0.4)';
    ctx.lineWidth = 1.1;
    for (let r = -2; r <= 2; r++) {
      ctx.beginPath();
      ctx.moveTo(rx * 0.85, r * 2.2);
      ctx.lineTo(rx + 22, r * 7 + wag * 0.7);
      ctx.stroke();
    }

    // Tall dorsal fin / crest
    ctx.fillStyle = finColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = outlineW;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.35, -ry * 0.82);
    if (arch === 'shark') {
      ctx.lineTo(rx * 0.1, -ry * 1.95);
      ctx.lineTo(rx * 0.36, -ry * 0.75);
    } else if (arch === 'phoenix') {
      ctx.quadraticCurveTo(-4, -ry * 2.1, rx * 0.55, -ry * 1.1);
      ctx.lineTo(rx * 0.42, -ry * 0.7);
    } else {
      ctx.quadraticCurveTo(4, -ry * 1.55, rx * 0.48, -ry * 0.78);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Main sculpted body
    const bodyGrad = ctx.createLinearGradient(0, -ry, 0, ry);
    bodyGrad.addColorStop(0, shadeHex(baseColor, 26));
    bodyGrad.addColorStop(0.58, baseColor);
    bodyGrad.addColorStop(1, opts.hitFlash ? '#FFF' : 'rgba(248,244,230,0.88)');
    ctx.fillStyle = opts.hitFlash ? '#FFFFFF' : bodyGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = outlineW;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cel-shaded shadow ridge & shimmering scale arcs
    if (!opts.hitFlash) {
      ctx.strokeStyle = 'rgba(255,250,235,0.34)';
      ctx.lineWidth = 1.25;
      for (let row = -1; row <= 1; row++) {
        for (let col = -1; col <= 2; col++) {
          ctx.beginPath();
          ctx.arc(col * 12, row * 7, 6.2, -0.9, 0.9);
          ctx.stroke();
        }
      }
      // Gill curve
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-rx * 0.34, 1, ry * 0.52, -0.95, 0.95);
      ctx.stroke();
    }

    // Pectoral side fin
    ctx.fillStyle = finColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = outlineW * 0.85;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.22, ry * 0.32);
    ctx.quadraticCurveTo(0, ry * 0.95 + wag * 0.25, rx * 0.24, ry * 0.62);
    ctx.quadraticCurveTo(4, ry * 0.26, -rx * 0.22, ry * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lantern / angler lure stalk
    if (arch === 'lantern') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, -22);
      ctx.quadraticCurveTo(-36, -44, -44, -20 + Math.sin(opts.time * 4) * 3);
      ctx.stroke();
      ctx.fillStyle = '#FFE999';
      ctx.beginPath();
      ctx.arc(-44, -20 + Math.sin(opts.time * 4) * 3, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Koi / carp whiskers
    if (arch === 'carp' || arch === 'leviathan') {
      ctx.strokeStyle = opts.hitFlash ? '#FFF' : finColor;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.9, 5);
      ctx.quadraticCurveTo(-rx - 10, 12 + wag * 0.3, -rx - 14, 18 + wag * 0.3);
      ctx.stroke();
    }

    // Teeth hint for sharks / pike / leviathan
    if (arch === 'shark' || arch === 'pike' || arch === 'leviathan') {
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(-rx * 0.92, 6);
      ctx.lineTo(-rx * 0.78, 12);
      ctx.lineTo(-rx * 0.68, 6);
      ctx.fill();
    }
  }

  // Expressive Eye
  const ex = arch === 'eel' || arch === 'dragon' ? -30 : arch === 'turtle' ? -41 : arch === 'ray' ? -22 : -22;
  const ey = arch === 'turtle' ? 1 : -5;
  ctx.fillStyle = '#0D151C';
  ctx.beginPath();
  ctx.arc(ex, ey, opts.isBoss ? 5.8 : 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = opts.isBoss ? '#FFE278' : '#FFFFFF';
  ctx.beginPath();
  ctx.arc(ex - 1.2, ey - 1.2, opts.isBoss ? 2.8 : 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Boss Crown / Horn mark
  if (opts.isBoss) {
    ctx.fillStyle = '#F5C45E';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-24, -18);
    ctx.lineTo(-28, -32);
    ctx.lineTo(-17, -23);
    ctx.lineTo(-12, -35);
    ctx.lineTo(-6, -21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Invulnerability dome
  if (opts.invulnerable) {
    ctx.strokeStyle = '#9CEEFF';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Stunned orbiting stars
  if (opts.stunned) {
    ctx.fillStyle = '#FFE278';
    for (let i = 0; i < 3; i++) {
      const ang = opts.time * 5 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(ang) * 30, -38 + Math.sin(ang) * 7, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function shadeHex(hex: string, amt: number): string {
  if (!hex.startsWith('#') || hex.length !== 7) return hex;
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (num & 255) + amt));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
