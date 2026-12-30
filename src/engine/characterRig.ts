import type { IslandRodMerchant, RodVisualSpec } from '../data/islandRodMerchants';
import { CustomSkinConfig, RenderStyleFilter } from '../types/game';

export type AnglerPose =
  | 'idle'
  | 'walk'
  | 'cast_windup'
  | 'cast_whip'
  | 'wait'
  | 'bite'
  | 'fight'
  | 'dodge'
  | 'skill';

export interface ScarfNode {
  x: number;
  y: number;
}

export interface ArticulatedAnglerInput {
  x: number;
  y: number;
  facing: 1 | -1;
  time: number;
  walkCycle: number;
  pose: AnglerPose;
  tension: number; // 0..100
  scale?: number;
  name?: string;
  skin: Pick<CustomSkinConfig, 'hatStyle' | 'hairStyle' | 'robeStyle' | 'auraEnabled' | 'colors' | 'renderStyle'>;
  rodColor?: string;
  rodBend?: number;
  rodSpec?: RodVisualSpec;
  showRod?: boolean;
  scarfNodes?: ScarfNode[];
  customPngImg?: HTMLImageElement | null;
  customPngMode?: 'replace_sprite' | 'overlay_head';
  customPngScale?: number;
}

export interface RodTipResult {
  tipX: number;
  tipY: number;
  handX: number;
  handY: number;
}

/**
 * Full articulated anime / wuxia (kiếm hiệp) 2D character rig.
 * Sleek ~1:5.5 head-to-body ratio, defined jaw/neck, expressive anime eyes,
 * layered hair locks with sheen, sloped shoulders, flared draped sleeves,
 * overlapping split coat panels with fold shading, waist sash + jade tassel,
 * tapered boots, and dynamic Verlet ribbon scarf.
 */
