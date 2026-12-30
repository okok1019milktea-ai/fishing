import { getIslandMerchant } from '../data/islandRodMerchants';
import type { RodVisualSpec } from '../data/islandRodMerchants';
import {
  ActiveEncounter,
  CustomSkinConfig,
  FishingPhase,
  FloatingNumber,
  Particle,
  RoomPeerState,
} from '../types/game';
import {
  AnglerPose,
  ScarfNode,
  drawArticulatedAngler,
  drawNpcSprite,
} from './characterRig';
import { drawDetailedFish } from './fishArt';
import { IslandTheme } from './themes';
import { ActiveSkillVfx, WaterRipple, drawSkillVfx, drawWaterRipples } from './vfxSystem';

export const WORLD_WIDTH = 1600;
export const PIER_MIN_X = 90;
export const PIER_END_X = 900;

export const PIER_NPCS: Array<{ id: 'sage' | 'mira' | 'netter' | 'rodsmith'; x: number; modal: 'sage' | 'inventory' | 'quests' | 'island_rods' }> = [
  { id: 'sage', x: 185, modal: 'sage' },
  { id: 'mira', x: 360, modal: 'inventory' },
  { id: 'netter', x: 535, modal: 'quests' },
  { id: 'rodsmith', x: 715, modal: 'island_rods' },
];

export interface RenderState {
  time: number;
  islandId: string;
  islandName: string;
  theme: IslandTheme;
  phase: FishingPhase;
  tension: number;
  isReeling: boolean;
  playerX: number;
  facing: 1 | -1;
  walkCycle: number;
  pose: AnglerPose;
  cameraX: number;
  rodBend: number;
  nearNpcId: 'sage' | 'mira' | 'netter' | 'rodsmith' | null;
  playerImmunityTimer: number;
  dodgeFlashTimer: number;
  shakeAmount: number;
  rodColor: string;
  rodSpec?: RodVisualSpec;
  playerName: string;
  playerSkin: CustomSkinConfig;
  customPngImg: HTMLImageElement | null;
  scarfNodes: ScarfNode[];
  bobberProgress: number;
  bobberDip: number;
  breachHeight: number;
  encounter: ActiveEncounter | null;
  remotePeers: RoomPeerState[];
  particles: Particle[];
  floatingNumbers: FloatingNumber[];
  skillVfxs: ActiveSkillVfx[];
  ripples: WaterRipple[];
  reducedMotion: boolean;
  graphicsQuality: 'low' | 'medium' | 'high';
}

interface AmbientDrop {
  x: number;
  y: number;
  speed: number;
  size: number;
}

const WEATHER_DROPS: AmbientDrop[] = Array.from({ length: 90 }, () => ({
  x: Math.random(),
  y: Math.random(),
  speed: 0.16 + Math.random() * 0.45,
  size: 1.2 + Math.random() * 2.5,
}));

const SWIMMERS = Array.from({ length: 8 }, (_, i) => ({
  x: i * 0.13,
  y: 0.14 + (i % 4) * 0.17,
  dir: i % 2 === 0 ? 1 : -1,
  speed: 0.018 + (i % 3) * 0.01,
  size: 15 + (i % 3) * 11,
}));

