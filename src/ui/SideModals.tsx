import { Check, Copy, Lock, Pin, ShieldAlert, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { getElementColor, getRarityColor, t } from '../core/i18n';
import { BOSSES } from '../data/bosses';
import { FISH_SPECIES } from '../data/fish';
import { ISLANDS } from '../data/islands';
import { QUESTS } from '../data/quests';
import { buildInviteUrl, parseInviteInput } from '../network/protocol';
import { MultiplayerSnapshot } from '../network/transport';
import { formatBigWeight } from '../services/formulas';
import { CutsceneSpeed, PlayerProfile, SettingsState } from '../types/game';
import { ModalShell } from './ModalShell';
import { PWAInstallButton } from './PWAWidgets';

/* ================= QUESTS MODAL (71) ================= */
export function QuestsModal({
  profile,
  onClaim,
  onTogglePin,
  onClose,
}: {
  profile: PlayerProfile;
  onClaim: (id: string) => void;
  onTogglePin: (id: string) => void;
  onClose: () => void;
}) {
  const loc = profile.settings.locale;
  const [filter, setFilter] = useState<'All' | 'Main' | 'Side' | 'Social' | 'Completed'>('All');

  const list = QUESTS.filter((q) => {
    const p = profile.quests[q.id];
    if (filter === 'Completed') return Boolean(p?.completed);
    if (filter !== 'All' && q.type !== filter) return false;
    return true;
  });

  return (
    <ModalShell
      title={t(loc, 'questsTitle')}
      subtitle={`${t(loc, 'pinnedTracker')}: ${profile.pinnedQuestIds.length}/3`}
      locale={loc}
      onClose={onClose}
      wide
    >
      <div className="flex flex-wrap gap-1.5 mb-4">
        {(['All', 'Main', 'Side', 'Social', 'Completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-none text-xs font-bold cursor-pointer ${
              filter === f ? 'rpg-btn-gold' : 'bg-[#382718]/75 text-[#E8D2A7] border border-[#DFB45E]/30'
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="space-y-2 max-h-[58vh] overflow-y-auto modal-scroll pr-1">
        {list.map((q) => {
          const prog = profile.quests[q.id] ?? { questId: q.id, progress: 0, completed: false, claimed: false };
          const target = Math.max(1, Number(q.objective.targetCount ?? 1));
          const pinned = profile.pinnedQuestIds.includes(q.id);
          return (
            <div key={q.id} className="rpg-card rounded-none p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-bold text-[#FFE07D]">{q.type}</span>
                  <h3 className="font-bold text-sm text-[#FFF2D4] truncate">{q.name}</h3>
                </div>
                <div className="text-xs text-[#DEC699] mt-0.5 tabular-nums">
                  {prog.progress} / {target} · Lv {q.requiredLevel} · +{Number(q.reward.cash ?? 0)} Cash · +{Number(q.reward.experience ?? 0)} EXP
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onTogglePin(q.id)}
                  title={pinned ? t(loc, 'unpin') : t(loc, 'pin')}
                  className={`p-2 rounded-none border text-xs cursor-pointer ${
                    pinned ? 'border-[#F0C66B] bg-[#F0C66B]/25 text-[#FFE89C]' : 'border-[#DFB45E]/30 bg-[#382718]/75 text-[#DEC699]'
                  }`}
                >
                  <Pin className="w-4 h-4" />
                </button>
                {prog.claimed ? (
                  <span className="text-xs text-[#82F5CE] font-bold px-2.5">{t(loc, 'claimed')}</span>
                ) : prog.completed ? (
                  <button
                    onClick={() => onClaim(q.id)}
                    className="rpg-btn-jade px-3.5 py-2 rounded-none text-xs font-bold cursor-pointer"
                  >
                    {t(loc, 'claim')}
                  </button>
                ) : (
                  <span className="text-xs font-mono text-[#D6BA8A] px-2">{Math.round((prog.progress / target) * 100)}%</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </ModalShell>
  );
}

/* ================= CODEX MODAL (63 Fish / 70 Bosses / 13 Islands) ================= */
export function CodexModal({ profile, onClose }: { profile: PlayerProfile; onClose: () => void }) {
  const loc = profile.settings.locale;
  const [tab, setTab] = useState<'fish' | 'boss' | 'islands'>('fish');

  const fishFound = Object.keys(profile.fishCodex).length;
  const bossFound = Object.keys(profile.bossCodex).length;

  return (
    <ModalShell
      title={t(loc, 'codexTitle')}
      subtitle={`${fishFound}/${FISH_SPECIES.length} Fish · ${bossFound}/${BOSSES.length} Boss · ${profile.unlockedIslandIds.length}/${ISLANDS.length} Islands`}
      locale={loc}
      onClose={onClose}
      wide
    >
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab('fish')}
          className={`px-3.5 py-2 rounded-none text-xs font-semibold cursor-pointer ${tab === 'fish' ? 'bg-[#E8B14C] text-[#081722]' : 'bg-white/5 border border-white/10'}`}
        >
          Fish ({fishFound}/{FISH_SPECIES.length})
        </button>
        <button
          onClick={() => setTab('boss')}
          className={`px-3.5 py-2 rounded-none text-xs font-semibold cursor-pointer ${tab === 'boss' ? 'bg-[#E8B14C] text-[#081722]' : 'bg-white/5 border border-white/10'}`}
        >
          Boss ({bossFound}/{BOSSES.length})
        </button>
        <button
          onClick={() => setTab('islands')}
          className={`px-3.5 py-2 rounded-none text-xs font-semibold cursor-pointer ${tab === 'islands' ? 'bg-[#E8B14C] text-[#081722]' : 'bg-white/5 border border-white/10'}`}
        >
          Islands ({ISLANDS.length})
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[58vh] overflow-y-auto modal-scroll pr-1">
        {tab === 'fish' &&
          FISH_SPECIES.map((f) => {
            const c = profile.fishCodex[f.id];
            return (
              <div key={f.id} className={`rounded-none border p-3 text-xs ${c ? 'border-white/15 bg-[#081722]/90' : 'border-white/8 bg-[#07121A]/70 opacity-70'}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#F3EFE6] truncate">{c ? f.name : '???'}</span>
                  <span style={{ color: getRarityColor(f.rarity) }}>{f.rarity}</span>
                </div>
                <div className="text-[#9FB4C0] mt-1 tabular-nums">
                  {f.islandId} · <span style={{ color: getElementColor(f.element) }}>{f.element}</span> · Drop {f.materialDropChancePercent}%
                </div>
                {c && (
                  <div className="text-[#7CEFD0] mt-1 font-mono tabular-nums">
                    ×{c.caughtCount} · Max {formatBigWeight(c.bestWeightKgStr)}
                  </div>
                )}
              </div>
            );
          })}

        {tab === 'boss' &&
          BOSSES.map((b) => {
            const c = profile.bossCodex[b.id];
            return (
              <div key={b.id} className={`rounded-none border p-3 text-xs ${c ? 'border-[#E8B14C]/35 bg-[#081722]/90' : 'border-white/8 bg-[#07121A]/70 opacity-70'}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#F3EFE6] truncate">{c ? b.name : '???'}</span>
                  <span style={{ color: getRarityColor(b.rarity) }}>{b.rarity}</span>
                </div>
                <div className="text-[#9FB4C0] mt-1 tabular-nums">
                  {b.islandId} · Lv {b.requiredLevel} · HP {b.hp.toLocaleString()}
                </div>
                {c && (
                  <div className="text-[#F6D588] mt-1 font-mono tabular-nums">
                    {t(loc, 'defeatedCount')}: {c.defeatedCount} · {c.bestTimeSec.toFixed(1)}s
                  </div>
                )}
              </div>
            );
          })}

        {tab === 'islands' &&
          ISLANDS.map((isl) => (
            <div key={isl.id} className="rounded-none border border-white/12 bg-[#081722]/90 p-3 text-xs">
              <div className="font-semibold text-[#F3EFE6]">{isl.name}</div>
              <div className="text-[#9FB4C0] mt-1 tabular-nums">
                Power {isl.requiredRodPower} · Lv {isl.recommendedLevel} · Boss: {isl.primaryBoss}
              </div>
            </div>
          ))}
      </div>
    </ModalShell>
  );
}

/* ================= GIFTCODES MODAL ================= */
export function CodesModal({
  profile,
  onRedeem,
  onClose,
}: {
  profile: PlayerProfile;
  onRedeem: (code: string) => { ok: boolean; message: string };
  onClose: () => void;
}) {
  const loc = profile.settings.locale;
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onRedeem(input);
    setFeedback(res);
    if (res.ok) setInput('');
  };

  return (
    <ModalShell title={t(loc, 'codesTitle')} subtitle={t(loc, 'codesDesc')} locale={loc} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t(loc, 'codePlaceholder')}
          className="flex-1 rounded-none border border-white/20 bg-[#081722] px-3.5 py-2.5 text-sm text-[#F3EFE6] font-mono"
        />
        <button
          type="submit"
          className="min-h-[44px] px-5 rounded-none bg-[#E8B14C] text-[#081722] text-sm font-bold hover:bg-[#F3C368] cursor-pointer"
        >
          {t(loc, 'redeem')}
        </button>
      </form>

      {feedback && (
        <div
          className={`mt-3 rounded-none border px-3.5 py-2.5 text-sm ${
            feedback.ok ? 'border-[#2FB58B]/50 bg-[#2FB58B]/15 text-[#9DF7DC]' : 'border-[#E05A47]/50 bg-[#E05A47]/15 text-[#FFD2CB]'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-white/10">
        <div className="text-xs text-[#9FB4C0] mb-2">
          {loc === 'vi' ? 'Gợi ý mã khởi đầu (phân biệt HOA/thường):' : 'Starter seed codes (case-sensitive):'}{' '}
          <span className="font-mono text-[#F6D588]">HWF · SON · Riku</span>
        </div>
        {profile.redeemedCodes.length > 0 && (
          <div className="text-xs text-[#7CEFD0] font-mono">
            {loc === 'vi' ? 'Đã đổi:' : 'Redeemed:'} {profile.redeemedCodes.join(', ')}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

/* ================= MULTIPLAYER PEERJS MODAL ================= */
export function MultiplayerModal({
  profile,
  mp,
  onHost,
  onJoin,
  onLeave,
  onToggleReady,
  onKick,
  onSendChat,
  onClose,
}: {
  profile: PlayerProfile;
  mp: MultiplayerSnapshot;
  onHost: () => void;
  onJoin: (hostId: string, roomId?: string) => void;
  onLeave: () => void;
  onToggleReady: () => void;
  onKick: (playerId: string) => void;
  onSendChat: (text: string) => void;
  onClose: () => void;
}) {
  const loc = profile.settings.locale;
  const [joinInput, setJoinInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatMuted, setChatMuted] = useState(false);
  const [copied, setCopied] = useState(false);

  const inviteUrl = mp.hostPeerId && mp.roomId ? buildInviteUrl(mp.hostPeerId, mp.roomId) : '';

  const copyInvite = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* ignore */ }
  };

  return (
    <ModalShell title={t(loc, 'mpTitle')} subtitle={t(loc, 'mpDesc')} locale={loc} onClose={onClose} wide>
      <div className="rounded-none border border-[#E8B14C]/35 bg-[#E8B14C]/10 px-3.5 py-2.5 text-xs text-[#F6D588] flex items-start gap-2 mb-4">
        <Lock className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{t(loc, 'mpLockedNote')}</span>
      </div>

      {mp.errorMessage && (
        <div className="mb-3 rounded-none border border-[#E05A47]/50 bg-[#E05A47]/15 px-3.5 py-2.5 text-xs text-[#FFD2CB]">
          {mp.errorMessage}
        </div>
      )}

      {!mp.connected ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-none border border-white/12 bg-[#081722]/85 p-4 flex flex-col gap-3">
            <h3 className="font-display font-semibold text-base text-[#F3EFE6]">{t(loc, 'hostRoom')}</h3>
            <p className="text-xs text-[#9FB4C0]">
              {loc === 'vi' ? 'Bạn làm host WebRTC (tối đa 4 người).' : 'Become the WebRTC host (max 4 players).'}
            </p>
            <button
              disabled={mp.status === 'connecting'}
              onClick={onHost}
              className="mt-auto min-h-[44px] rounded-none bg-[#E8B14C] text-[#081722] text-sm font-bold hover:bg-[#F3C368] disabled:opacity-50 cursor-pointer"
            >
              {mp.status === 'connecting' ? '...' : t(loc, 'hostRoom')}
            </button>
          </div>

          <div className="rounded-none border border-white/12 bg-[#081722]/85 p-4 flex flex-col gap-3">
            <h3 className="font-display font-semibold text-base text-[#F3EFE6]">{t(loc, 'joinRoom')}</h3>
            <input
              type="text"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value)}
              placeholder={t(loc, 'peerIdPlaceholder')}
              className="rounded-none border border-white/20 bg-[#0B202E] px-3 py-2 text-xs font-mono text-[#F3EFE6]"
            />
            <button
              disabled={!joinInput.trim() || mp.status === 'connecting'}
              onClick={() => {
                const parsed = parseInviteInput(joinInput);
                if (parsed) onJoin(parsed.hostPeerId, parsed.roomId);
              }}
              className="mt-auto min-h-[44px] rounded-none bg-[#2FB58B] text-[#061812] text-sm font-bold hover:bg-[#3FCF9F] disabled:opacity-50 cursor-pointer"
            >
              {t(loc, 'joinRoom')}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-none border border-white/12 bg-[#081722] p-3">
            <div className="text-xs font-mono text-[#CBD5E1]">
              Room <strong className="text-[#E8B14C]">{mp.roomId}</strong> · {mp.isHost ? 'HOST' : 'GUEST'} · {mp.peers.length}/4
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={copyInvite}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none border border-[#E8B14C]/40 bg-[#E8B14C]/15 text-[#F6D588] text-xs font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? t(loc, 'inviteCopied') : t(loc, 'copyInvite')}
              </button>
              <button
                onClick={onToggleReady}
                className="px-3 py-1.5 rounded-none bg-[#2FB58B]/20 border border-[#2FB58B]/50 text-[#7CEFD0] text-xs font-semibold cursor-pointer"
              >
                {t(loc, 'readyToggle')}
              </button>
              <button
                onClick={onLeave}
                className="px-3 py-1.5 rounded-none bg-[#E05A47]/20 border border-[#E05A47]/50 text-[#FFD2CB] text-xs font-semibold cursor-pointer"
              >
                {t(loc, 'leaveRoom')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <h4 className="text-xs font-semibold text-[#9FB4C0] mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> {t(loc, 'playersInRoom')}
              </h4>
              <div className="space-y-1.5">
                {mp.peers.map((p) => (
                  <div key={p.playerId} className="rounded-none border border-white/10 bg-[#081722] px-3 py-2 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-[#F3EFE6]">{p.displayName}</span>
                      {p.isHost && <span className="ml-1.5 text-[#E8B14C] font-mono">HOST</span>}
                      <div className="text-[11px] text-[#9FB4C0] tabular-nums">
                        Lv {p.level} · Pwr {p.rodPower.toFixed(0)} · {p.pingMs}ms · {p.ready ? 'Ready' : p.status}
                      </div>
                    </div>
                    {mp.isHost && !p.isHost && (
                      <button
                        onClick={() => onKick(p.playerId)}
                        className="px-2 py-1 rounded-none bg-[#E05A47]/20 text-[#FFD2CB] text-[11px] cursor-pointer"
                      >
                        {t(loc, 'kick')}
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-none border border-white/10 bg-[#07121A] p-3 text-xs">
                <div className="font-semibold text-[#CBD5E1] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#E8B14C]" /> {t(loc, 'tradePreviewTitle')}
                </div>
                <p className="text-[#9FB4C0] mt-1">{t(loc, 'tradePreviewDesc')}</p>
              </div>
            </div>

            <div className="flex flex-col rounded-none border border-white/12 bg-[#081722] p-3 h-64">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[#9FB4C0]">Chat (≤150 chars)</span>
                <button
                  onClick={() => setChatMuted((m) => !m)}
                  className="text-[11px] text-[#E8B14C] cursor-pointer"
                >
                  {t(loc, chatMuted ? 'unmuteChat' : 'muteChat')}
                </button>
              </div>
              <div className="flex-1 overflow-y-auto modal-scroll space-y-1.5 text-xs pr-1">
                {!chatMuted &&
                  mp.chat.map((c) => (
                    <div key={c.id} className={c.system ? 'text-[#E8B14C] italic' : 'text-[#F3EFE6]'}>
                      {!c.system && <strong className="text-[#7CEFD0] mr-1">{c.fromName}:</strong>}
                      <span>{c.text}</span>
                    </div>
                  ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (chatInput.trim()) {
                    onSendChat(chatInput);
                    setChatInput('');
                  }
                }}
                className="flex gap-1.5 mt-2"
              >
                <input
                  type="text"
                  maxLength={150}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={t(loc, 'chatPlaceholder')}
                  className="flex-1 rounded-none border border-white/15 bg-[#0B202E] px-2.5 py-1.5 text-xs text-[#F3EFE6]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-none bg-[#E8B14C] text-[#081722] text-xs font-bold cursor-pointer"
                >
                  {t(loc, 'send')}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

/* ================= SETTINGS & DIAGNOSTICS MODAL ================= */
export function SettingsModal({
  profile,
  fps,
  saveBytes,
  lastSavedAt,
  onUpdateSettings,
  onUpdateName,
  onSaveNow,
  onExportSave,
  onResetAll,
  onClose,
}: {
  profile: PlayerProfile;
  fps: number;
  saveBytes: number;
  lastSavedAt: number;
  onUpdateSettings: (patch: Partial<SettingsState>) => void;
  onUpdateName: (name: string) => void;
  onSaveNow: () => void;
  onExportSave: () => void;
  onResetAll: () => void;
  onClose: () => void;
}) {
  const s = profile.settings;
  const loc = s.locale;
  const [confirmStep, setConfirmStep] = useState(0);

  return (
    <ModalShell title={t(loc, 'settingsTitle')} locale={loc} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-[#CBD5E1]">{t(loc, 'language')}</span>
          <div className="flex gap-2">
            {(['vi', 'en'] as const).map((l) => (
              <button
                key={l}
                onClick={() => onUpdateSettings({ locale: l })}
                className={`px-3.5 py-1.5 rounded-none text-xs font-semibold cursor-pointer ${
                  s.locale === l ? 'bg-[#E8B14C] text-[#081722]' : 'bg-white/5 border border-white/15'
                }`}
              >
                {l === 'vi' ? 'Tiếng Việt' : 'English'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-[#CBD5E1]">{loc === 'vi' ? 'Tên hiển thị' : 'Display Name'}</span>
          <input
            type="text"
            maxLength={24}
            value={profile.displayName}
            onChange={(e) => onUpdateName(e.target.value)}
            className="rounded-none border border-white/15 bg-[#081722] px-3 py-1.5 text-sm text-[#F3EFE6]"
          />
        </div>

        <div className="space-y-2.5 pt-2 border-t border-white/10">
          {(
            [
              ['masterVolume', t(loc, 'masterVolume')],
              ['musicVolume', t(loc, 'musicVolume')],
              ['sfxVolume', t(loc, 'sfxVolume')],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-4 text-sm">
              <span className="text-[#CBD5E1]">{label}</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={s[key]}
                  onChange={(e) => onUpdateSettings({ [key]: Number(e.target.value) })}
                  className="w-32 accent-[#E8B14C]"
                />
                <span className="font-mono text-xs w-9 text-right tabular-nums">{Math.round(s[key] * 100)}%</span>
              </div>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10 text-sm">
          <label className="flex items-center justify-between gap-2">
            <span className="text-[#CBD5E1]">{t(loc, 'muteAll')}</span>
            <input type="checkbox" checked={s.muted} onChange={(e) => onUpdateSettings({ muted: e.target.checked })} className="w-4 h-4 accent-[#E8B14C]" />
          </label>
          <label className="flex items-center justify-between gap-2">
            <span className="text-[#CBD5E1]">{t(loc, 'reducedMotion')}</span>
            <input type="checkbox" checked={s.reducedMotion} onChange={(e) => onUpdateSettings({ reducedMotion: e.target.checked })} className="w-4 h-4 accent-[#E8B14C]" />
          </label>
          <label className="flex items-center justify-between gap-2">
            <span className="text-[#CBD5E1]">{t(loc, 'highContrast')}</span>
            <input type="checkbox" checked={s.highContrast} onChange={(e) => onUpdateSettings({ highContrast: e.target.checked })} className="w-4 h-4 accent-[#E8B14C]" />
          </label>
          <label className="flex items-center justify-between gap-2">
            <span className="text-[#CBD5E1]">{t(loc, 'reelModeLabel')}</span>
            <select
              value={s.reelMode}
              onChange={(e) => onUpdateSettings({ reelMode: e.target.value as 'hold' | 'toggle' })}
              className="rounded-none border border-white/15 bg-[#081722] px-2 py-1 text-xs"
            >
              <option value="hold">{t(loc, 'reelHold')}</option>
              <option value="toggle">{t(loc, 'reelToggle')}</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-2">
            <span className="text-[#CBD5E1]">{t(loc, 'fontScale')}</span>
            <select
              value={s.fontScale}
              onChange={(e) => onUpdateSettings({ fontScale: Number(e.target.value) as 100 | 115 | 130 | 150 })}
              className="rounded-none border border-white/15 bg-[#081722] px-2 py-1 text-xs font-mono"
            >
              <option value={100}>100%</option>
              <option value={115}>115%</option>
              <option value={130}>130%</option>
              <option value={150}>150%</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-2">
            <span className="text-[#EED5A4]">{t(loc, 'graphicsQuality')}</span>
            <select
              value={s.graphicsQuality}
              onChange={(e) => onUpdateSettings({ graphicsQuality: e.target.value as 'low' | 'medium' | 'high' })}
              className="rounded-none border border-[#DFB45E]/40 bg-[#261A10] px-2.5 py-1 text-xs text-[#FFF2D4]"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <label className="flex items-center justify-between gap-2 sm:col-span-2">
            <span className="text-[#EED5A4]">
              {loc === 'vi' ? 'Tốc độ Cutscene (Gacha & Tuyệt kỹ)' : 'Cutscene Speed (Gacha & Secret Skills)'}
            </span>
            <select
              value={s.cutsceneSpeed ?? 'balanced'}
              onChange={(e) => onUpdateSettings({ cutsceneSpeed: e.target.value as CutsceneSpeed })}
              className="rounded-none border border-[#DFB45E]/40 bg-[#261A10] px-3 py-1 text-xs font-bold text-[#FFE082]"
            >
              <option value="flash">{loc === 'vi' ? 'Chớp lóe (0.9s)' : 'Flash (0.9s)'}</option>
              <option value="balanced">{loc === 'vi' ? 'Cân bằng (1.5s)' : 'Balanced (1.5s)'}</option>
              <option value="epic">{loc === 'vi' ? 'Hoành tráng (2.5s)' : 'Epic (2.5s)'}</option>
            </select>
          </label>
        </div>

        <div className="pt-3 border-t border-white/10 rounded-none bg-[#081722]/90 p-3 text-xs font-mono text-[#9FB4C0] space-y-1 tabular-nums">
          <div className="font-sans font-semibold text-[#F3EFE6] mb-1">{t(loc, 'diagnosticsTitle')}</div>
          <div>Version: 1.0.0-local-p2p · FPS: {fps} · Rev: #{profile.revision}</div>
          <div>Save Size: {(saveBytes / 1024).toFixed(1)} KB · Last Save: {lastSavedAt ? new Date(lastSavedAt).toLocaleTimeString() : '—'}</div>
          <div>Checksum: {profile.checksum || 'ok'} · Player ID: {profile.playerId}</div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <PWAInstallButton locale={loc} compact />
          <button onClick={onSaveNow} className="px-3.5 py-2 rounded-none bg-[#2FB58B]/20 border border-[#2FB58B]/50 text-[#7CEFD0] text-xs font-semibold cursor-pointer">
            {t(loc, 'saveNow')}
          </button>
          <button onClick={onExportSave} className="px-3.5 py-2 rounded-none border border-white/15 bg-white/5 text-xs font-semibold cursor-pointer">
            {t(loc, 'exportSave')}
          </button>
        </div>

        <div className="pt-3 border-t border-[#E05A47]/30">
          {confirmStep === 0 ? (
            <button
              onClick={() => setConfirmStep(1)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-none border border-[#E05A47]/45 bg-[#E05A47]/15 text-[#FFD2CB] text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> {t(loc, 'resetSave')}
            </button>
          ) : (
            <div className="rounded-none border border-[#E05A47]/60 bg-[#E05A47]/20 p-3 space-y-2">
              <div className="flex items-start gap-2 text-xs text-[#FFD2CB]">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{t(loc, 'resetConfirm')}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    onResetAll();
                    setConfirmStep(0);
                  }}
                  className="px-3.5 py-2 rounded-none bg-[#E05A47] text-white text-xs font-bold cursor-pointer"
                >
                  {t(loc, 'resetFinal')}
                </button>
                <button
                  onClick={() => setConfirmStep(0)}
                  className="px-3.5 py-2 rounded-none border border-white/20 text-xs cursor-pointer"
                >
                  {t(loc, 'cancel')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