export function drawArticulatedAngler(
  ctx: CanvasRenderingContext2D,
  inp: ArticulatedAnglerInput
): RodTipResult {
  const s = inp.scale ?? 1;
  const f = inp.facing;
  const c = inp.skin.colors;
  const style: RenderStyleFilter = inp.skin.renderStyle ?? 'cel';
  const ink = style === 'watercolor' ? 'rgba(20,24,34,0.68)' : '#0B131D';
  const lw = style === 'retro' ? 2.1 : style === 'watercolor' ? 1.35 : 1.75;
  const t = inp.time;
  const ten = Math.max(0, Math.min(100, inp.tension)) / 100;
  const blink = isBlinking(t, 0.7);

  // Pose-specific body kinematics
  let torsoLean = 0;
  let hipDrop = 0;
  let legSwing = 0;
  let rodAngle = -0.58;
  let frontArmRaise = 0;
  let breath = Math.sin(t * 2.6) * 1.15;

  if (inp.pose === 'walk') {
    torsoLean = 0.08;
    hipDrop = Math.abs(Math.sin(inp.walkCycle)) * 2.2;
    legSwing = Math.sin(inp.walkCycle) * 11;
    rodAngle = -0.44 + Math.sin(inp.walkCycle) * 0.07;
    breath = Math.sin(inp.walkCycle * 2) * 0.8;
  } else if (inp.pose === 'cast_windup') {
    torsoLean = -0.25;
    rodAngle = -2.02;
    frontArmRaise = -0.82;
  } else if (inp.pose === 'cast_whip') {
    torsoLean = 0.27;
    rodAngle = -0.22;
    frontArmRaise = 0.45;
  } else if (inp.pose === 'wait') {
    torsoLean = 0.04;
    rodAngle = -0.42;
  } else if (inp.pose === 'bite') {
    torsoLean = -0.17;
    hipDrop = 2.6;
    rodAngle = -0.92;
  } else if (inp.pose === 'fight') {
    torsoLean = -0.2 - ten * 0.22;
    hipDrop = 3.5 + ten * 3.5;
    rodAngle = -0.76 - ten * 0.34;
    breath = Math.sin(t * 14) * (0.8 + ten * 1.4);
  } else if (inp.pose === 'dodge') {
    torsoLean = -0.34;
    hipDrop = 6.5;
    legSwing = 9.5;
    rodAngle = -0.95;
  } else if (inp.pose === 'skill') {
    torsoLean = 0.24;
    hipDrop = 2.8;
    rodAngle = -0.16;
    frontArmRaise = 0.62;
  }

  // Aura glow behind character
  if (inp.skin.auraEnabled) {
    const ar = 48 * s;
    const g = ctx.createRadialGradient(inp.x, inp.y - 42 * s, 4, inp.x, inp.y - 42 * s, ar);
    g.addColorStop(0, `${c.aura}42`);
    g.addColorStop(0.55, `${c.aura}16`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(inp.x, inp.y - 42 * s, ar, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ground contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(inp.x, inp.y + 1, 18 * s, 4.6 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tapered silk ribbon scarf rendered in world space behind shoulders
  if (inp.scarfNodes && inp.scarfNodes.length > 1) {
    drawTaperedRibbonScarf(ctx, inp.scarfNodes, c.scarf, c.accent, ink, lw, s);
  }

  ctx.save();
  ctx.translate(inp.x, inp.y);
  ctx.scale(f * s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Full custom PNG sprite replacement mode
  if (inp.customPngImg && inp.customPngMode === 'replace_sprite') {
    const imgScale = inp.customPngScale ?? 1;
    const drawH = 84 * imgScale;
    const aspect = inp.customPngImg.naturalWidth / Math.max(1, inp.customPngImg.naturalHeight);
    const drawW = drawH * aspect;
    ctx.drawImage(inp.customPngImg, -drawW / 2, -drawH + 2 + breath, drawW, drawH);
    const handWorldX = inp.x + f * 16 * s;
    const handWorldY = inp.y - 36 * s;
    ctx.restore();
    if (inp.showRod !== false) {
      return drawRodFromHands(ctx, handWorldX, handWorldY, f, s, rodAngle, inp.rodBend ?? 0, inp.rodColor ?? c.rodGlow, c.rodGlow, ink, style, t, inp.rodSpec);
    }
    return { tipX: handWorldX, tipY: handWorldY, handX: handWorldX, handY: handWorldY };
  }

  const hipY = -28 + hipDrop;
  const shoulderY = -25 + breath;

  // ---- BACK & FRONT LEGS (tapered wuxia trousers + shin wraps + upturned boots) ----
  const backPants = shade(c.outfit, -52);
  const frontPants = shade(c.outfit, -34);
  drawWuxiaLeg(ctx, -3.5, hipY, -legSwing, inp.pose === 'fight' ? 3.5 : 0, backPants, '#171C26', c.accent, ink, lw * 0.9);
  drawWuxiaLeg(ctx, 3.8, hipY, legSwing, inp.pose === 'fight' ? -5.5 : 0, frontPants, '#1E2532', c.accent, ink, lw * 0.9);

  // Upper body rotates naturally around hip
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(torsoLean);

  // ---- BACK COAT TAIL (billowing behind torso) ----
  const tailSway = Math.sin(t * 3.4) * 2.5 + (inp.pose === 'walk' ? -6 : inp.pose === 'fight' ? -8 : 0);
  const tailLen = inp.skin.robeStyle === 'celestial' ? 22 : inp.skin.robeStyle === 'martial' ? 17 : 11;
  ctx.fillStyle = shade(c.outfit, -28);
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-7, -2);
  ctx.quadraticCurveTo(-13 + tailSway * 0.4, tailLen * 0.55, -14 + tailSway, tailLen);
  ctx.lineTo(-2 + tailSway * 0.5, tailLen - 3);
  ctx.lineTo(2, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // ---- BACK ARM (draped sleeve reaching to steady rod) ----
  const backHandX = inp.pose === 'walk' ? -legSwing * 0.65 - 2 : 19 + Math.cos(rodAngle) * 6;
  const backHandY = inp.pose === 'walk' ? -3 : shoulderY + 7 + Math.sin(rodAngle) * 5 + frontArmRaise * 6;
  drawWuxiaArm(ctx, -7, shoulderY + 2, backHandX, backHandY, shade(c.outfit, -24), c.accent, c.skin, ink, lw * 0.92, inp.skin.robeStyle !== 'tunic');

  // ---- TORSO: SLOPED SHOULDERS + INNER TUNIC + SPLIT OUTER COAT ----
  const coatDark = shade(c.outfit, -18);
  const coatLight = shade(c.outfit, 14);
  const innerShirt = shade('#EEF1F5', -8);

  // Inner chest/lapel tunic
  ctx.fillStyle = innerShirt;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-9, shoulderY - 1);
  ctx.lineTo(9, shoulderY - 1);
  ctx.lineTo(7, -1 + breath * 0.3);
  ctx.lineTo(-7, -1 + breath * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Outer left/right overlapping wuxia coat body
  ctx.fillStyle = c.outfit;
  ctx.beginPath();
  ctx.moveTo(-11.5, shoulderY + 2);
  ctx.quadraticCurveTo(-8, shoulderY - 3, -3.5, shoulderY - 2);
  ctx.lineTo(2.5, -2 + breath * 0.3);
  ctx.lineTo(7.5, shoulderY - 2);
  ctx.quadraticCurveTo(11, shoulderY - 1, 11.5, shoulderY + 3);
  ctx.lineTo(8, -2 + breath * 0.3);
  ctx.lineTo(-8.5, -2 + breath * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diagonal shading fold on back side of torso
  ctx.fillStyle = coatDark;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(-11.2, shoulderY + 2);
  ctx.lineTo(-3, shoulderY - 1);
  ctx.lineTo(-5, -2);
  ctx.lineTo(-8.5, -2);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Embroidered metallic collar trim (crossed V-lapel)
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-4, shoulderY - 1.5);
  ctx.lineTo(3.5, -4 + breath * 0.3);
  ctx.moveTo(4.2, shoulderY - 1.5);
  ctx.lineTo(0.8, -8 + breath * 0.3);
  ctx.stroke();

  // Subtle rim highlight along chest shoulder
  ctx.strokeStyle = coatLight;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(5.5, shoulderY - 0.5);
  ctx.lineTo(10, shoulderY + 2);
  ctx.stroke();

  // Split front coat flaps below waist (flowing anime silhouettes!)
  const skirtSway = Math.sin(t * 3.1 + 0.8) * 1.8 + (inp.pose === 'walk' ? legSwing * 0.25 : 0);
  const frontLen = inp.skin.robeStyle === 'celestial' ? 21 : inp.skin.robeStyle === 'martial' ? 15 : 9;
  const frontFlare = inp.skin.robeStyle === 'celestial' ? 13 : 10.5;
  ctx.fillStyle = c.outfit;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(8, -2);
  ctx.quadraticCurveTo(frontFlare + 1, frontLen * 0.6, frontFlare - 1 + skirtSway * 0.5, frontLen);
  ctx.lineTo(2 + skirtSway * 0.3, frontLen - 3.5);
  ctx.lineTo(0, 3);
  ctx.lineTo(-2.5 + skirtSway * 0.5, frontLen - 2);
  ctx.lineTo(-frontFlare + skirtSway * 0.7, frontLen + 1);
  ctx.quadraticCurveTo(-frontFlare - 1, frontLen * 0.55, -8, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold embroidered hem trim along front skirt flap
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-frontFlare + 1 + skirtSway * 0.7, frontLen - 1.2);
  ctx.lineTo(-2.5 + skirtSway * 0.5, frontLen - 4.2);
  ctx.moveTo(2 + skirtSway * 0.3, frontLen - 5.5);
  ctx.lineTo(frontFlare - 2 + skirtSway * 0.5, frontLen - 2.2);
  ctx.stroke();

  // Waist sash + metallic clasp + swinging jade pendant tassel
  ctx.fillStyle = shade(c.scarf, -15);
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw * 0.85;
  ctx.beginPath();
  ctx.roundRect(-8.8, -4.8 + breath * 0.25, 17.6, 4.8, 1.5);
  ctx.fill();
  ctx.stroke();

  // Central gold belt buckle / clasp
  ctx.fillStyle = c.accent;
  ctx.beginPath();
  ctx.roundRect(-1.5, -4.5 + breath * 0.25, 5.2, 4.2, 1);
  ctx.fill();
  ctx.stroke();

  // Hanging jade bead & tassel
  const tasselSway = Math.sin(t * 4.2) * 2.2 + (inp.pose === 'walk' ? -3.5 : 0);
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(1.5, -0.5);
  ctx.quadraticCurveTo(1.5 + tasselSway * 0.4, 5, 1.5 + tasselSway, 11);
  ctx.stroke();
  ctx.fillStyle = '#5EEAD4';
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(1.5 + tasselSway * 0.5, 4.2, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = c.scarf;
  ctx.beginPath();
  ctx.moveTo(1.5 + tasselSway, 9);
  ctx.lineTo(0 + tasselSway * 1.15, 14.5);
  ctx.lineTo(3 + tasselSway * 1.15, 14.5);
  ctx.closePath();
  ctx.fill();

  // Slim neck + collar scarf wrap
  ctx.fillStyle = shade(c.skin, -18);
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw * 0.85;
  ctx.fillRect(-2.6, shoulderY - 6.5, 5.4, 6);
  ctx.strokeRect(-2.6, shoulderY - 6.5, 5.4, 6);

  // Scarf collar knot
  ctx.fillStyle = c.scarf;
  ctx.beginPath();
  ctx.ellipse(0, shoulderY - 1.4, 9.5, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = shade(c.scarf, 28);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, shoulderY - 1.6, 6.5, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // ---- HEAD, ANIME FACE, LAYERED HAIR, HAT ----
  const headY = shoulderY - 15;
  drawHairBack(ctx, 0, headY, inp.skin.hairStyle, c.hair, c.accent, ink, lw, t);

  // Sculpted anime head with tapered chin & soft cheek line
  ctx.fillStyle = c.skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw * 0.92;
  ctx.beginPath();
  ctx.moveTo(-7.8, headY - 3.5);
  ctx.quadraticCurveTo(-8.2, headY + 3.2, -3.5, headY + 7.2);
  ctx.quadraticCurveTo(1.2, headY + 9.4, 4.6, headY + 7.2);
  ctx.quadraticCurveTo(8.5, headY + 3.4, 7.8, headY - 3.5);
  ctx.arc(0, headY - 3.2, 7.9, 0, Math.PI, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft chin/neck cast shadow under hair bangs
  ctx.fillStyle = shade(c.skin, -18);
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(0, headY - 3, 7.4, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Expressive anime eye (front 3/4 view)
  const fierce = inp.pose === 'fight' || inp.pose === 'skill' || inp.pose === 'bite';
  const irisColor = pickIrisColor(c.outfit, c.accent);
  drawAnimeEye(ctx, 3.6, headY + 0.6, 3.8, 3.4, irisColor, c.hair, blink, fierce, false);

  // Subtle nose tick & determined mouth
  ctx.strokeStyle = shade(c.skin, -36);
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(6.3, headY + 3);
  ctx.lineTo(6.8, headY + 3.8);
  ctx.stroke();
  ctx.strokeStyle = '#6E403B';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  if (fierce) {
    ctx.moveTo(2.4, headY + 5.7);
    ctx.lineTo(5.6, headY + 5.3);
  } else {
    ctx.moveTo(2.6, headY + 5.4);
    ctx.quadraticCurveTo(4.2, headY + 6.2, 5.7, headY + 5.2);
  }
  ctx.stroke();

  // Front layered hair bangs + temple side-locks + gloss arc
  drawHairFront(ctx, 0, headY, inp.skin.hairStyle, c.hair, ink, lw);

  // Headgear
  drawWuxiaHat(ctx, 0, headY - 6.8, inp.skin.hatStyle, c.hat, c.accent, c.scarf, ink, lw, t);

  // Optional custom PNG head overlay
  if (inp.customPngImg && inp.customPngMode === 'overlay_head') {
    const hs = 28 * (inp.customPngScale ?? 1);
    ctx.drawImage(inp.customPngImg, -hs / 2 + 1, headY - hs / 2 - 2, hs, hs);
  }

  // ---- FRONT ARM (layered wide martial sleeve + cuff + hand gripping rod) ----
  const frontHandX = inp.pose === 'walk' ? legSwing * 0.65 + 5 : 14.5;
  const frontHandY =
    inp.pose === 'walk' ? -2.5 : shoulderY + 11 + Math.sin(rodAngle) * 5 + frontArmRaise * 9.5;
  drawWuxiaArm(ctx, 6, shoulderY + 2.5, frontHandX, frontHandY, c.outfit, c.accent, c.skin, ink, lw * 0.94, inp.skin.robeStyle !== 'tunic');

  // Exact hand world coords for fishing rod attachment
  const cosL = Math.cos(torsoLean);
  const sinL = Math.sin(torsoLean);
  const localX = frontHandX * cosL - frontHandY * sinL;
  const localY = hipY + frontHandX * sinL + frontHandY * cosL;
  const handWorldX = inp.x + f * s * localX;
  const handWorldY = inp.y + s * localY;

  ctx.restore();
  ctx.restore();

  if (inp.showRod !== false) {
    return drawRodFromHands(ctx, handWorldX, handWorldY, f, s, rodAngle, inp.rodBend ?? 0, inp.rodColor ?? '#E8B14C', c.rodGlow, ink, style, t, inp.rodSpec);
  }
  return { tipX: handWorldX, tipY: handWorldY, handX: handWorldX, handY: handWorldY };
}

function drawTaperedRibbonScarf(
  ctx: CanvasRenderingContext2D,
  nodes: ScarfNode[],
  color: string,
  trimColor: string,
  ink: string,
  lw: number,
  s: number
) {
  if (nodes.length < 2) return;
  const upper: Array<{ x: number; y: number }> = [];
  const lower: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < nodes.length; i++) {
    const p = nodes[i];
    const prev = nodes[Math.max(0, i - 1)];
    const next = nodes[Math.min(nodes.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const t = i / (nodes.length - 1);
    const halfW = (3.8 * (1 - t * 0.45) + (t > 0.7 ? 1.1 : 0)) * s;
    upper.push({ x: p.x + nx * halfW, y: p.y + ny * halfW });
    lower.push({ x: p.x - nx * halfW, y: p.y - ny * halfW });
  }
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw * 0.78;
  ctx.beginPath();
  ctx.moveTo(upper[0].x, upper[0].y);
  for (let i = 1; i < upper.length; i++) ctx.lineTo(upper[i].x, upper[i].y);
  // Subtle swallowtail notch at the very tip
  const last = nodes[nodes.length - 1];
  const prevLast = nodes[nodes.length - 2];
  ctx.lineTo(last.x + (prevLast.x - last.x) * 0.35, last.y + (prevLast.y - last.y) * 0.35);
  for (let i = lower.length - 1; i >= 0; i--) ctx.lineTo(lower[i].x, lower[i].y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Delicate metallic border stripe along middle of silk ribbon
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1.15 * s;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.moveTo(nodes[0].x, nodes[0].y);
  for (let i = 1; i < nodes.length - 1; i++) ctx.lineTo(nodes[i].x, nodes[i].y);
  ctx.stroke();
  ctx.restore();
}

function drawWuxiaLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  swingX: number,
  braceX: number,
  pants: string,
  boot: string,
  trim: string,
  ink: string,
  lw: number
) {
  const footX = hipX + swingX + braceX;
  const footY = -1.5;
  const kneeX = (hipX + footX) * 0.5 + (swingX >= 0 ? 3.2 : 1.2);
  const kneeY = (hipY + footY) * 0.5 + 1;

  // Tapered trousers
  ctx.strokeStyle = ink;
  ctx.lineWidth = 7.4;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(footX, footY - 4);
  ctx.stroke();

  ctx.strokeStyle = pants;
  ctx.lineWidth = 4.6;
  ctx.stroke();

  // Ankle wraps + sleek upturned boot
  ctx.fillStyle = boot;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(footX - 3.6, footY - 7);
  ctx.lineTo(footX + 3.2, footY - 7);
  ctx.lineTo(footX + 4.4, footY - 1.5);
  ctx.quadraticCurveTo(footX + 9.2, footY - 1.8, footX + 7.2, footY + 1.4);
  ctx.lineTo(footX - 3.5, footY + 1.6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Boot collar trim
  ctx.strokeStyle = trim;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(footX - 3.4, footY - 6.8);
  ctx.lineTo(footX + 3.2, footY - 6.8);
  ctx.stroke();
}

function drawWuxiaArm(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  hx: number,
  hy: number,
  sleeveColor: string,
  trimColor: string,
  skin: string,
  ink: string,
  lw: number,
  wideSleeve: boolean
) {
  const elbowX = (sx + hx) * 0.48 - 1.8;
  const elbowY = (sy + hy) * 0.5 + 5.2;

  if (wideSleeve) {
    // Draped flowing wuxia sleeve silhouette
    const dx = hx - elbowX;
    const dy = hy - elbowY;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.fillStyle = sleeveColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(sx - 3, sy - 2.8);
    ctx.quadraticCurveTo(elbowX - 2, elbowY - 3.2, hx - nx * 2.8, hy - ny * 2.8);
    ctx.lineTo(hx + nx * 2.6, hy + ny * 2.6);
    ctx.quadraticCurveTo(elbowX + 1.2, elbowY + 9.5, sx - 2.5, sy + 5.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner sleeve drape shadow
    ctx.fillStyle = shade(sleeveColor, -24);
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY + 1);
    ctx.lineTo(hx + nx * 2.3, hy + ny * 2.3);
    ctx.quadraticCurveTo(elbowX + 1.2, elbowY + 8.5, sx - 2, sy + 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Embroidered cuff trim near wrist
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(hx - nx * 2.6 - (dx / len) * 2.2, hy - ny * 2.6 - (dy / len) * 2.2);
    ctx.lineTo(hx + nx * 2.5 - (dx / len) * 2.2, hy + ny * 2.5 - (dy / len) * 2.2);
    ctx.stroke();
  } else {
    // Sleek fitted tunic sleeve + forearm bracer
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.8;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.strokeStyle = sleeveColor;
    ctx.lineWidth = 4.2;
    ctx.stroke();
    // Bracer wrap
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo((elbowX + hx) * 0.52, (elbowY + hy) * 0.52);
    ctx.lineTo(hx, hy);
    ctx.stroke();
  }

  // Hand gripping rod
  ctx.fillStyle = skin;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw * 0.85;
  ctx.beginPath();
  ctx.arc(hx, hy, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawAnimeEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  iris: string,
  browColor: string,
  blink: boolean,
  fierce: boolean,
  gentle: boolean
) {
  ctx.save();
  if (blink || gentle) {
    ctx.strokeStyle = '#181A24';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    if (gentle && !blink) {
      ctx.arc(x, y + 0.8, w * 0.52, Math.PI * 1.1, Math.PI * 1.9);
    } else {
      ctx.moveTo(x - w * 0.48, y + 0.2);
      ctx.quadraticCurveTo(x, y + 1.1, x + w * 0.48, y + 0.2);
    }
    ctx.stroke();
  } else {
    // Sclera
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    // Iris with subtle vertical gradient
    const ig = ctx.createLinearGradient(x, y - h * 0.4, x, y + h * 0.4);
    ig.addColorStop(0, shade(iris, -36));
    ig.addColorStop(0.6, iris);
    ig.addColorStop(1, shade(iris, 42));
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.ellipse(x + 0.2, y + 0.1, w * 0.34, h * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pupil
    ctx.fillStyle = '#0D111A';
    ctx.beginPath();
    ctx.arc(x + 0.3, y + 0.1, w * 0.17, 0, Math.PI * 2);
    ctx.fill();
    // Upper lash line
    ctx.strokeStyle = '#0D111A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.55, y - h * 0.12);
    ctx.quadraticCurveTo(x, y - h * 0.62, x + w * 0.58, y - h * 0.08);
    ctx.stroke();
    // Crisp specular highlights
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x - w * 0.1, y - h * 0.18, Math.max(0.75, w * 0.16), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w * 0.18, y + h * 0.16, Math.max(0.45, w * 0.08), 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive brow
  ctx.strokeStyle = browColor;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  if (fierce) {
    ctx.moveTo(x - w * 0.55, y - h * 0.92);
    ctx.lineTo(x + w * 0.6, y - h * 0.62);
  } else {
    ctx.moveTo(x - w * 0.5, y - h * 0.85);
    ctx.quadraticCurveTo(x, y - h * 1.15, x + w * 0.52, y - h * 0.82);
  }
  ctx.stroke();
  ctx.restore();
}

function drawHairBack(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hairStyle: CustomSkinConfig['hairStyle'],
  hair: string,
  accent: string,
  ink: string,
  lw: number,
  t: number
) {
  const sway = Math.sin(t * 3.1) * 2.2;
  ctx.fillStyle = shade(hair, -14);
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw * 0.9;
  if (hairStyle === 'long') {
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 5);
    ctx.quadraticCurveTo(x - 16, y + 8, x - 13 + sway, y + 24);
    ctx.lineTo(x - 7 + sway * 0.7, y + 20);
    ctx.lineTo(x - 4 + sway * 0.5, y + 26);
    ctx.quadraticCurveTo(x - 1, y + 10, x - 2, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'ponytail') {
    // High flowing martial ponytail with ribbon tie
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 6);
    ctx.quadraticCurveTo(x - 18, y - 2, x - 21 + sway, y + 12);
    ctx.lineTo(x - 15 + sway * 0.8, y + 9);
    ctx.lineTo(x - 12 + sway * 0.6, y + 16);
    ctx.quadraticCurveTo(x - 8, y + 2, x - 4, y - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x - 7.5, y - 4.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (hairStyle === 'wild') {
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 8);
    ctx.lineTo(x - 16, y - 5 + sway * 0.4);
    ctx.lineTo(x - 11, y + 1);
    ctx.lineTo(x - 17, y + 7 + sway * 0.6);
    ctx.lineTo(x - 9, y + 8);
    ctx.lineTo(x - 12, y + 16 + sway * 0.7);
    ctx.lineTo(x - 3, y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawHairFront(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hairStyle: CustomSkinConfig['hairStyle'],
  hair: string,
  ink: string,
  lw: number
) {
  ctx.fillStyle = hair;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw * 0.85;
  ctx.beginPath();
  ctx.arc(x - 0.5, y - 3.6, 8.8, Math.PI * 0.92, Math.PI * 2.08);
  // Sculpted bangs sweeping across forehead
  ctx.lineTo(x + 8.5, y - 0.6);
  ctx.lineTo(x + 5.6, y - 3.2);
  ctx.lineTo(x + 3.2, y - 0.5);
  ctx.lineTo(x + 0.6, y - 3.6);
  ctx.lineTo(x - 2.6, y + 3.8); // temple framing lock
  ctx.lineTo(x - 5.2, y + 1.2);
  ctx.lineTo(x - 6.8, y + 6.8); // longer back cheek lock
  ctx.quadraticCurveTo(x - 10, y + 2, x - 9, y - 3.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (hairStyle === 'wild') {
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 11);
    ctx.lineTo(x + 2, y - 15.5);
    ctx.lineTo(x + 4, y - 10.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Soft anime hair gloss highlight band
  ctx.strokeStyle = shade(hair, 52);
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x - 0.5, y - 4.2, 6.2, Math.PI * 1.18, Math.PI * 1.72);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawWuxiaHat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hatStyle: CustomSkinConfig['hatStyle'],
  color: string,
  accent: string,
  ribbon: string,
  ink: string,
  lw: number,
  t: number
) {
  if (hatStyle === 'none') return;
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;

  if (hatStyle === 'conical' || hatStyle === 'bamboo_wide') {
    const w = hatStyle === 'bamboo_wide' ? 23 : 17.5;
    const h = hatStyle === 'bamboo_wide' ? 9.5 : 10.5;
    // Soft underside brim shadow
    ctx.fillStyle = shade(color, -45);
    ctx.beginPath();
    ctx.ellipse(x, y + 2.8, w * 0.96, 3.2, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Main curved woven cone
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - w, y + 2.4);
    ctx.quadraticCurveTo(x - w * 0.42, y - h * 0.52, x, y - h);
    ctx.quadraticCurveTo(x + w * 0.42, y - h * 0.52, x + w, y + 2.4);
    ctx.quadraticCurveTo(x, y - 0.5, x - w, y + 2.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Woven slat highlight lines & accent band
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.46, y - h * 0.25);
    ctx.quadraticCurveTo(x, y - h * 0.45, x + w * 0.46, y - h * 0.25);
    ctx.stroke();
    if (hatStyle === 'bamboo_wide') {
      // Fluttering bamboo-hat silk streamer tail
      const sw = Math.sin(t * 4.5) * 3.2;
      ctx.strokeStyle = ribbon;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.85, y + 2);
      ctx.quadraticCurveTo(x - w - 5, y + 10, x - w - 8 + sw, y + 20);
      ctx.stroke();
    }
  } else if (hatStyle === 'crown') {
    // Elegant wuxia jade hairpiece coronet
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 1);
    ctx.lineTo(x - 7.5, y - 7);
    ctx.lineTo(x - 2.5, y - 4);
    ctx.lineTo(x, y - 10);
    ctx.lineTo(x + 2.5, y - 4);
    ctx.lineTo(x + 7.5, y - 7);
    ctx.lineTo(x + 6, y + 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Horizontal hairpin with jade bead
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 11.5, y - 2.2);
    ctx.lineTo(x + 10.5, y - 2.2);
    ctx.stroke();
    ctx.fillStyle = '#5EEAD4';
    ctx.beginPath();
    ctx.arc(x, y - 3.6, 2.0, 0, Math.PI * 2);
    ctx.fill();
  } else if (hatStyle === 'hood') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x - 0.5, y + 1.5, 11.4, Math.PI * 0.82, Math.PI * 2.1);
    ctx.lineTo(x + 8.5, y + 4);
    ctx.quadraticCurveTo(x - 1, y - 4.5, x - 9, y + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(x - 0.5, y + 1.5, 10.6, Math.PI * 1.15, Math.PI * 1.98);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRodFromHands(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  facing: 1 | -1,
  scale: number,
  angle: number,
  bend: number,
  rodColor: string,
  glowColor: string,
  ink: string,
  style: RenderStyleFilter,
  time = 0,
  spec?: RodVisualSpec
): RodTipResult {
  const len = (spec ? 86 + spec.auraTier * 3.5 : 84) * scale;
  const ctrlLen = len * 0.55;
  const ctrlX = hx + facing * Math.cos(angle) * ctrlLen;
  const ctrlY = hy + Math.sin(angle) * ctrlLen + bend * 0.25;
  const tipX = hx + facing * (Math.cos(angle) * len - bend * 0.2);
  const tipY = hy + Math.sin(angle) * len + bend;
  const buttX = hx - facing * Math.cos(angle) * 14 * scale;
  const buttY = hy - Math.sin(angle) * 14 * scale;

  const mainCol = spec?.shaftColor ?? rodColor;
  const trimCol = spec?.trimColor ?? '#F5C45E';
  const auraCol = spec?.auraColor ?? glowColor;
  const gemCol = spec?.gemColor ?? '#FFE9A3';
  const tier = spec?.auraTier ?? 0;
  const shape = spec?.shape ?? 'spine';

  const evalPt = (u: number) => {
    const mu = 1 - u;
    return {
      x: mu * mu * buttX + 2 * mu * u * ctrlX + u * u * tipX,
      y: mu * mu * buttY + 2 * mu * u * ctrlY + u * u * tipY,
    };
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Escalating aura layers based on rodPower tier (0..4)
  if (tier >= 1 && style !== 'retro') {
    const mid = evalPt(0.72);
    const r = (22 + tier * 10) * scale;
    const g = ctx.createRadialGradient(mid.x, mid.y, 2, mid.x, mid.y, r);
    g.addColorStop(0, `${auraCol}${tier >= 3 ? '72' : '44'}`);
    g.addColorStop(0.55, `${auraCol}${tier >= 2 ? '26' : '12'}`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mid.x, mid.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping outer aura ribbon along rod shaft
    ctx.strokeStyle = `${auraCol}${tier >= 3 ? '88' : '48'}`;
    ctx.lineWidth = (7 + tier * 2.5) * scale;
    ctx.beginPath();
    ctx.moveTo(buttX, buttY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();
  }

  // Tier 2+: Orbiting shimmering motes around rod tip
  if (tier >= 2 && style !== 'retro') {
    const count = tier >= 4 ? 6 : tier === 3 ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const ang = time * (2.6 + tier * 0.5) + (i * Math.PI * 2) / count;
      const ox = tipX + Math.cos(ang) * (10 + tier * 3.5) * scale;
      const oy = tipY + Math.sin(ang) * (6 + tier * 2) * scale;
      ctx.fillStyle = i % 2 === 0 ? gemCol : auraCol;
      ctx.beginPath();
      ctx.arc(ox, oy, (2.0 + (tier >= 4 ? 0.9 : 0)) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tier 3+: Rotating arcane ring halo at the rod head
  if (tier >= 3 && style !== 'retro') {
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(time * (tier >= 4 ? 2.4 : 1.4));
    ctx.strokeStyle = tier >= 4 ? trimCol : auraCol;
    ctx.lineWidth = (tier >= 4 ? 2.0 : 1.4) * scale;
    ctx.setLineDash(tier >= 4 ? [5 * scale, 3 * scale] : [4 * scale, 4 * scale]);
    ctx.beginPath();
    ctx.arc(0, 0, (tier >= 4 ? 17 : 12.5) * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Heavy ink outline + main shaft
  ctx.strokeStyle = ink;
  ctx.lineWidth = (5.4 + Math.min(2, tier * 0.45)) * scale;
  ctx.beginPath();
  ctx.moveTo(buttX, buttY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();

  ctx.strokeStyle = mainCol;
  ctx.lineWidth = (3.0 + Math.min(1.6, tier * 0.35)) * scale;
  ctx.stroke();

  // Unique shape details directly along the shaft & tip!
  if (shape === 'bamboo') {
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 2.0 * scale;
    for (const u of [0.35, 0.56, 0.78]) {
      const p = evalPt(u);
      ctx.beginPath();
      ctx.moveTo(p.x - 3 * scale, p.y - 3 * scale);
      ctx.lineTo(p.x + 3 * scale, p.y + 3 * scale);
      ctx.stroke();
    }
  } else if (shape === 'spine' || shape === 'thorn') {
    ctx.fillStyle = trimCol;
    for (const u of [0.45, 0.64, 0.82]) {
      const p = evalPt(u);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - facing * 5 * scale, p.y - 7 * scale);
      ctx.lineTo(p.x + facing * 3 * scale, p.y - 2 * scale);
      ctx.closePath();
      ctx.fill();
    }
  } else if (shape === 'gravity') {
    const p = evalPt(0.76);
    ctx.strokeStyle = auraCol;
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 10 * scale, 4 * scale, angle, 0, Math.PI * 2);
    ctx.stroke();
  } else if (shape === 'starwing' || shape === 'phoenix') {
    const p = evalPt(0.82);
    ctx.fillStyle = shape === 'phoenix' ? '#FB7185' : trimCol;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.0 * scale;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - facing * 11 * scale, p.y - 12 * scale);
    ctx.lineTo(p.x + facing * 2 * scale, p.y - 6 * scale);
    ctx.lineTo(p.x - facing * 7 * scale, p.y + 9 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'dragon') {
    ctx.fillStyle = mainCol;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.moveTo(tipX - facing * 6 * scale, tipY + 4 * scale);
    ctx.quadraticCurveTo(tipX + facing * 4 * scale, tipY - 12 * scale, tipX + facing * 10 * scale, tipY - 2 * scale);
    ctx.lineTo(tipX + facing * 1 * scale, tipY + 5 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'void') {
    ctx.fillStyle = '#E879F9';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2 * scale;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 8 * scale, -0.6, 2.2);
    ctx.arc(tipX - facing * 2.5 * scale, tipY + 1 * scale, 5.5 * scale, 2.2, -0.6, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'frost' || shape === 'crystal') {
    ctx.fillStyle = gemCol;
    ctx.strokeStyle = '#0B3552';
    ctx.lineWidth = 1.1 * scale;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY - 9 * scale);
    ctx.lineTo(tipX + 6 * scale, tipY);
    ctx.lineTo(tipX, tipY + 7 * scale);
    ctx.lineTo(tipX - 6 * scale, tipY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'primordial' || shape === 'celestial') {
    ctx.fillStyle = gemCol;
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.8 * scale;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 5.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (shape === 'anchor') {
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.arc(tipX, tipY + 4 * scale, 6 * scale, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Handle grip trim & ornate reel drum
  ctx.fillStyle = spec?.shaftDark ?? '#334155';
  ctx.strokeStyle = trimCol;
  ctx.lineWidth = 1.6 * scale;
  ctx.beginPath();
  ctx.arc(hx + facing * 6 * scale, hy + 5 * scale, 5.2 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gemCol;
  ctx.beginPath();
  ctx.arc(hx + facing * 6 * scale, hy + 5 * scale, 2.1 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return { tipX, tipY, handX: hx, handY: hy };
}

/** Draw sleek anime / wuxia articulated NPCs along the wooden pier. */
export function drawNpcSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  kind: 'sage' | 'mira' | 'netter' | 'rodsmith',
  accent: string,
  highlighted: boolean,
  merchant?: IslandRodMerchant
) {
  const phase = kind === 'mira' ? 1.3 : kind === 'netter' ? 2.6 : 0;
  const bob = Math.sin(time * 2.1 + phase) * 1.3;
  const blink = isBlinking(time, phase + 1.1);
  const ink = '#0B131D';
  const lw = 1.65;

  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft golden aura when player stands near NPC
  if (highlighted) {
    const g = ctx.createRadialGradient(0, -40, 8, 0, -40, 52);
    g.addColorStop(0, 'rgba(232,177,76,0.48)');
    g.addColorStop(1, 'rgba(232,177,76,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -40, 52, 0, Math.PI * 2);
    ctx.fill();
  }

  // Contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 17, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'sage') {
    // ---- SAGE EU: Immortal silver-haired elder in layered jade & ivory hanfu ----
    const sway = Math.sin(time * 2.4) * 2.2;
    // Boots peeking beneath layered hem
    drawSimpleBoot(ctx, -6, 0, '#1D2932', '#E8B14C', ink, lw);
    drawSimpleBoot(ctx, 5, 0, '#1D2932', '#E8B14C', ink, lw);

    // Back silver hair drape
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-7, -56 + bob);
    ctx.quadraticCurveTo(-15 + sway * 0.4, -36 + bob, -13 + sway, -18 + bob);
    ctx.lineTo(13 - sway * 0.3, -18 + bob);
    ctx.quadraticCurveTo(14, -38 + bob, 7, -56 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner ivory hanfu skirt
    ctx.fillStyle = '#EEF3F4';
    ctx.beginPath();
    ctx.moveTo(-8, -32 + bob);
    ctx.lineTo(8, -32 + bob);
    ctx.lineTo(13, -3);
    ctx.lineTo(-13, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Layered deep teal-jade outer coat panels with fold shading
    ctx.fillStyle = '#1E4C59';
    ctx.beginPath();
    ctx.moveTo(-13, -46 + bob);
    ctx.quadraticCurveTo(-9, -51 + bob, -3.5, -50 + bob);
    ctx.lineTo(3.5, -50 + bob);
    ctx.quadraticCurveTo(9, -51 + bob, 13, -46 + bob);
    ctx.lineTo(16 + sway * 0.3, -4);
    ctx.lineTo(4.5, -7);
    ctx.lineTo(3, -30 + bob);
    ctx.lineTo(-3, -30 + bob);
    ctx.lineTo(-4.5, -7);
    ctx.lineTo(-16 + sway * 0.3, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold embroidered collar & front edges
    ctx.strokeStyle = '#E8C16F';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-4, -49 + bob);
    ctx.lineTo(2, -31 + bob);
    ctx.moveTo(4, -49 + bob);
    ctx.lineTo(-1, -39 + bob);
    ctx.moveTo(-15 + sway * 0.3, -6.5);
    ctx.lineTo(-4.5, -9.2);
    ctx.moveTo(4.5, -9.2);
    ctx.lineTo(15 + sway * 0.3, -6.5);
    ctx.stroke();

    // Waist sash + jade token
    ctx.fillStyle = '#12313B';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.85;
    ctx.beginPath();
    ctx.roundRect(-9.5, -33 + bob, 19, 5, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5EEAD4';
    ctx.beginPath();
    ctx.roundRect(-2.5, -33.5 + bob, 5, 6, 1.2);
    ctx.fill();
    ctx.stroke();

    // Left wide cloud sleeve (calm tucked hand)
    drawWuxiaArm(ctx, -11, -45 + bob, -8, -32 + bob, '#245866', '#E8C16F', '#F3DAC2', ink, lw * 0.9, true);
    // Right wide cloud sleeve gripping bamboo Taiji staff
    drawWuxiaArm(ctx, 11, -45 + bob, 18, -34 + bob, '#245866', '#E8C16F', '#F3DAC2', ink, lw * 0.9, true);

    // Ornate bamboo-jade Taiji staff + floating spirit orb
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(19, 0);
    ctx.lineTo(18, -62 + bob);
    ctx.stroke();
    ctx.strokeStyle = '#9C7346';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    // Floating orb glow
    const orbY = -68 + bob + Math.sin(time * 3.5) * 2.2;
    const og = ctx.createRadialGradient(18, orbY, 1, 18, orbY, 12);
    og.addColorStop(0, '#FFFFFF');
    og.addColorStop(0.35, accent);
    og.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(18, orbY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(18, orbY, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck + serene elder face
    ctx.fillStyle = '#EBCBA9';
    ctx.strokeStyle = ink;
    ctx.fillRect(-2.6, -54 + bob, 5.2, 5.5);
    ctx.fillStyle = '#F6DCC0';
    ctx.beginPath();
    ctx.moveTo(-7.2, -62 + bob);
    ctx.quadraticCurveTo(-7.5, -55 + bob, 0, -51.5 + bob);
    ctx.quadraticCurveTo(7.5, -55 + bob, 7.2, -62 + bob);
    ctx.arc(0, -62 + bob, 7.2, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wise narrowed anime eyes & white eyebrows
    drawAnimeEye(ctx, -2.8, -59 + bob, 3.0, 2.4, '#38BDF8', '#E2E8F0', blink, false, true);
    drawAnimeEye(ctx, 2.9, -59 + bob, 3.0, 2.4, '#38BDF8', '#E2E8F0', blink, false, true);

    // Sleek sculpted mustache & long flowing silver beard
    ctx.fillStyle = '#E6ECF2';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, -55 + bob);
    ctx.quadraticCurveTo(0, -53 + bob, 4, -55 + bob);
    ctx.lineTo(2.4, -39 + bob);
    ctx.lineTo(0, -34 + bob);
    ctx.lineTo(-2.4, -39 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted silver hair + golden Daoist crown
    drawHairFront(ctx, 0, -59 + bob, 'long', '#E2E8F0', ink, lw * 0.85);
    drawWuxiaHat(ctx, 0, -67 + bob, 'crown', '#E8C16F', '#E8C16F', accent, ink, lw * 0.85, time);
  } else if (kind === 'mira') {
    // ---- MIRA: Lively anime shopkeeper maiden in crimson & ivory silk tunic ----
    const sway = Math.sin(time * 2.8) * 1.8;
    // Silk slippers peeking out
    drawSimpleBoot(ctx, -4.8, 0, '#5B1F29', '#F0C76B', ink, lw * 0.9);
    drawSimpleBoot(ctx, 4.8, 0, '#5B1F29', '#F0C76B', ink, lw * 0.9);

    // Flowing pleated ivory-and-gold skirt
    ctx.fillStyle = '#F6ECE0';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-8, -31 + bob);
    ctx.lineTo(8, -31 + bob);
    ctx.quadraticCurveTo(14, -14, 15 + sway * 0.4, -3);
    ctx.lineTo(-15 + sway * 0.4, -3);
    ctx.quadraticCurveTo(-14, -14, -8, -31 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft skirt pleat shadows
    ctx.strokeStyle = '#DEC8B0';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-4, -29 + bob);
    ctx.lineTo(-7 + sway * 0.3, -4);
    ctx.moveTo(4, -29 + bob);
    ctx.lineTo(7 + sway * 0.3, -4);
    ctx.stroke();

    // Crimson silk overskirt sash panel with gold hem
    ctx.fillStyle = '#9E2A3C';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.9;
    ctx.beginPath();
    ctx.moveTo(-5, -30 + bob);
    ctx.lineTo(5, -30 + bob);
    ctx.lineTo(6.5 + sway * 0.3, -8);
    ctx.lineTo(0 + sway * 0.3, -5);
    ctx.lineTo(-6.5 + sway * 0.3, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#F0C76B';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-6 + sway * 0.3, -9.2);
    ctx.lineTo(0 + sway * 0.3, -6.5);
    ctx.lineTo(6 + sway * 0.3, -9.2);
    ctx.stroke();

    // Fitted crimson & ivory eastern bodice
    ctx.fillStyle = '#9E2A3C';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-10.5, -44 + bob);
    ctx.quadraticCurveTo(-6, -48 + bob, 0, -47 + bob);
    ctx.quadraticCurveTo(6, -48 + bob, 10.5, -44 + bob);
    ctx.lineTo(8, -30 + bob);
    ctx.lineTo(-8, -30 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crossed ivory inner collar trim
    ctx.strokeStyle = '#FFF5E6';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-3.5, -46.5 + bob);
    ctx.lineTo(2, -32 + bob);
    ctx.moveTo(3.5, -46.5 + bob);
    ctx.lineTo(-1, -39 + bob);
    ctx.stroke();

    // Golden silk waist ribbon + dangling bow tails
    ctx.fillStyle = '#E8B14C';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.85;
    ctx.beginPath();
    ctx.roundRect(-8.8, -32.2 + bob, 17.6, 4.4, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#E8B14C';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-1.5, -28 + bob);
    ctx.quadraticCurveTo(-5, -20, -6.5 + sway, -13);
    ctx.moveTo(1.5, -28 + bob);
    ctx.quadraticCurveTo(5, -20, 6.5 + sway, -14);
    ctx.stroke();

    // Left arm with ivory wide cuff holding open merchant scroll
    drawWuxiaArm(ctx, -9.5, -43 + bob, -11, -31 + bob, '#F6ECE0', '#E8B14C', '#FDE3CF', ink, lw * 0.88, true);
    // Right arm holding ledger open forward
    drawWuxiaArm(ctx, 9.5, -43 + bob, 14, -33 + bob, '#F6ECE0', '#E8B14C', '#FDE3CF', ink, lw * 0.88, true);

    // Open parchment ledger scroll
    ctx.fillStyle = '#F7E7C4';
    ctx.strokeStyle = '#5C3A22';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(7, -37 + bob, 11, 8, 1.2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#8C6239';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(9, -34.5 + bob);
    ctx.lineTo(15.5, -34.5 + bob);
    ctx.moveTo(9, -32 + bob);
    ctx.lineTo(14.5, -32 + bob);
    ctx.stroke();

    // Neck + sweet anime face
    ctx.fillStyle = '#F4D4BD';
    ctx.fillRect(-2.4, -52 + bob, 4.8, 5.5);
    ctx.fillStyle = '#FCE2CE';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.9;
    ctx.beginPath();
    ctx.moveTo(-7.2, -59 + bob);
    ctx.quadraticCurveTo(-7.4, -52 + bob, 0, -49.5 + bob);
    ctx.quadraticCurveTo(7.4, -52 + bob, 7.2, -59 + bob);
    ctx.arc(0, -59 + bob, 7.2, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft blush cheeks
    ctx.fillStyle = 'rgba(235,112,112,0.34)';
    ctx.beginPath();
    ctx.ellipse(-4.3, -53.8 + bob, 1.8, 1.0, 0, 0, Math.PI * 2);
    ctx.ellipse(4.3, -53.8 + bob, 1.8, 1.0, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sparkling amber anime eyes + friendly smile
    drawAnimeEye(ctx, -3.0, -56.2 + bob, 3.3, 3.2, '#D97706', '#4A251D', blink, false, false);
    drawAnimeEye(ctx, 3.0, -56.2 + bob, 3.3, 3.2, '#D97706', '#4A251D', blink, false, false);
    ctx.strokeStyle = '#9D4648';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, -52.8 + bob, 1.9, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Chestnut hair bun + golden hairpin + flowing side-locks
    ctx.fillStyle = '#4E2A24';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.85;
    // Back bun
    ctx.beginPath();
    ctx.arc(-6, -65.5 + bob, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hairpin with pearl tassel
    ctx.strokeStyle = '#F0C76B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12.5, -62 + bob);
    ctx.lineTo(1, -68 + bob);
    ctx.stroke();
    ctx.fillStyle = '#FFF7EB';
    ctx.beginPath();
    ctx.arc(-12.5, -59.2 + bob + sway * 0.4, 1.6, 0, Math.PI * 2);
    ctx.fill();
    drawHairFront(ctx, 0, -57 + bob, 'short', '#593029', ink, lw * 0.85);
  } else if (kind === 'netter') {
    // ---- OLD NETTER: Rugged veteran fisherman in layered indigo vest + straw hat ----
    drawWuxiaLeg(ctx, -4.8, -24, 0, -1, '#263440', '#1E1A16', '#B89158', ink, lw * 0.9);
    drawWuxiaLeg(ctx, 4.8, -24, 0, 1, '#2B3B48', '#1E1A16', '#B89158', ink, lw * 0.9);

    // Cream rolled-sleeve linen shirt torso
    ctx.fillStyle = '#E5D8C1';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-11.5, -45 + bob);
    ctx.lineTo(11.5, -45 + bob);
    ctx.lineTo(9.5, -24 + bob);
    ctx.lineTo(-9.5, -24 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Open sleeveless indigo haori vest over shirt
    ctx.fillStyle = '#254257';
    ctx.beginPath();
    ctx.moveTo(-12, -45 + bob);
    ctx.lineTo(-3, -45 + bob);
    ctx.lineTo(-2.5, -21 + bob);
    ctx.lineTo(-12.5, -21 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, -45 + bob);
    ctx.lineTo(3, -45 + bob);
    ctx.lineTo(2.5, -21 + bob);
    ctx.lineTo(12.5, -21 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick crimson-ochre sash + gourd flask at hip
    ctx.fillStyle = '#8F3E2E';
    ctx.beginPath();
    ctx.roundRect(-10.2, -28 + bob, 20.4, 5.2, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C99653';
    ctx.beginPath();
    ctx.arc(-9.5, -21 + bob, 4.0, 0, Math.PI * 2);
    ctx.arc(-9.5, -26 + bob, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sturdy forearms with rolled cuffs & wrist wraps
    drawWuxiaArm(ctx, -11.5, -43 + bob, -13, -30 + bob, '#E5D8C1', '#8F3E2E', '#DFB691', ink, lw * 0.9, false);
    drawWuxiaArm(ctx, 11.5, -43 + bob, 14, -31 + bob, '#E5D8C1', '#8F3E2E', '#DFB691', ink, lw * 0.9, false);

    // Finely cross-hatched coiled fishing net slung on shoulder/hip
    ctx.fillStyle = '#CBB692';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.85;
    ctx.beginPath();
    ctx.ellipse(14.5, -27 + bob, 7.5, 9.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#6E5A3E';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(9, -32 + bob);
    ctx.lineTo(20, -23 + bob);
    ctx.moveTo(9, -23 + bob);
    ctx.lineTo(20, -32 + bob);
    ctx.moveTo(14.5, -36 + bob);
    ctx.lineTo(14.5, -18 + bob);
    ctx.stroke();

    // Red-ochre neckerchief
    ctx.fillStyle = '#B84435';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.8;
    ctx.beginPath();
    ctx.ellipse(0, -45.5 + bob, 9.2, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck + grizzled warm veteran face
    ctx.fillStyle = '#D1A57E';
    ctx.fillRect(-3.0, -52 + bob, 6, 6);
    ctx.fillStyle = '#E5BE99';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.9;
    ctx.beginPath();
    ctx.moveTo(-7.6, -59 + bob);
    ctx.quadraticCurveTo(-7.6, -51.5 + bob, 0, -49.5 + bob);
    ctx.quadraticCurveTo(7.6, -51.5 + bob, 7.6, -59 + bob);
    ctx.arc(0, -59 + bob, 7.6, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Friendly crinkled eyes + bushy salt-and-pepper brows & mustache
    drawAnimeEye(ctx, -2.9, -56.2 + bob, 3.0, 2.5, '#334155', '#CBD5E1', blink, false, false);
    drawAnimeEye(ctx, 2.9, -56.2 + bob, 3.0, 2.5, '#334155', '#CBD5E1', blink, false, false);
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(-4.8, -52.5 + bob);
    ctx.quadraticCurveTo(0, -54.8 + bob, 4.8, -52.5 + bob);
    ctx.quadraticCurveTo(0, -50.8 + bob, -4.8, -52.5 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Broad weathered woven bamboo fisherman hat
    drawWuxiaHat(ctx, 0, -64 + bob, 'bamboo_wide', '#C99B5E', '#8F3E2E', '#8F3E2E', ink, lw, time);
  } else {
    // ---- RODSMITH: Master island rod-merchant carrying 3 glowing rods on back ----
    const robeCol = merchant?.robeColor ?? '#5B3A24';
    const trimCol = merchant?.trimColor ?? '#F5C45E';
    const hatCol = merchant?.hatColor ?? '#7A4A28';
    const hairCol = merchant?.hairColor ?? '#2A1E1A';
    const rodGlow = merchant?.accentColor ?? accent;
    const sway = Math.sin(time * 2.6 + 0.7) * 1.6;

    // Quiver-style artisan rack displaying 3 ascending rods behind shoulders
    ctx.save();
    ctx.translate(-3, -36 + bob);
    const rackRods = [
      { ang: -0.36, col: '#B59B78', len: 42, aura: false },
      { ang: -0.22, col: '#E8C16F', len: 48, aura: false },
      { ang: -0.08, col: rodGlow, len: 55, aura: true },
    ];
    for (const rr of rackRods) {
      const tx = Math.sin(rr.ang) * rr.len;
      const ty = -Math.cos(rr.ang) * rr.len;
      if (rr.aura) {
        const rg = ctx.createRadialGradient(tx, ty, 1, tx, ty, 13);
        rg.addColorStop(0, `${rodGlow}AA`);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(tx, ty, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.strokeStyle = rr.col;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = rr.aura ? '#FFF6D1' : trimCol;
      ctx.beginPath();
      ctx.arc(tx, ty, rr.aura ? 2.6 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Leather rack strap case
    ctx.fillStyle = '#3D2618';
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-8, 0, 11, 20, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Strong artisan stance boots
    drawWuxiaLeg(ctx, -4.8, -24, 0, -1, '#2B221D', '#1E1511', trimCol, ink, lw * 0.9);
    drawWuxiaLeg(ctx, 4.8, -24, 0, 1, '#342922', '#1E1511', trimCol, ink, lw * 0.9);

    // Layered artisan apron-coat
    ctx.fillStyle = robeCol;
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-12, -45 + bob);
    ctx.quadraticCurveTo(-7, -49 + bob, 0, -48 + bob);
    ctx.quadraticCurveTo(7, -49 + bob, 12, -45 + bob);
    ctx.lineTo(13 + sway * 0.25, -8);
    ctx.lineTo(4, -10);
    ctx.lineTo(0, -24 + bob);
    ctx.lineTo(-4, -10);
    ctx.lineTo(-13 + sway * 0.25, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold blacksmith trim & diagonal strap
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-10, -45 + bob);
    ctx.lineTo(8, -27 + bob);
    ctx.moveTo(-12 + sway * 0.25, -10.5);
    ctx.lineTo(-4.5, -12.5);
    ctx.moveTo(4.5, -12.5);
    ctx.lineTo(12 + sway * 0.25, -10.5);
    ctx.stroke();

    // Waist belt + golden buckle
    ctx.fillStyle = '#3B2314';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.85;
    ctx.beginPath();
    ctx.roundRect(-10.5, -30 + bob, 21, 5.4, 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = trimCol;
    ctx.beginPath();
    ctx.roundRect(-3.4, -30.5 + bob, 6.8, 6.4, 1.2);
    ctx.fill();
    ctx.stroke();

    // Arms with wrapped bracers; right hand holds a polished golden test rod upright
    drawWuxiaArm(ctx, -11.5, -43 + bob, -13, -31 + bob, shade(robeCol, 14), trimCol, '#EAC39E', ink, lw * 0.9, false);
    drawWuxiaArm(ctx, 11.5, -43 + bob, 16, -32 + bob, shade(robeCol, 14), trimCol, '#EAC39E', ink, lw * 0.9, false);

    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(16, -12 + bob);
    ctx.lineTo(20, -64 + bob);
    ctx.stroke();
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = rodGlow;
    ctx.beginPath();
    ctx.arc(20, -64 + bob, 3.0, 0, Math.PI * 2);
    ctx.fill();

    // Neck + confident anime artisan face
    ctx.fillStyle = '#D9B18C';
    ctx.fillRect(-2.8, -52 + bob, 5.6, 5.6);
    ctx.fillStyle = '#F0CAA5';
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 0.9;
    ctx.beginPath();
    ctx.moveTo(-7.4, -59.5 + bob);
    ctx.quadraticCurveTo(-7.5, -52 + bob, 0, -49.5 + bob);
    ctx.quadraticCurveTo(7.5, -52 + bob, 7.4, -59.5 + bob);
    ctx.arc(0, -59.5 + bob, 7.4, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Determined golden-brown eyes + warm grin
    drawAnimeEye(ctx, -2.9, -56.5 + bob, 3.2, 2.7, rodGlow, hairCol, blink, false, false);
    drawAnimeEye(ctx, 2.9, -56.5 + bob, 3.2, 2.7, rodGlow, hairCol, blink, false, false);
    ctx.strokeStyle = '#7A4A36';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(0, -53 + bob, 2.2, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Swept bangs + master's wide ornate hat
    drawHairFront(ctx, 0, -58 + bob, 'wild', hairCol, ink, lw * 0.85);
    drawWuxiaHat(ctx, 0, -65.5 + bob, 'conical', hatCol, trimCol, rodGlow, ink, lw, time);
  }

  // Crisp warm gold nameplate above NPC
  const label =
    kind === 'sage'
      ? 'Sage EU'
      : kind === 'mira'
      ? 'Mira · Shop'
      : kind === 'rodsmith'
      ? `${merchant?.name ?? 'Thợ Cần'} · Cần`
      : 'Old Netter';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(label).width + 14;
  ctx.fillStyle = highlighted ? 'rgba(66,44,22,0.95)' : 'rgba(38,26,16,0.82)';
  ctx.beginPath();
  ctx.roundRect(-tw / 2, -92 + bob, tw, 18, 9);
  ctx.fill();
  ctx.strokeStyle = highlighted ? 'rgba(255,228,148,0.95)' : 'rgba(218,176,92,0.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = highlighted ? '#FFF0B8' : '#F6E8C9';
  ctx.fillText(label, 0, -79.5 + bob);

  ctx.restore();
}

/**
 * Framed close-up anime/wuxia portrait for the bottom RPG NPC dialogue box.
 * Features live breathing, periodic blinking, and talking mouth synced to `isTalking`.
 */
export function drawNpcPortrait(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  kind: 'sage' | 'mira' | 'netter' | 'rodsmith',
  accent: string,
  isTalking: boolean,
  merchant?: IslandRodMerchant
) {
  ctx.clearRect(0, 0, width, height);

  // Atmospheric radial backdrop matching NPC personality
  const bg = ctx.createRadialGradient(width * 0.5, height * 0.42, 6, width * 0.5, height * 0.5, width * 0.68);
  if (kind === 'sage') {
    bg.addColorStop(0, '#2B6270');
    bg.addColorStop(1, '#122229');
  } else if (kind === 'mira') {
    bg.addColorStop(0, '#853344');
    bg.addColorStop(1, '#2B1117');
  } else if (kind === 'rodsmith') {
    bg.addColorStop(0, shade(merchant?.robeColor ?? '#6E4526', 28));
    bg.addColorStop(1, '#21140C');
  } else {
    bg.addColorStop(0, '#3C5E6F');
    bg.addColorStop(1, '#152129');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const bob = Math.sin(time * 2.5) * 1.6;
  const blink = isBlinking(time, kind === 'mira' ? 1.7 : kind === 'netter' ? 2.9 : kind === 'rodsmith' ? 2.1 : 0.4);
  const mouthOpen = isTalking ? 0.25 + Math.abs(Math.sin(time * 22)) * 0.75 : 0;
  const ink = '#0B131D';

  ctx.save();
  ctx.translate(width * 0.5, height * 0.88 + bob);
  const sc = Math.min(width, height) / 96;
  ctx.scale(sc, sc);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'sage') {
    // Silver hair behind shoulders
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-22, -46);
    ctx.quadraticCurveTo(-30, -14, -28, 18);
    ctx.lineTo(28, 18);
    ctx.quadraticCurveTo(30, -14, 22, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Layered jade-and-ivory shoulders
    ctx.fillStyle = '#1E4C59';
    ctx.beginPath();
    ctx.moveTo(-40, 22);
    ctx.quadraticCurveTo(-34, -14, -14, -20);
    ctx.lineTo(14, -20);
    ctx.quadraticCurveTo(34, -14, 40, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#EEF3F4';
    ctx.beginPath();
    ctx.moveTo(-10, -20);
    ctx.lineTo(10, -20);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#E8C16F';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-12, -20);
    ctx.lineTo(5, 16);
    ctx.moveTo(12, -20);
    ctx.lineTo(-4, -3);
    ctx.stroke();

    // Neck + sculpted face
    ctx.fillStyle = '#EBCBA9';
    ctx.fillRect(-7, -30, 14, 14);
    ctx.fillStyle = '#F6DCC0';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, -52);
    ctx.quadraticCurveTo(-19, -30, 0, -22);
    ctx.quadraticCurveTo(19, -30, 18, -52);
    ctx.arc(0, -52, 18, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wise eyes + white eyebrows
    drawAnimeEye(ctx, -7.2, -45, 7.6, 5.8, '#38BDF8', '#E2E8F0', blink, false, !isTalking);
    drawAnimeEye(ctx, 7.2, -45, 7.6, 5.8, '#38BDF8', '#E2E8F0', blink, false, !isTalking);

    // Talking mouth inside mustache & beard
    if (mouthOpen > 0.1) {
      ctx.fillStyle = '#6B2F2F';
      ctx.beginPath();
      ctx.ellipse(0, -33.5, 4.2, 1.5 + mouthOpen * 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#E8EEF3';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -36);
    ctx.quadraticCurveTo(0, -32, 10, -36);
    ctx.lineTo(7, -8);
    ctx.lineTo(0, 2);
    ctx.lineTo(-7, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Silver swept hair + Daoist golden crown
    ctx.save();
    ctx.scale(2.15, 2.15);
    drawHairFront(ctx, 0, -20.5, 'long', '#E2E8F0', ink, 1.0);
    drawWuxiaHat(ctx, 0, -28.5, 'crown', '#E8C16F', '#E8C16F', accent, ink, 1.0, time);
    ctx.restore();
  } else if (kind === 'mira') {
    // Back hair bun + pearl tassel
    ctx.fillStyle = '#4A251F';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-18, -64, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#F0C76B';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-32, -55);
    ctx.lineTo(2, -70);
    ctx.stroke();
    ctx.fillStyle = '#FFF5E6';
    ctx.beginPath();
    ctx.arc(-32, -48 + Math.sin(time * 3.6) * 1.4, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Crimson & ivory merchant bodice shoulders
    ctx.fillStyle = '#9E2A3C';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-38, 22);
    ctx.quadraticCurveTo(-30, -14, -14, -20);
    ctx.lineTo(14, -20);
    ctx.quadraticCurveTo(30, -14, 38, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#FFF3E0';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-10, -20);
    ctx.lineTo(5, 16);
    ctx.moveTo(10, -20);
    ctx.lineTo(-4, -3);
    ctx.stroke();

    // Neck + cute anime face
    ctx.fillStyle = '#F2D2BB';
    ctx.fillRect(-6, -29, 12, 13);
    ctx.fillStyle = '#FCE2CE';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-17.5, -50);
    ctx.quadraticCurveTo(-18, -30, 0, -22);
    ctx.quadraticCurveTo(18, -30, 17.5, -50);
    ctx.arc(0, -50, 17.5, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm blush cheeks
    ctx.fillStyle = 'rgba(235,105,105,0.38)';
    ctx.beginPath();
    ctx.ellipse(-10.5, -36, 4.6, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(10.5, -36, 4.6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Big lively amber anime eyes
    drawAnimeEye(ctx, -7.2, -43.5, 8.6, 8.4, '#D97706', '#4A251D', blink, false, false);
    drawAnimeEye(ctx, 7.2, -43.5, 8.6, 8.4, '#D97706', '#4A251D', blink, false, false);

    // Friendly talking mouth
    if (mouthOpen > 0.1) {
      ctx.fillStyle = '#9D3B42';
      ctx.beginPath();
      ctx.ellipse(0, -30.5, 4.6, 1.8 + mouthOpen * 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2.6, -32.2 - mouthOpen * 1.4, 5.2, 1.6);
    } else {
      ctx.strokeStyle = '#9D4648';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -33.2, 4.5, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Chestnut bangs
    ctx.save();
    ctx.scale(2.15, 2.15);
    drawHairFront(ctx, 0, -19.8, 'short', '#593029', ink, 1.0);
    ctx.restore();
  } else if (kind === 'netter') {
    // Old Netter portrait — rugged indigo vest over cream shirt + neckerchief + straw hat
    ctx.fillStyle = '#E5D8C1';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-40, 22);
    ctx.quadraticCurveTo(-34, -14, -16, -20);
    ctx.lineTo(16, -20);
    ctx.quadraticCurveTo(34, -14, 40, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#254257';
    ctx.beginPath();
    ctx.moveTo(-40, 22);
    ctx.quadraticCurveTo(-34, -14, -16, -20);
    ctx.lineTo(-8, -20);
    ctx.lineTo(-7, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(40, 22);
    ctx.quadraticCurveTo(34, -14, 16, -20);
    ctx.lineTo(8, -20);
    ctx.lineTo(7, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red-ochre neckerchief
    ctx.fillStyle = '#B84435';
    ctx.beginPath();
    ctx.ellipse(0, -19, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck + sturdy tanned veteran face
    ctx.fillStyle = '#D1A57E';
    ctx.fillRect(-7.5, -30, 15, 13);
    ctx.fillStyle = '#E5BE99';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18.5, -50);
    ctx.quadraticCurveTo(-19, -29, 0, -21);
    ctx.quadraticCurveTo(19, -29, 18.5, -50);
    ctx.arc(0, -50, 18.5, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyes & thick graying brows
    drawAnimeEye(ctx, -7.2, -43, 7.2, 6.2, '#334155', '#CBD5E1', blink, false, false);
    drawAnimeEye(ctx, 7.2, -43, 7.2, 6.2, '#334155', '#CBD5E1', blink, false, false);

    // Talking mouth under thick mustache
    if (mouthOpen > 0.1) {
      ctx.fillStyle = '#6B2F2F';
      ctx.beginPath();
      ctx.ellipse(0, -30.5, 4.8, 1.8 + mouthOpen * 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#6B4232';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, -30.5);
      ctx.quadraticCurveTo(0, -28.5, 5, -30.5);
      ctx.stroke();
    }
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-12, -33.5);
    ctx.quadraticCurveTo(0, -39, 12, -33.5);
    ctx.quadraticCurveTo(0, -30, -12, -33.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iconic wide woven straw hat
    ctx.save();
    ctx.scale(1.82, 1.82);
    drawWuxiaHat(ctx, 0, -31.5, 'bamboo_wide', '#C99B5E', '#8F3E2E', '#8F3E2E', ink, 1.15, time);
    ctx.restore();
  } else {
    // Rodsmith portrait — artisan coat, glowing 3-rod rack behind shoulder, confident grin
    const robeCol = merchant?.robeColor ?? '#5B3A24';
    const trimCol = merchant?.trimColor ?? '#F5C45E';
    const hatCol = merchant?.hatColor ?? '#7A4A28';
    const hairCol = merchant?.hairColor ?? '#2A1E1A';
    const rodGlow = merchant?.accentColor ?? accent;

    // 3 rods peeking behind back shoulder
    const tips = [
      { x: -34, y: -68, col: '#B59B78', glow: false },
      { x: -24, y: -74, col: '#E8C16F', glow: false },
      { x: -12, y: -80, col: rodGlow, glow: true },
    ];
    for (const tp of tips) {
      if (tp.glow) {
        const g = ctx.createRadialGradient(tp.x, tp.y, 1, tp.x, tp.y, 16);
        g.addColorStop(0, `${rodGlow}BB`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = ink;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(tp.x, tp.y);
      ctx.stroke();
      ctx.strokeStyle = tp.col;
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }

    // Layered artisan shoulders
    ctx.fillStyle = robeCol;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-40, 22);
    ctx.quadraticCurveTo(-34, -14, -15, -20);
    ctx.lineTo(15, -20);
    ctx.quadraticCurveTo(34, -14, 40, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Diagonal golden leather strap & collar trim
    ctx.strokeStyle = trimCol;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-18, -19);
    ctx.lineTo(16, 18);
    ctx.stroke();

    // Neck + sculpted face
    ctx.fillStyle = '#D9B18C';
    ctx.fillRect(-7, -30, 14, 14);
    ctx.fillStyle = '#F0CAA5';
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, -50);
    ctx.quadraticCurveTo(-18.5, -29, 0, -21);
    ctx.quadraticCurveTo(18.5, -29, 18, -50);
    ctx.arc(0, -50, 18, 0, Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bright determined artisan eyes
    drawAnimeEye(ctx, -7.2, -43, 8.2, 7.2, rodGlow, hairCol, blink, false, false);
    drawAnimeEye(ctx, 7.2, -43, 8.2, 7.2, rodGlow, hairCol, blink, false, false);

    // Talking mouth / warm smile
    if (mouthOpen > 0.1) {
      ctx.fillStyle = '#843832';
      ctx.beginPath();
      ctx.ellipse(0, -30.5, 4.8, 1.8 + mouthOpen * 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-2.6, -32.2 - mouthOpen * 1.4, 5.2, 1.6);
    } else {
      ctx.strokeStyle = '#7A4A36';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, -33.2, 5.0, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    // Swept bangs + artisan hat
    ctx.save();
    ctx.scale(2.02, 2.02);
    drawHairFront(ctx, 0, -20.5, 'wild', hairCol, ink, 1.0);
    drawWuxiaHat(ctx, 0, -29.2, 'conical', hatCol, trimCol, rodGlow, ink, 1.05, time);
    ctx.restore();
  }

  ctx.restore();
}

function drawSimpleBoot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  boot: string,
  trim: string,
  ink: string,
  lw: number
) {
  ctx.fillStyle = boot;
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.ellipse(x, y - 1.5, 5.2, 3.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = trim;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 3, y - 3.6);
  ctx.lineTo(x + 3, y - 3.6);
  ctx.stroke();
}

function pickIrisColor(outfit: string, accent: string): string {
  if (accent && accent.startsWith('#')) {
    return shade(accent, -10);
  }
  return outfit;
}

function isBlinking(time: number, offset: number): boolean {
  const cycle = (time + offset) % 4.3;
  return cycle > 4.14;
}

function shade(hex: string, amt: number): string {
  if (!hex.startsWith('#') || hex.length !== 7) return hex;
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (num & 255) + amt));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
