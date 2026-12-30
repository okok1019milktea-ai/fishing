import { RotateCcw, Upload, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { RENDER_STYLES, SKIN_PRESETS, createDefaultSkin } from '../data/skins';
import { AnglerPose, drawArticulatedAngler } from '../engine/characterRig';
import { CustomSkinConfig, Locale } from '../types/game';
import { ModalShell } from './ModalShell';

interface SkinStudioModalProps {
  skin: CustomSkinConfig;
  playerName: string;
  locale: Locale;
  onChange: (next: CustomSkinConfig) => void;
  onClose: () => void;
}

export function SkinStudioModal({ skin, playerName, locale, onChange, onClose }: SkinStudioModalProps) {
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [pose, setPose] = useState<AnglerPose>('idle');
  const [pngImg, setPngImg] = useState<HTMLImageElement | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (!skin.customPngDataUrl) {
      setPngImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => setPngImg(img);
    img.src = skin.customPngDataUrl;
  }, [skin.customPngDataUrl]);

  // Live animated preview canvas
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const render = (now: number) => {
      const c = previewRef.current;
      if (c) {
        const ctx = c.getContext('2d');
        if (ctx) {
          const w = c.width;
          const h = c.height;
          ctx.clearRect(0, 0, w, h);
          const bg = ctx.createLinearGradient(0, 0, 0, h);
          bg.addColorStop(0, '#0F2E42');
          bg.addColorStop(0.75, '#1D5263');
          bg.addColorStop(1, '#091E2A');
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);
          // Wood plank platform
          ctx.fillStyle = '#7D573A';
          ctx.fillRect(0, h - 38, w, 14);
          ctx.fillStyle = '#4D3320';
          ctx.fillRect(0, h - 24, w, 24);

          const t = (now - t0) / 1000;
          drawArticulatedAngler(ctx, {
            x: w * 0.44,
            y: h - 38,
            facing: 1,
            time: t,
            walkCycle: pose === 'walk' ? t * 8 : 0,
            pose,
            tension: pose === 'fight' ? 78 : 15,
            scale: 1.55,
            name: playerName,
            skin,
            rodColor: skin.colors.rodGlow,
            rodBend: pose === 'fight' ? 32 : pose === 'cast_whip' ? 14 : 4,
            customPngImg: pngImg,
            customPngMode: skin.customPngMode,
            customPngScale: skin.customPngScale,
          });
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [skin, playerName, pose, pngImg]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError(locale === 'vi' ? 'Vui lòng chọn file ảnh PNG/WebP/JPG.' : 'Please choose a PNG/WebP/JPG image.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Safely downscale to max 256px height to keep local save tiny and crisp
        const maxH = 256;
        const scale = Math.min(1, maxH / Math.max(1, img.naturalHeight));
        const off = document.createElement('canvas');
        off.width = Math.max(16, Math.round(img.naturalWidth * scale));
        off.height = Math.max(16, Math.round(img.naturalHeight * scale));
        const octx = off.getContext('2d');
        if (octx) {
          octx.drawImage(img, 0, 0, off.width, off.height);
          const dataUrl = off.toDataURL('image/png');
          onChange({ ...skin, customPngDataUrl: dataUrl });
        }
      };
      img.onerror = () => setUploadError(locale === 'vi' ? 'Không đọc được ảnh.' : 'Failed to read image.');
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const setColor = (k: keyof CustomSkinConfig['colors'], val: string) => {
    onChange({ ...skin, presetId: 'custom', colors: { ...skin.colors, [k]: val } });
  };

  return (
    <ModalShell
      title={locale === 'vi' ? 'Phòng Tùy Chỉnh Trang Phục (Custom Skin)' : 'Custom Skin Studio'}
      subtitle={locale === 'vi' ? 'Chỉnh màu, chọn bộ skin chủ đề, phong cách vẽ & tải ảnh PNG riêng (lưu local).' : 'Customize colors, presets, render style & upload your own PNG skin (saved locally).'}
      locale={locale}
      onClose={onClose}
      wide
    >
      <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4">
        {/* LIVE PREVIEW */}
        <div className="flex flex-col gap-2.5">
          <canvas
            ref={previewRef}
            width={260}
            height={250}
            className="w-full rounded-none border border-[#E8B14C]/35 shadow-inner"
          />
          <div className="flex flex-wrap gap-1.5 justify-center">
            {(['idle', 'walk', 'cast_windup', 'cast_whip', 'fight', 'skill'] as AnglerPose[]).map((p) => (
              <button
                key={p}
                onClick={() => setPose(p)}
                className={`hwf-btn px-2 py-1 rounded-none text-[11px] font-mono cursor-pointer ${
                  pose === p ? 'bg-[#E8B14C] text-[#081722] font-bold' : 'bg-white/8 text-[#CBD5E1]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            onClick={() => onChange(createDefaultSkin())}
            className="hwf-btn inline-flex items-center justify-center gap-1.5 py-2 rounded-none border border-white/15 bg-white/5 text-xs text-[#CBD5E1] hover:bg-white/12 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {locale === 'vi' ? 'Khôi phục mặc định' : 'Reset Default'}
          </button>
        </div>

        {/* CONTROLS */}
        <div className="space-y-4">
          {/* Render style filter */}
          <div>
            <div className="text-xs font-semibold text-[#9FB4C0] mb-1.5">
              {locale === 'vi' ? 'Phong cách đồ họa (Art Style)' : 'Art Style Filter'}
            </div>
            <div className="flex flex-wrap gap-2">
              {RENDER_STYLES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => onChange({ ...skin, renderStyle: st.id })}
                  className={`hwf-btn px-3 py-1.5 rounded-none text-xs font-semibold cursor-pointer ${
                    skin.renderStyle === st.id
                      ? 'bg-[#E8B14C] text-[#081722]'
                      : 'bg-white/6 text-[#CBD5E1] border border-white/12 hover:bg-white/12'
                  }`}
                >
                  {locale === 'vi' ? st.labelVi : st.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* 6 Themed Presets */}
          <div>
            <div className="text-xs font-semibold text-[#9FB4C0] mb-1.5">
              {locale === 'vi' ? 'Bộ trang phục chủ đề' : 'Themed Skin Presets'}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SKIN_PRESETS.map((pr) => (
                <button
                  key={pr.id}
                  onClick={() =>
                    onChange({
                      ...skin,
                      presetId: pr.id,
                      hatStyle: pr.hatStyle,
                      hairStyle: pr.hairStyle,
                      robeStyle: pr.robeStyle,
                      auraEnabled: pr.auraEnabled,
                      colors: { ...pr.colors },
                    })
                  }
                  className={`hwf-btn text-left rounded-none border p-2 text-xs cursor-pointer ${
                    skin.presetId === pr.id
                      ? 'border-[#E8B14C] bg-[#E8B14C]/15 text-[#F6E8C9]'
                      : 'border-white/12 bg-[#081722] text-[#CBD5E1] hover:border-white/30'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-3 h-3 rounded-none" style={{ backgroundColor: pr.colors.outfit }} />
                    <span className="w-3 h-3 rounded-none" style={{ backgroundColor: pr.colors.accent }} />
                    <span className="w-3 h-3 rounded-none" style={{ backgroundColor: pr.colors.scarf }} />
                  </div>
                  <div className="font-semibold truncate">{locale === 'vi' ? pr.nameVi : pr.nameEn}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Part styles */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            <label className="space-y-1">
              <span className="text-[#9FB4C0]">{locale === 'vi' ? 'Nón / Mũ' : 'Hat'}</span>
              <select
                value={skin.hatStyle}
                onChange={(e) => onChange({ ...skin, hatStyle: e.target.value as CustomSkinConfig['hatStyle'] })}
                className="w-full rounded-none border border-white/15 bg-[#081722] px-2 py-1.5 text-[#F3EFE6]"
              >
                <option value="conical">Nón lá</option>
                <option value="bamboo_wide">Nón trúc rộng</option>
                <option value="crown">Vương miện</option>
                <option value="hood">Mũ trùm</option>
                <option value="none">Không đội</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[#9FB4C0]">{locale === 'vi' ? 'Kiểu tóc' : 'Hair'}</span>
              <select
                value={skin.hairStyle}
                onChange={(e) => onChange({ ...skin, hairStyle: e.target.value as CustomSkinConfig['hairStyle'] })}
                className="w-full rounded-none border border-white/15 bg-[#081722] px-2 py-1.5 text-[#F3EFE6]"
              >
                <option value="ponytail">Đuôi ngựa</option>
                <option value="long">Tóc dài</option>
                <option value="wild">Tóc xù</option>
                <option value="short">Tóc ngắn</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[#9FB4C0]">{locale === 'vi' ? 'Trang phục' : 'Robe'}</span>
              <select
                value={skin.robeStyle}
                onChange={(e) => onChange({ ...skin, robeStyle: e.target.value as CustomSkinConfig['robeStyle'] })}
                className="w-full rounded-none border border-white/15 bg-[#081722] px-2 py-1.5 text-[#F3EFE6]"
              >
                <option value="tunic">Ngư thủ</option>
                <option value="martial">Võ hiệp</option>
                <option value="celestial">Tiên bào</option>
              </select>
            </label>
          </div>

          {/* Color pickers */}
          <div className="grid grid-cols-4 gap-2 text-[11px]">
            {(
              [
                ['skin', locale === 'vi' ? 'Da' : 'Skin'],
                ['hair', locale === 'vi' ? 'Tóc' : 'Hair'],
                ['outfit', locale === 'vi' ? 'Áo' : 'Robe'],
                ['accent', locale === 'vi' ? 'Viền' : 'Accent'],
                ['hat', locale === 'vi' ? 'Nón' : 'Hat'],
                ['scarf', locale === 'vi' ? 'Khăn' : 'Scarf'],
                ['aura', locale === 'vi' ? 'Hào quang' : 'Aura'],
                ['rodGlow', locale === 'vi' ? 'Tia cần' : 'Rod Glow'],
              ] as const
            ).map(([k, lbl]) => (
              <label key={k} className="flex flex-col gap-1 rounded-none bg-[#081722] border border-white/10 p-1.5">
                <span className="text-[#9FB4C0] truncate">{lbl}</span>
                <input
                  type="color"
                  value={skin.colors[k]}
                  onChange={(e) => setColor(k, e.target.value)}
                  className="w-full h-6 rounded-none cursor-pointer bg-transparent border-0"
                />
              </label>
            ))}
          </div>

          {/* Custom PNG Upload */}
          <div className="rounded-none border border-white/12 bg-[#081722]/90 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#F3EFE6]">
                {locale === 'vi' ? 'Tải ảnh PNG Custom Skin (lưu trên thiết bị)' : 'Upload Custom PNG Skin (stored locally)'}
              </div>
              <div className="flex gap-1.5">
                <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="hwf-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none bg-[#E8B14C] text-[#081722] text-xs font-bold cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {locale === 'vi' ? 'Chọn ảnh PNG' : 'Choose PNG'}
                </button>
                {skin.customPngDataUrl && (
                  <button
                    onClick={() => onChange({ ...skin, customPngDataUrl: null })}
                    className="hwf-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-none bg-[#E05A47]/20 border border-[#E05A47]/50 text-[#FFD2CB] text-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            {uploadError && <div className="text-xs text-[#FF8C7A]">{uploadError}</div>}
            {skin.customPngDataUrl && (
              <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
                <select
                  value={skin.customPngMode}
                  onChange={(e) => onChange({ ...skin, customPngMode: e.target.value as CustomSkinConfig['customPngMode'] })}
                  className="rounded-none border border-white/15 bg-[#0B202E] px-2 py-1 text-[#F3EFE6]"
                >
                  <option value="replace_sprite">{locale === 'vi' ? 'Thay toàn thân nhân vật' : 'Replace full character'}</option>
                  <option value="overlay_head">{locale === 'vi' ? 'Gắn lên đầu nhân vật' : 'Overlay on head'}</option>
                </select>
                <label className="flex items-center gap-2">
                  <span className="text-[#9FB4C0]">Scale</span>
                  <input
                    type="range"
                    min={0.6}
                    max={1.6}
                    step={0.05}
                    value={skin.customPngScale}
                    onChange={(e) => onChange({ ...skin, customPngScale: Number(e.target.value) })}
                    className="w-24 accent-[#E8B14C]"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
