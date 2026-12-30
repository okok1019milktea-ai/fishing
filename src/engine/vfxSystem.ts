export type SkillVfxKind =
  | 'slash'
  | 'lightning'
  | 'vortex'
  | 'flame_pillar'
  | 'frost_shatter'
  | 'lotus_seal'
  | 'shockwave';

export interface ActiveSkillVfx {
  id: number;
  kind: SkillVfxKind;
  x: number;
  y: number;
  color: string;
  secondary: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

export function classifySkillVfx(school: string, isSecretOrHeavy: boolean): SkillVfxKind {
  const s = school.toLowerCase();
  if (isSecretOrHeavy || s === 'light' || s === 'astral' || s === 'time' || s === 'spirit') return 'lotus_seal';
  if (s === 'lightning') return 'lightning';
  if (s === 'water' || s === 'void') return 'vortex';
  if (s === 'fire' || s === 'blood') return 'flame_pillar';
  if (s === 'ice') return 'frost_shatter';
  if (s === 'metal' || s === 'wind' || s === 'dark') return 'slash';
  return 'shockwave';
}

export function drawSkillVfx(ctx: CanvasRenderingContext2D, vfx: ActiveSkillVfx) {
  const p = 1 - Math.max(0, vfx.life / vfx.maxLife); // 0 -> 1
  const alpha = Math.sin((1 - p) * Math.PI * 0.85);
  ctx.save();
  ctx.translate(vfx.x, vfx.y);
  ctx.scale(vfx.scale, vfx.scale);
  ctx.globalAlpha = Math.max(0, alpha);

  if (vfx.kind === 'slash') {
    // Sweeping triple crescent qi arcs
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(-0.6 + i * 0.45 + p * 0.35);
      ctx.strokeStyle = i === 1 ? '#FFFFFF' : vfx.color;
      ctx.lineWidth = (1 - p) * (10 - i * 2.5);
      ctx.beginPath();
      ctx.arc(0, 0, 56 + p * 48 + i * 14, -1.1, 1.1);
      ctx.stroke();
      ctx.restore();
    }
  } else if (vfx.kind === 'lightning') {
    // Jagged descending celestial bolt + ground flash
    ctx.strokeStyle = '#FFFFFF';
    ctx.shadowColor = vfx.color;
    ctx.shadowBlur = 18;
    ctx.lineWidth = (1 - p) * 9 + 2;
    ctx.beginPath();
    ctx.moveTo(0, -240);
    for (let i = 1; i <= 7; i++) {
      const jy = -240 + i * 35;
      const jx = (Math.sin(i * 19 + vfx.id) * 28) * (1 - i / 8);
      ctx.lineTo(jx, jy);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = vfx.color;
    ctx.lineWidth = 4 * (1 - p);
    ctx.beginPath();
    ctx.ellipse(0, 12, 34 + p * 84, 12 + p * 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (vfx.kind === 'vortex') {
    // Swirling tidal maelstrom rings
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = i % 2 === 0 ? vfx.color : '#FFFFFF';
      ctx.lineWidth = 5 * (1 - p) + 1;
      const r = 24 + i * 18 + p * 38;
      const start = p * 9 + i * 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.45, 0, start, start + Math.PI * 1.25);
      ctx.stroke();
    }
  } else if (vfx.kind === 'flame_pillar') {
    // Roaring vertical fire column
    const w = (1 - p * 0.4) * 68;
    const h = 210 * Math.min(1, p * 3);
    const g = ctx.createLinearGradient(0, 30, 0, -h);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.25, '#FFE278');
    g.addColorStop(0.65, vfx.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-w * 0.65, 32);
    ctx.quadraticCurveTo(-w * 0.3, -h * 0.6, 0, -h);
    ctx.quadraticCurveTo(w * 0.3, -h * 0.6, w * 0.65, 32);
    ctx.closePath();
    ctx.fill();
  } else if (vfx.kind === 'frost_shatter') {
    // Exploding ice crystal shards
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI * 2) / 8 + p * 0.25;
      const dist = 20 + p * 86;
      ctx.save();
      ctx.translate(Math.cos(ang) * dist, Math.sin(ang) * dist * 0.72);
      ctx.rotate(ang);
      ctx.fillStyle = i % 2 === 0 ? '#E0F7FF' : vfx.color;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(0, -6);
      ctx.lineTo(18, 0);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (vfx.kind === 'lotus_seal') {
    // Mythic rotating Taiji / golden lotus formation
    ctx.rotate(p * 2.2);
    const r = 46 + p * 54;
    ctx.strokeStyle = vfx.color;
    ctx.lineWidth = 4 * (1 - p * 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      ctx.strokeStyle = i % 2 === 0 ? '#FFF2B8' : vfx.secondary;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(r * 0.58, 0, r * 0.34, r * 0.14, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Expanding shockwave ring
    ctx.strokeStyle = vfx.color;
    ctx.lineWidth = 9 * (1 - p) + 1;
    ctx.beginPath();
    ctx.arc(0, 0, 18 + p * 110, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3 * (1 - p);
    ctx.beginPath();
    ctx.arc(0, 0, 12 + p * 84, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawWaterRipples(ctx: CanvasRenderingContext2D, ripples: WaterRipple[]) {
  ctx.save();
  for (const r of ripples) {
    ctx.globalAlpha = Math.max(0, r.alpha);
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