export function renderGameWorld(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  s: RenderState
) {
  ctx.save();

  if (!s.reducedMotion && s.shakeAmount > 0.2) {
    const sx = (Math.random() - 0.5) * s.shakeAmount;
    const sy = (Math.random() - 0.5) * s.shakeAmount;
    ctx.translate(sx, sy);
  }

  const horizonY = height * 0.55;
  const dockY = horizonY - height * 0.012;
  const th = s.theme;
  const style = s.playerSkin.renderStyle ?? 'cel';
  const camX = s.cameraX;

  // 1. SKY GRADIENT (watercolor-soft atmospheric blend)
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyGrad.addColorStop(0, th.skyTop);
  skyGrad.addColorStop(0.55, th.skyMid);
  skyGrad.addColorStop(1, th.skyHorizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, horizonY + 4);

  // Soft watercolor horizontal mist washes
  if (style === 'watercolor' || s.graphicsQuality !== 'low') {
    ctx.fillStyle = 'rgba(255,244,220,0.06)';
    ctx.beginPath();
    ctx.ellipse(width * 0.35, horizonY * 0.72, width * 0.42, 48, 0, 0, Math.PI * 2);
    ctx.ellipse(width * 0.72, horizonY * 0.58, width * 0.36, 40, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stars / Celestial glow
  if (th.weather === 'Starlight' || th.landmark === 'abyss' || th.landmark === 'primordial' || th.landmark === 'celestial') {
    const count = s.graphicsQuality === 'low' ? 28 : 70;
    for (let i = 0; i < count; i++) {
      const px = (((i * 197.3 - camX * 0.06) % width) + width) % width;
      const py = (((i * 91.7) % 1000) / 1000) * horizonY * 0.85;
      const tw = s.reducedMotion ? 0.7 : 0.4 + 0.6 * Math.sin(s.time * 2.2 + i);
      ctx.fillStyle = `rgba(255,248,225,${tw * 0.8})`;
      ctx.fillRect(px, py, i % 4 === 0 ? 2.5 : 1.5, i % 4 === 0 ? 2.5 : 1.5);
    }
  }

  // Sun / Moon disc with soft parallax
  const sunX = width * 0.7 - camX * 0.08;
  const sunY = horizonY * 0.42;
  const sunR = Math.min(width, height) * 0.095;
  const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 3.6);
  glow.addColorStop(0, th.sunGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = th.sunColor;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 0.68, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds (parallax)
  if (s.graphicsQuality !== 'low') {
    ctx.fillStyle = 'rgba(255,250,240,0.09)';
    for (let i = 0; i < 5; i++) {
      const cx = (((i * width * 0.28 + s.time * (7 + i * 2.5) - camX * 0.14) % (width + 280)) + (width + 280)) % (width + 280) - 140;
      const cy = horizonY * (0.18 + (i % 3) * 0.16);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 78 + i * 16, 17 + (i % 2) * 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. PARALLAX MOUNTAINS & ISLAND LANDMARKS
  drawParallaxMountains(ctx, width, horizonY, th.farMtn, 0.24, 1.3, camX * 0.18);
  drawLandmarks(ctx, width, horizonY, th, s.time, camX * 0.3);
  drawParallaxMountains(ctx, width, horizonY, th.midMtn, 0.12, 2.8, camX * 0.34);

  // 3. WATER OCEAN
  const waterGrad = ctx.createLinearGradient(0, horizonY, 0, height);
  waterGrad.addColorStop(0, th.waterTop);
  waterGrad.addColorStop(1, th.waterDeep);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // Reflection shimmer bands
  for (let i = 0; i < 10; i++) {
    const ry = horizonY + 8 + i * ((height - horizonY) * 0.068);
    const rw = sunR * (1.25 - i * 0.05) + Math.sin(s.time * 2.2 + i * 1.3) * 20;
    ctx.fillStyle = `rgba(255,232,175,${0.14 - i * 0.011})`;
    ctx.fillRect(sunX - rw * 0.5, ry, rw, 3 + i * 0.4);
  }

  // Ambient swimming silhouettes in world water
  ctx.fillStyle = 'rgba(0,18,28,0.28)';
  for (const sw of SWIMMERS) {
    const px = (((sw.x + (s.reducedMotion ? 0 : s.time * sw.speed * sw.dir)) % 1) + 1) % 1;
    const fx = 280 + px * (WORLD_WIDTH - 300) - camX;
    const fy = horizonY + 26 + sw.y * (height - horizonY - 40);
    if (fx < -80 || fx > width + 80) continue;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(sw.dir, 1);
    ctx.beginPath();
    ctx.ellipse(0, 0, sw.size, sw.size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-sw.size * 0.8, 0);
    ctx.lineTo(-sw.size * 1.38, -sw.size * 0.42);
    ctx.lineTo(-sw.size * 1.38, sw.size * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Animated wave crests
  ctx.strokeStyle = th.foam;
  for (let row = 0; row < 5; row++) {
    const wy = horizonY + 6 + row * ((height - horizonY) * 0.16);
    ctx.globalAlpha = 0.24 - row * 0.032;
    ctx.lineWidth = row === 0 ? 2.2 : 1.3;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 24) {
      const wx = x + camX;
      const y = wy + Math.sin(wx * 0.017 + s.time * (1.2 + row * 0.18) + row) * (3.5 + row * 0.65);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // ====== WORLD SPACE (camera translated) ======
  ctx.save();
  ctx.translate(-camX, 0);

  // 4. EXPANDED WOODEN PIER + PROPS + REEDS
  drawWidePier(ctx, dockY, height, th, s.time);

  // 5. WATER RIPPLES (world coordinates)
  drawWaterRipples(ctx, s.ripples);

  // 6. ARTICULATED NPCS ALONG THE PIER (including per-island Rod Merchant!)
  const merchant = getIslandMerchant(s.islandId);
  for (const npc of PIER_NPCS) {
    drawNpcSprite(
      ctx,
      npc.x,
      dockY - 10,
      s.time,
      npc.id,
      npc.id === 'rodsmith' ? merchant.accentColor : th.accent,
      s.nearNpcId === npc.id,
      npc.id === 'rodsmith' ? merchant : undefined
    );
  }

  // 7. REMOTE PEERJS PLAYERS
  for (const peer of s.remotePeers) {
    if (peer.islandId !== s.islandId) continue;
    const rx = Math.max(PIER_MIN_X, Math.min(PIER_END_X - 20, peer.x > 1 ? peer.x : 560));
    drawArticulatedAngler(ctx, {
      x: rx,
      y: dockY - 10,
      facing: peer.facing ?? 1,
      time: s.time,
      walkCycle: peer.moving ? s.time * 8 : 0,
      pose: peer.fishingPhase === 'REEL_COMBAT' ? 'fight' : peer.moving ? 'walk' : 'idle',
      tension: 35,
      scale: 0.92,
      name: peer.displayName,
      skin: {
        hatStyle: peer.skinSummary?.hatStyle ?? 'conical',
        hairStyle: peer.skinSummary?.hairStyle ?? 'short',
        robeStyle: peer.skinSummary?.robeStyle ?? 'tunic',
        auraEnabled: false,
        renderStyle: style,
        colors: {
          skin: peer.skinSummary?.skin ?? '#EED4B5',
          hair: peer.skinSummary?.hair ?? '#1E293B',
          outfit: peer.skinSummary?.outfit ?? '#3C6A85',
          accent: peer.skinSummary?.accent ?? '#E8B14C',
          hat: peer.skinSummary?.hat ?? '#B89158',
          scarf: peer.skinSummary?.scarf ?? '#60A5FA',
          aura: '#60A5FA',
          rodGlow: '#93C5FD',
        },
      },
      rodColor: '#CBD5E1',
      rodBend: peer.fishingPhase === 'REEL_COMBAT' ? 18 : 2,
    });
  }

  // 8. LOCAL ARTICULATED PLAYER
  if (s.playerImmunityTimer > 0 || s.dodgeFlashTimer > 0) {
    ctx.save();
    ctx.strokeStyle = '#7CEFD0';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(s.playerX, dockY - 46, 46 + Math.sin(s.time * 22) * 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const rodTip = drawArticulatedAngler(ctx, {
    x: s.playerX,
    y: dockY - 10,
    facing: s.facing,
    time: s.time,
    walkCycle: s.walkCycle,
    pose: s.pose,
    tension: s.tension,
    scale: 1.06,
    name: s.playerName,
    skin: s.playerSkin,
    rodColor: s.rodColor,
    rodBend: s.rodBend,
    rodSpec: s.rodSpec,
    scarfNodes: s.scarfNodes,
    customPngImg: s.customPngImg,
    customPngMode: s.playerSkin.customPngMode,
    customPngScale: s.playerSkin.customPngScale,
  });

  // 9. FISHING LINE, BOBBER, DETAILED FISH / BOSS
  const castDist = 250 + Math.max(0, (s.playerX - PIER_MIN_X) * 0.25);
  const targetX = Math.min(WORLD_WIDTH - 120, Math.max(PIER_END_X + 120, s.playerX + s.facing * castDist));
  const targetY = horizonY + (height - horizonY) * 0.42;

  if (s.phase === 'CASTING' || s.phase === 'WAITING_FOR_BITE' || s.phase === 'BITE') {
    const p = s.phase === 'CASTING' ? s.bobberProgress : 1;
    const bx = rodTip.tipX + (targetX - rodTip.tipX) * p;
    const arcLift = s.phase === 'CASTING' ? Math.sin(p * Math.PI) * 145 : 0;
    const by = rodTip.tipY + (targetY - rodTip.tipY) * p - arcLift + s.bobberDip * 18 + Math.sin(s.time * 4) * 3;

    // Multi-segment catenary fishing line
    drawPhysicsLine(ctx, rodTip.tipX, rodTip.tipY, bx, by, s.phase === 'BITE' ? 75 : 22, s.time, s.reducedMotion);

    // Bobber
    ctx.fillStyle = '#E05A47';
    ctx.beginPath();
    ctx.arc(bx, by, 7.5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#F8F4EC';
    ctx.beginPath();
    ctx.arc(bx, by, 7.5, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#0B1620';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (s.phase === 'BITE') {
      const pop = 1 + Math.sin(s.time * 22) * 0.16;
      ctx.save();
      ctx.translate(bx, by - 42);
      ctx.scale(pop, pop);
      ctx.font = '700 36px "Fraunces", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#140B03';
      ctx.lineWidth = 5;
      ctx.strokeText('!', 0, 0);
      ctx.fillStyle = '#FFE285';
      ctx.fillText('!', 0, 0);
      ctx.restore();
    }
  }

  // Active Fish or Boss Encounter with breaching physics!
  if (s.encounter && s.phase !== 'IDLE' && s.phase !== 'CASTING' && s.phase !== 'WAITING_FOR_BITE' && s.phase !== 'BITE') {
    const enc = s.encounter;
    const isBoss = enc.kind === 'boss';
    const fightOsc = s.reducedMotion ? 0 : Math.sin(s.time * (isBoss ? 3.4 : 6.2)) * (isBoss ? 18 : 14);
    const fx = targetX + (s.isReeling ? -28 : 22) + fightOsc;
    const fy = targetY - s.breachHeight - (isBoss ? 18 : 4) + Math.cos(s.time * 3) * 10;

    // Tension-driven multi-segment vibrating physics line
    drawPhysicsLine(ctx, rodTip.tipX, rodTip.tipY, fx - (isBoss ? 48 : 28), fy, s.tension, s.time, s.reducedMotion);

    // Boss Telegraph Danger Zone
    if (isBoss && (s.phase === 'BOSS_TELEGRAPH' || s.phase === 'BOSS_ATTACK')) {
      const progress = s.phase === 'BOSS_ATTACK' ? 1 : Math.max(0, 1 - enc.telegraphTimer / Math.max(0.1, enc.telegraphDuration));
      drawBossTelegraph(ctx, s.playerX, dockY - 34, fx, fy, enc.telegraphShape, progress, s.phase === 'BOSS_ATTACK');
    }

    drawDetailedFish(ctx, fx, fy, {
      name: enc.name,
      element: enc.element,
      rarity: enc.rarity,
      weightKgStr: enc.weightKgStr,
      isBoss,
      hitFlash: enc.hitFlashTimer > 0,
      stunned: enc.stunTimer > 0,
      invulnerable: enc.invulnerable,
      time: s.time,
      renderStyle: style,
    });
  }

  // 10. MULTI-STAGE SKILL VFX (world space)
  for (const vfx of s.skillVfxs) {
    drawSkillVfx(ctx, vfx);
  }

  // 11. IMPACT & WATER DROPLET PARTICLES
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, p.alpha * (p.life / p.maxLife));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 12. FLOATING DAMAGE / STATUS NUMBERS
  ctx.textAlign = 'center';
  for (const fn of s.floatingNumbers) {
    const a = Math.max(0, fn.life / fn.maxLife);
    ctx.globalAlpha = a;
    ctx.font = `700 ${fn.size}px "JetBrains Mono", monospace`;
    ctx.strokeStyle = 'rgba(7,16,24,0.9)';
    ctx.lineWidth = 4;
    ctx.strokeText(fn.text, fn.x, fn.y);
    ctx.fillStyle = fn.color;
    ctx.fillText(fn.text, fn.x, fn.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore(); // end world space

  // 13. SCREEN-SPACE WEATHER & STYLE FILTER
  if (th.weather !== 'Clear') {
    drawWeather(ctx, width, height, th.weather, s.time, s.graphicsQuality);
  }
  if (style === 'retro') {
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let y = 0; y < height; y += 4) {
      ctx.fillRect(0, y, width, 1);
    }
  } else if (style === 'watercolor') {
    const vig = ctx.createRadialGradient(width * 0.5, height * 0.5, Math.min(width, height) * 0.3, width * 0.5, height * 0.5, Math.max(width, height) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(18,16,12,0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}

/** Multi-segment catenary fishing line with real tension sag & high-tension string vibration */
function drawPhysicsLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tension: number,
  time: number,
  reducedMotion: boolean
) {
  const sag = Math.max(2, (1 - Math.min(100, tension) / 100) * 58);
  const vibAmp = tension > 68 && !reducedMotion ? ((tension - 68) / 32) * 5.2 : 0;
  const color = tension > 90 ? '#FF5945' : tension > 70 ? '#F2B14B' : '#CCF8EF';

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = tension > 82 ? 2.6 : 1.9;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  const steps = 12;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const cat = Math.sin(t * Math.PI) * sag;
    const vib = vibAmp > 0 ? Math.sin(t * Math.PI) * Math.sin(time * 52 + i * 2) * vibAmp : 0;
    const py = y1 + (y2 - y1) * t + cat + vib;
    ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function drawWidePier(
  ctx: CanvasRenderingContext2D,
  dockY: number,
  height: number,
  th: IslandTheme,
  time: number
) {
  // Shore embankment on far left
  ctx.fillStyle = th.midMtn;
  ctx.beginPath();
  ctx.moveTo(0, dockY - 35);
  ctx.quadraticCurveTo(90, dockY - 22, 170, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  // Swaying shoreline reeds
  ctx.strokeStyle = '#2B5B4A';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const rx = 32 + i * 18;
    const sway = Math.sin(time * 2.1 + i) * 6;
    ctx.beginPath();
    ctx.moveTo(rx, dockY - 4);
    ctx.quadraticCurveTo(rx + sway * 0.5, dockY - 34, rx + sway, dockY - 56 - (i % 2) * 14);
    ctx.stroke();
  }

  // Heavy support pilings
  for (let px = 110; px <= PIER_END_X; px += 120) {
    ctx.fillStyle = th.dockDark;
    ctx.fillRect(px - 9, dockY - 2, 18, height - dockY + 20);
    // Rope wrapping
    ctx.fillStyle = '#B89A6D';
    ctx.fillRect(px - 10, dockY + 12, 20, 4);
    // Water foam at piling base
    ctx.fillStyle = 'rgba(210,248,245,0.28)';
    ctx.fillRect(px - 15 + Math.sin(time * 3 + px) * 2, dockY + 34, 30, 4);
  }

  // Wooden deck railing posts & rope
  ctx.strokeStyle = '#A8895E';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let px = 110; px <= PIER_END_X - 90; px += 110) {
    ctx.fillStyle = th.dockDark;
    ctx.fillRect(px - 4, dockY - 36, 8, 28);
    if (px < PIER_END_X - 110) {
      ctx.moveTo(px, dockY - 28);
      ctx.quadraticCurveTo(px + 55, dockY - 20, px + 110, dockY - 28);
    }
  }
  ctx.stroke();

  // Crates & tackle barrels props
  drawCrate(ctx, 290, dockY - 28, th.dockWood, th.dockDark);
  drawCrate(ctx, 515, dockY - 28, th.dockWood, th.dockDark);
  drawCrate(ctx, 710, dockY - 28, th.dockWood, th.dockDark);

  // Main timber plank deck
  ctx.fillStyle = th.dockWood;
  ctx.fillRect(0, dockY - 12, PIER_END_X + 18, 18);
  ctx.fillStyle = th.dockDark;
  ctx.fillRect(0, dockY + 4, PIER_END_X + 18, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.32)';
  ctx.lineWidth = 1.6;
  for (let x = 14; x < PIER_END_X + 12; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, dockY - 12);
    ctx.lineTo(x, dockY + 4);
    ctx.stroke();
  }

  // Warm swaying lanterns along pier
  const lanternXs = [155, 365, 565, PIER_END_X - 6];
  for (const lx of lanternXs) {
    const ly = dockY - 64;
    ctx.strokeStyle = th.dockDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx, dockY - 12);
    ctx.lineTo(lx, ly);
    ctx.lineTo(lx + 12, ly);
    ctx.stroke();

    const sway = Math.sin(time * 2.2 + lx * 0.02) * 3;
    const lg = ctx.createRadialGradient(lx + 12 + sway, ly + 10, 2, lx + 12 + sway, ly + 10, 56);
    lg.addColorStop(0, 'rgba(255,214,125,0.6)');
    lg.addColorStop(1, 'rgba(255,214,125,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx + 12 + sway, ly + 10, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFE39C';
    ctx.fillRect(lx + 8 + sway, ly + 5, 8, 11);
    ctx.fillStyle = '#332012';
    ctx.fillRect(lx + 7 + sway, ly + 4, 10, 2);
  }
}

function drawCrate(ctx: CanvasRenderingContext2D, x: number, y: number, wood: string, dark: string) {
  ctx.fillStyle = wood;
  ctx.strokeStyle = '#0B1620';
  ctx.lineWidth = 1.6;
  ctx.fillRect(x, y, 22, 18);
  ctx.strokeRect(x, y, 22, 18);
  ctx.fillStyle = dark;
  ctx.fillRect(x, y + 7, 22, 3);
}

function drawParallaxMountains(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  color: string,
  heightFactor: number,
  seed: number,
  offsetX: number
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 2);
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const wx = i + offsetX * 0.008;
    const h =
      (Math.sin(wx * 0.9 + seed) * 0.5 + 0.5) * horizonY * heightFactor +
      (Math.cos(wx * 2.1 + seed * 2) * 0.5 + 0.5) * horizonY * heightFactor * 0.35;
    ctx.lineTo(x, horizonY - h);
  }
  ctx.lineTo(width, horizonY + 2);
  ctx.closePath();
  ctx.fill();
}

function drawLandmarks(
  ctx: CanvasRenderingContext2D,
  width: number,
  horizonY: number,
  th: IslandTheme,
  time: number,
  offsetX: number
) {
  ctx.save();
  const base = width * 0.45 - offsetX * 0.4;
  if (th.landmark === 'bamboo') {
    ctx.strokeStyle = '#183B2E';
    for (let i = 0; i < 11; i++) {
      const bx = ((i * 58 + 30 - offsetX * 0.5) % (width + 80));
      const bh = 86 + (i % 3) * 42;
      ctx.lineWidth = 5 + (i % 2) * 2;
      ctx.beginPath();
      ctx.moveTo(bx, horizonY);
      ctx.quadraticCurveTo(bx + Math.sin(time + i) * 7, horizonY - bh * 0.5, bx + 5, horizonY - bh);
      ctx.stroke();
    }
  } else if (th.landmark === 'vermilion' || th.landmark === 'palace') {
    ctx.fillStyle = th.landmark === 'vermilion' ? '#8A251D' : '#1B5E5B';
    ctx.fillRect(base - 42, horizonY - 78, 9, 78);
    ctx.fillRect(base + 34, horizonY - 78, 9, 78);
    ctx.fillRect(base - 60, horizonY - 82, 120, 11);
    ctx.fillRect(base - 52, horizonY - 62, 104, 7);
  } else if (th.landmark === 'palms') {
    const px = width * 0.22 - offsetX * 0.4;
    ctx.strokeStyle = '#2B2218';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(px, horizonY);
    ctx.quadraticCurveTo(px - 18, horizonY - 64, px - 6, horizonY - 108);
    ctx.stroke();
    ctx.fillStyle = '#164236';
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.ellipse(px - 6 + Math.cos(k * 1.25) * 28, horizonY - 108 + Math.sin(k * 1.25) * 11, 28, 7.5, k * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBossTelegraph(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  shape: ActiveEncounter['telegraphShape'],
  progress: number,
  isAttacking: boolean
) {
  ctx.save();
  const baseColor = isAttacking ? 'rgba(235,72,56,0.52)' : `rgba(245,158,66,${0.18 + progress * 0.28})`;
  const borderColor = isAttacking ? '#FF6B57' : '#FBBF24';

  ctx.fillStyle = baseColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = isAttacking ? 4 : 2.5;

  if (shape === 'line_pierce') {
    const h = 36 + progress * 16;
    ctx.fillRect(ax - 36, ay - h / 2, bx - ax + 60, h);
    ctx.strokeRect(ax - 36, ay - h / 2, bx - ax + 60, h);
  } else if (shape === 'ring_pulse') {
    const r = 45 + progress * 130;
    ctx.beginPath();
    ctx.arc(ax, ay, Math.min(r, 120), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    const r = 58 + (isAttacking ? 18 : 0);
    ctx.beginPath();
    ctx.arc(ax, ay, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!isAttacking) {
      ctx.strokeStyle = '#FFF0B8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ax, ay, r * (1 - progress * 0.65), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWeather(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  weather: IslandTheme['weather'],
  time: number,
  quality: 'low' | 'medium' | 'high'
) {
  const count = quality === 'low' ? 30 : quality === 'medium' ? 56 : WEATHER_DROPS.length;
  ctx.save();
  if (weather === 'Rain' || weather === 'Storm') {
    ctx.strokeStyle = weather === 'Storm' ? 'rgba(200,225,245,0.45)' : 'rgba(190,230,245,0.34)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < count; i++) {
      const d = WEATHER_DROPS[i];
      const x = (((d.x - time * 0.12) % 1) + 1) % 1 * width;
      const y = ((d.y + time * d.speed * 1.45) % 1) * height;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 8, y + 18);
      ctx.stroke();
    }
  } else if (weather === 'Snow') {
    ctx.fillStyle = 'rgba(240,250,255,0.68)';
    for (let i = 0; i < count; i++) {
      const d = WEATHER_DROPS[i];
      const x = (((d.x + Math.sin(time + i) * 0.03) % 1) + 1) % 1 * width;
      const y = ((d.y + time * d.speed * 0.25) % 1) * height;
      ctx.beginPath();
      ctx.arc(x, y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'Embers') {
    ctx.fillStyle = 'rgba(255,155,70,0.72)';
    for (let i = 0; i < count * 0.65; i++) {
      const d = WEATHER_DROPS[i];
      const x = (((d.x + Math.sin(time * 1.5 + i) * 0.04) % 1) + 1) % 1 * width;
      const y = (1 - ((d.y + time * d.speed * 0.35) % 1)) * height;
      ctx.beginPath();
      ctx.arc(x, y, d.size * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'Fog') {
    const fg = ctx.createLinearGradient(0, height * 0.35, 0, height * 0.72);
    fg.addColorStop(0, 'rgba(205,220,215,0)');
    fg.addColorStop(0.5, 'rgba(205,220,215,0.16)');
    fg.addColorStop(1, 'rgba(205,220,215,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(0, height * 0.35, width, height * 0.37);
  }
  ctx.restore();
}
