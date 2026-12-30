import {
  Check,
  Clock,
  CloudUpload,
  Copy,
  LogIn,
  LogOut,
  Search,
  Send,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { RODS } from '../data/equipment';
import { getRodVisualSpec } from '../data/islandRodMerchants';
import { drawArticulatedAngler } from '../engine/characterRig';
import { formatCompactNumber } from '../services/formulas';
import {
  formatCooldownDuration,
  getRenameCooldownRemainingMs,
  type FriendRequestDoc,
  type PublicProfileDoc,
} from '../services/socialService';
import type { CustomSkinConfig, Locale } from '../types/game';
import { RodIcon } from './GameIcons';
import { ModalShell } from './ModalShell';

type FriendsTab = 'friends' | 'search' | 'requests' | 'account';

function FriendSkinPreview({
  skinSummary,
  rodId,
  width = 112,
  height = 132,
}: {
  skinSummary: PublicProfileDoc['skinSummary'];
  rodId: string;
  width?: number;
  height?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rod = useMemo(() => RODS.find((r) => r.id === rodId) ?? RODS[0], [rodId]);
  const rodSpec = useMemo(() => (rod ? getRodVisualSpec(rod) : undefined), [rod]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const skinCfg: Pick<CustomSkinConfig, 'hatStyle' | 'hairStyle' | 'robeStyle' | 'auraEnabled' | 'colors' | 'renderStyle'> = {
      hatStyle: skinSummary.hatStyle,
      hairStyle: skinSummary.hairStyle,
      robeStyle: skinSummary.robeStyle,
      auraEnabled: skinSummary.auraEnabled,
      renderStyle: 'cel',
      colors: {
        skin: skinSummary.skin,
        hair: skinSummary.hair,
        outfit: skinSummary.outfit,
        accent: skinSummary.accent,
        hat: skinSummary.hat,
        scarf: skinSummary.scarf,
        aura: skinSummary.aura,
        rodGlow: skinSummary.rodGlow,
      },
    };

    let raf = 0;
    const t0 = performance.now();
    const render = (now: number) => {
      const t = (now - t0) / 1000;
      ctx.clearRect(0, 0, width, height);
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#3D2E1E');
      bg.addColorStop(1, '#20160E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      drawArticulatedAngler(ctx, {
        x: width * 0.44,
        y: height * 0.88,
        facing: 1,
        time: t,
        walkCycle: 0,
        pose: 'idle',
        tension: 0,
        scale: 0.92,
        skin: skinCfg,
        rodSpec,
        showRod: true,
      });
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [skinSummary, rodSpec, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className="block border border-[#C99B49]/70 bg-[#20160E] shrink-0"
    />
  );
}

interface FriendsModalProps {
  locale: Locale;
  authUid: string | null;
  authEmail: string | null;
  authBusy: boolean;
  myPublic: PublicProfileDoc | null;
  friendProfiles: PublicProfileDoc[];
  incomingRequests: FriendRequestDoc[];
  outgoingRequests: FriendRequestDoc[];
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRename: (newName: string) => Promise<{ ok: boolean; error?: string }>;
  onSearch: (q: string) => Promise<PublicProfileDoc[]>;
  onSendRequest: (target: PublicProfileDoc) => Promise<void>;
  onAcceptRequest: (req: FriendRequestDoc) => Promise<void>;
  onDeclineRequest: (req: FriendRequestDoc) => Promise<void>;
  onDeleteRequest: (reqId: string) => Promise<void>;
  onRemoveFriend: (friendUid: string) => Promise<void>;
  onInviteFriend: (friend: PublicProfileDoc) => Promise<void>;
  onSyncCloudNow: () => Promise<void>;
  onNotify: (text: string, tone?: 'info' | 'ok' | 'warn' | 'err') => void;
  onClose: () => void;
  initialTab?: FriendsTab;
}

export function FriendsModal({
  locale,
  authUid,
  authEmail,
  authBusy,
  myPublic,
  friendProfiles,
  incomingRequests,
  outgoingRequests,
  onSignInGoogle,
  onSignOut,
  onRename,
  onSearch,
  onSendRequest,
  onAcceptRequest,
  onDeclineRequest,
  onDeleteRequest,
  onRemoveFriend,
  onInviteFriend,
  onSyncCloudNow,
  onNotify,
  onClose,
  initialTab,
}: FriendsModalProps) {
  const isVi = locale === 'vi';
  const [tab, setTab] = useState<FriendsTab>(initialTab ?? (authUid ? 'friends' : 'account'));
  const [searchText, setSearchText] = useState('');
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchResults, setSearchResults] = useState<PublicProfileDoc[]>([]);
  const [searchedOnce, setSearchedOnce] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<PublicProfileDoc | null>(null);
  const [confirmRemoveUid, setConfirmRemoveUid] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Rename form + live countdown ticker
  const [renameInput, setRenameInput] = useState(myPublic?.displayName ?? '');
  const [renameError, setRenameError] = useState<string | null>(null);
  const [renameBusy, setRenameBusy] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (myPublic?.displayName) setRenameInput(myPublic.displayName);
  }, [myPublic?.displayName]);

  useEffect(() => {
    const id = window.setInterval(() => setTick((x) => x + 1), 15000);
    return () => clearInterval(id);
  }, []);

  const friendUidSet = useMemo(() => new Set(friendProfiles.map((f) => f.uid)), [friendProfiles]);
  const outgoingMap = useMemo(() => {
    const m = new Map<string, FriendRequestDoc>();
    outgoingRequests.forEach((r) => m.set(r.toUid, r));
    return m;
  }, [outgoingRequests]);
  const incomingMap = useMemo(() => {
    const m = new Map<string, FriendRequestDoc>();
    incomingRequests.forEach((r) => m.set(r.fromUid, r));
    return m;
  }, [incomingRequests]);

  const cooldownMs = getRenameCooldownRemainingMs(myPublic);

  const runSearch = async () => {
    const q = searchText.trim();
    if (!q) return;
    setSearchBusy(true);
    setSearchedOnce(true);
    try {
      const res = await onSearch(q);
      setSearchResults(res);
    } catch (e) {
      onNotify(e instanceof Error ? e.message : isVi ? 'Không thể tìm kiếm.' : 'Search failed.', 'err');
    } finally {
      setSearchBusy(false);
    }
  };

  const copyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      onNotify(isVi ? 'Đã sao chép mã người chơi (UID).' : 'Player UID copied.', 'ok');
    } catch {
      onNotify(uid, 'info');
    }
  };

  const handleRenameSubmit = async () => {
    setRenameError(null);
    setRenameBusy(true);
    try {
      const res = await onRename(renameInput);
      if (!res.ok) {
        setRenameError(res.error ?? (isVi ? 'Không thể đổi tên.' : 'Rename failed.'));
      } else {
        onNotify(isVi ? 'Đã đổi tên thành công!' : 'Display name updated!', 'ok');
      }
    } finally {
      setRenameBusy(false);
    }
  };

  const renderRodChip = (rodId: string) => {
    const rod = RODS.find((r) => r.id === rodId) ?? RODS[0];
    if (!rod) return null;
    return (
      <div className="flex items-center gap-2 border border-[#DFB45E]/35 bg-[#2A1D12]/80 px-2 py-1">
        <RodIcon rod={rod} size={28} />
        <div className="min-w-0">
          <div className="text-[11px] font-bold text-[#FFF2D4] truncate">{rod.name}</div>
          <div className="text-[10px] text-[#E4C684] font-mono tabular-nums">
            PWR {formatCompactNumber(rod.rodPower)}
          </div>
        </div>
      </div>
    );
  };

  const pendingCount = incomingRequests.length;

  return (
    <ModalShell
      title={isVi ? 'Bạn Bè & Tài Khoản' : 'Friends & Account'}
      subtitle={
        isVi
          ? 'Đăng nhập Google · Tìm theo tên/UID · Mời vào Party · Đổi tên 7 ngày/lần'
          : 'Google Sign-In · Search by Name/UID · Party Invites · 7-day rename limit'
      }
      locale={locale}
      onClose={onClose}
      wide
    >
      {/* Sharp 90° Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-4 border-b border-[#C99B49]/40 pb-3">
        {(
          [
            ['friends', `${isVi ? 'Bạn bè' : 'Friends'} (${friendProfiles.length})`],
            ['search', isVi ? 'Tìm kiếm' : 'Search'],
            ['requests', `${isVi ? 'Lời mời' : 'Requests'}${pendingCount > 0 ? ` (${pendingCount})` : ''}`],
            ['account', isVi ? 'Tài khoản' : 'Account'],
          ] as Array<[FriendsTab, string]>
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`hwf-btn min-h-[38px] px-4 py-1.5 text-xs font-bold border rounded-none cursor-pointer ${
              tab === id
                ? 'rpg-btn-gold'
                : 'border-[#DFB45E]/40 bg-[#3B2A1A]/80 text-[#F2DFBA] hover:bg-[#4F3822]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Not signed in banner for social tabs */}
      {!authUid && tab !== 'account' && (
        <div className="rpg-card rounded-none p-6 text-center space-y-3">
          <Users className="w-10 h-10 text-[#FFE082] mx-auto" />
          <div className="font-display text-lg font-bold text-[#FFF2D4]">
            {isVi ? 'Cần đăng nhập Google để dùng tính năng bạn bè' : 'Sign in with Google to use Friends'}
          </div>
          <p className="text-xs text-[#E4CFA7] max-w-md mx-auto">
            {isVi
              ? 'Đăng nhập giúp đồng bộ tiến trình đám mây, tạo mã UID riêng để bạn bè tìm kiếm, xem skin/cần câu và mời vào phòng Party.'
              : 'Sign in to sync saves, get a searchable player UID, inspect friends, and send real-time Party invites.'}
          </p>
          <button
            onClick={() => void onSignInGoogle()}
            disabled={authBusy}
            className="hwf-btn rpg-btn-gold min-h-[44px] px-6 py-2 text-sm font-bold inline-flex items-center gap-2 rounded-none cursor-pointer disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            {authBusy ? (isVi ? 'Đang kết nối...' : 'Connecting...') : isVi ? 'Đăng nhập với Google' : 'Sign in with Google'}
          </button>
        </div>
      )}

      {/* Selected Profile Inspection Panel (shared across Friends & Search) */}
      {authUid && selectedProfile && (tab === 'friends' || tab === 'search') && (
        <div className="rpg-card-active rounded-none p-3.5 mb-4 flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <FriendSkinPreview skinSummary={selectedProfile.skinSummary} rodId={selectedProfile.equippedRodId} />
          <div className="flex-1 min-w-0 w-full space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-display text-lg font-bold text-[#FFF2D4] truncate">
                  {selectedProfile.displayName}
                </div>
                <div className="text-[11px] font-mono text-[#DFC495] flex items-center gap-1.5 mt-0.5">
                  <span className="truncate">UID: {selectedProfile.uid}</span>
                  <button
                    onClick={() => void copyUid(selectedProfile.uid)}
                    className="hwf-btn p-1 border border-[#DFB45E]/40 bg-[#2E2013] text-[#FFE082] hover:bg-[#493420] cursor-pointer"
                    aria-label="Copy UID"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <button
                onClick={() => setSelectedProfile(null)}
                className="hwf-btn w-8 h-8 border border-[#DFB45E]/45 bg-[#2E2013] text-[#FFF0C8] flex items-center justify-center cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="border border-[#DFB45E]/30 bg-[#2B1E12]/80 px-2.5 py-1.5">
                <div className="text-[10px] text-[#D8BE8C] uppercase">{isVi ? 'Cấp độ' : 'Level'}</div>
                <div className="font-mono font-bold text-[#FFE082] tabular-nums">Lv.{selectedProfile.level}</div>
              </div>
              <div className="border border-[#DFB45E]/30 bg-[#2B1E12]/80 px-2.5 py-1.5">
                <div className="text-[10px] text-[#D8BE8C] uppercase">{isVi ? 'Lực cần' : 'Rod Power'}</div>
                <div className="font-mono font-bold text-[#82F5CE] tabular-nums">
                  {formatCompactNumber(selectedProfile.rodPower)}
                </div>
              </div>
            </div>

            {renderRodChip(selectedProfile.equippedRodId)}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {friendUidSet.has(selectedProfile.uid) && (
                <button
                  onClick={() => void onInviteFriend(selectedProfile)}
                  className="hwf-btn rpg-btn-jade min-h-[36px] px-3.5 py-1 text-xs font-bold inline-flex items-center gap-1.5 rounded-none cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isVi ? 'Mời vào Party' : 'Invite to Party'}
                </button>
              )}
              <div className="text-[11px] text-[#DFC495]">
                {isVi ? 'Trang phục:' : 'Skin:'}{' '}
                <span className="text-[#FFF2D4] font-semibold">
                  {selectedProfile.skinSummary.robeStyle} / {selectedProfile.skinSummary.hatStyle}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: FRIENDS LIST */}
      {authUid && tab === 'friends' && (
        <div className="space-y-2.5">
          {friendProfiles.length === 0 ? (
            <div className="rpg-card rounded-none p-6 text-center text-xs text-[#DFC495]">
              {isVi
                ? 'Bạn chưa có bạn bè nào. Chuyển sang mục "Tìm kiếm" để tìm theo tên hoặc UID và gửi lời mời!'
                : 'No friends yet. Open Search to find players by name or UID.'}
            </div>
          ) : (
            friendProfiles.map((f) => {
              const isConfirming = confirmRemoveUid === f.uid;
              return (
                <div
                  key={f.uid}
                  className="rpg-card rounded-none p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {f.photoUrl ? (
                      <img
                        src={f.photoUrl}
                        alt={f.displayName}
                        className="w-11 h-11 object-cover border-2 border-[#DFB45E] shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-11 h-11 border-2 border-[#DFB45E] bg-[#362718] flex items-center justify-center font-display font-bold text-[#FFE082] shrink-0">
                        {f.displayName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#FFF2D4] truncate">{f.displayName}</div>
                      <div className="text-[11px] text-[#E4C684] font-mono tabular-nums">
                        Lv.{f.level} · PWR {formatCompactNumber(f.rodPower)}
                      </div>
                      <div className="text-[10px] text-[#B89F72] font-mono truncate">
                        {f.uid.slice(0, 16)}…
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setSelectedProfile(f)}
                      className="hwf-btn min-h-[34px] px-2.5 text-[11px] font-bold border border-[#DFB45E]/50 bg-[#3B2A1A] text-[#FFF2D4] hover:bg-[#533B24] rounded-none cursor-pointer"
                    >
                      {isVi ? 'Xem hồ sơ' : 'Inspect'}
                    </button>
                    <button
                      onClick={() => void onInviteFriend(f)}
                      disabled={busyId === f.uid}
                      className="hwf-btn rpg-btn-jade min-h-[34px] px-2.5 text-[11px] font-bold inline-flex items-center gap-1 rounded-none cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3 h-3" />
                      {isVi ? 'Mời Party' : 'Invite'}
                    </button>
                    {!isConfirming ? (
                      <button
                        onClick={() => setConfirmRemoveUid(f.uid)}
                        className="hwf-btn min-h-[34px] px-2 text-[11px] font-bold border border-[#E86A4A]/55 bg-[#4B2318]/85 text-[#FFC5B4] hover:bg-[#6A2F20] rounded-none cursor-pointer"
                        aria-label={isVi ? 'Xóa bạn' : 'Remove friend'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={async () => {
                            setBusyId(f.uid);
                            await onRemoveFriend(f.uid);
                            setConfirmRemoveUid(null);
                            if (selectedProfile?.uid === f.uid) setSelectedProfile(null);
                            setBusyId(null);
                          }}
                          className="hwf-btn min-h-[34px] px-2 text-[11px] font-bold border border-[#FF7A66] bg-[#7A2318] text-white rounded-none cursor-pointer"
                        >
                          {isVi ? 'Xác nhận xóa' : 'Confirm'}
                        </button>
                        <button
                          onClick={() => setConfirmRemoveUid(null)}
                          className="hwf-btn min-h-[34px] px-2 text-[11px] font-bold border border-[#DFB45E]/40 bg-[#3B2A1A] text-[#F2DFBA] rounded-none cursor-pointer"
                        >
                          {isVi ? 'Hủy' : 'Cancel'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: SEARCH */}
      {authUid && tab === 'search' && (
        <div className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSearch();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={isVi ? 'Nhập tên nhân vật hoặc dán UID...' : 'Search by player name or paste UID...'}
              className="flex-1 min-h-[42px] px-3 text-sm bg-[#23180F] border border-[#C99B49]/70 text-[#FFF2D4] placeholder-[#A8916A] rounded-none"
            />
            <button
              type="submit"
              disabled={searchBusy}
              className="hwf-btn rpg-btn-gold min-h-[42px] px-4 text-xs font-bold inline-flex items-center gap-1.5 rounded-none cursor-pointer disabled:opacity-50"
            >
              <Search className="w-4 h-4" />
              {searchBusy ? '...' : isVi ? 'Tìm' : 'Search'}
            </button>
          </form>

          {searchedOnce && searchResults.length === 0 && !searchBusy && (
            <div className="rpg-card rounded-none p-5 text-center text-xs text-[#DFC495]">
              {isVi ? 'Không tìm thấy người chơi phù hợp.' : 'No matching players found.'}
            </div>
          )}

          <div className="space-y-2">
            {searchResults.map((p) => {
              const isFriend = friendUidSet.has(p.uid);
              const sentReq = outgoingMap.get(p.uid);
              const recvReq = incomingMap.get(p.uid);

              return (
                <div
                  key={p.uid}
                  className="rpg-card rounded-none p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {p.photoUrl ? (
                      <img
                        src={p.photoUrl}
                        alt={p.displayName}
                        className="w-10 h-10 object-cover border border-[#DFB45E] shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-10 h-10 border border-[#DFB45E] bg-[#362718] flex items-center justify-center font-display font-bold text-[#FFE082] shrink-0">
                        {p.displayName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#FFF2D4] truncate">{p.displayName}</div>
                      <div className="text-[11px] text-[#E4C684] font-mono tabular-nums">
                        Lv.{p.level} · PWR {formatCompactNumber(p.rodPower)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setSelectedProfile(p)}
                      className="hwf-btn min-h-[34px] px-2.5 text-[11px] font-bold border border-[#DFB45E]/50 bg-[#3B2A1A] text-[#FFF2D4] hover:bg-[#533B24] rounded-none cursor-pointer"
                    >
                      {isVi ? 'Xem' : 'View'}
                    </button>

                    {isFriend ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold border border-[#82F5CE]/55 bg-[#163B30] text-[#82F5CE]">
                        <UserCheck className="w-3.5 h-3.5" />
                        {isVi ? 'Bạn bè' : 'Friend'}
                      </span>
                    ) : recvReq ? (
                      <button
                        onClick={async () => {
                          setBusyId(p.uid);
                          await onAcceptRequest(recvReq);
                          setBusyId(null);
                        }}
                        disabled={busyId === p.uid}
                        className="hwf-btn rpg-btn-jade min-h-[34px] px-3 text-[11px] font-bold inline-flex items-center gap-1 rounded-none cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {isVi ? 'Chấp nhận' : 'Accept'}
                      </button>
                    ) : sentReq && sentReq.status === 'pending' ? (
                      <span className="px-2.5 py-1.5 text-[11px] font-bold border border-[#DFB45E]/35 bg-[#362718] text-[#DFC495]">
                        {isVi ? 'Đã gửi lời mời' : 'Requested'}
                      </span>
                    ) : (
                      <button
                        onClick={async () => {
                          setBusyId(p.uid);
                          if (sentReq && sentReq.status === 'declined') {
                            await onDeleteRequest(sentReq.id);
                          }
                          await onSendRequest(p);
                          setBusyId(null);
                        }}
                        disabled={busyId === p.uid}
                        className="hwf-btn rpg-btn-gold min-h-[34px] px-3 text-[11px] font-bold inline-flex items-center gap-1 rounded-none cursor-pointer disabled:opacity-50"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        {isVi ? 'Kết bạn' : 'Add Friend'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: FRIEND REQUESTS */}
      {authUid && tab === 'requests' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FFE082] mb-2">
              {isVi ? `Lời mời nhận được (${incomingRequests.length})` : `Incoming (${incomingRequests.length})`}
            </h3>
            {incomingRequests.length === 0 ? (
              <div className="rpg-card rounded-none p-4 text-xs text-[#DFC495]">
                {isVi ? 'Không có lời mời kết bạn nào đang chờ.' : 'No pending incoming requests.'}
              </div>
            ) : (
              <div className="space-y-2">
                {incomingRequests.map((req) => (
                  <div key={req.id} className="rpg-card rounded-none p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#FFF2D4] truncate">{req.fromName}</div>
                      <div className="text-[10px] font-mono text-[#B89F72] truncate">UID: {req.fromUid}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => void onAcceptRequest(req)}
                        className="hwf-btn rpg-btn-jade min-h-[34px] px-3 text-[11px] font-bold inline-flex items-center gap-1 rounded-none cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {isVi ? 'Chấp nhận' : 'Accept'}
                      </button>
                      <button
                        onClick={() => void onDeclineRequest(req)}
                        className="hwf-btn min-h-[34px] px-3 text-[11px] font-bold border border-[#E86A4A]/55 bg-[#4B2318]/85 text-[#FFC5B4] rounded-none cursor-pointer"
                      >
                        {isVi ? 'Từ chối' : 'Decline'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FFE082] mb-2">
              {isVi ? `Lời mời đã gửi (${outgoingRequests.length})` : `Sent (${outgoingRequests.length})`}
            </h3>
            {outgoingRequests.length === 0 ? (
              <div className="rpg-card rounded-none p-4 text-xs text-[#DFC495]">
                {isVi ? 'Bạn chưa gửi lời mời nào.' : 'No outgoing requests.'}
              </div>
            ) : (
              <div className="space-y-2">
                {outgoingRequests.map((req) => (
                  <div key={req.id} className="rpg-card rounded-none p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#FFF2D4] truncate">{req.toName}</div>
                      <div className="text-[11px] text-[#E4C684]">
                        {req.status === 'pending'
                          ? isVi
                            ? 'Đang chờ phản hồi'
                            : 'Pending'
                          : isVi
                            ? 'Đã bị từ chối'
                            : 'Declined'}
                      </div>
                    </div>
                    <button
                      onClick={() => void onDeleteRequest(req.id)}
                      className="hwf-btn min-h-[34px] px-3 text-[11px] font-bold border border-[#DFB45E]/40 bg-[#3B2A1A] text-[#F2DFBA] rounded-none cursor-pointer"
                    >
                      {req.status === 'pending' ? (isVi ? 'Hủy' : 'Cancel') : isVi ? 'Xóa' : 'Dismiss'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ACCOUNT & 7-DAY RENAME */}
      {tab === 'account' && (
        <div className="space-y-4">
          {!authUid ? (
            <div className="rpg-card rounded-none p-6 text-center space-y-3">
              <div className="font-display text-xl font-bold text-[#FFF2D4]">
                {isVi ? 'Đăng nhập tài khoản Google' : 'Google Account Sign-In'}
              </div>
              <p className="text-xs text-[#E4CFA7] max-w-md mx-auto leading-relaxed">
                {isVi
                  ? 'Lưu trữ tiến trình lên đám mây an toàn, nhận mã UID cố định để kết bạn, xem skin/cần câu của nhau và mời bạn bè vào Party.'
                  : 'Sync saves to the cloud, get a fixed UID for friends, inspect each other’s rods/skins, and send Party invites.'}
              </p>
              <button
                onClick={() => void onSignInGoogle()}
                disabled={authBusy}
                className="hwf-btn rpg-btn-gold min-h-[46px] px-7 py-2.5 text-sm font-bold inline-flex items-center gap-2 rounded-none cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                {authBusy ? (isVi ? 'Đang đăng nhập...' : 'Signing in...') : isVi ? 'Đăng nhập / Đăng ký bằng Google' : 'Sign in / Register with Google'}
              </button>
            </div>
          ) : (
            <>
              <div className="rpg-card rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {myPublic?.photoUrl ? (
                    <img
                      src={myPublic.photoUrl}
                      alt={myPublic.displayName}
                      className="w-14 h-14 object-cover border-2 border-[#F0C76B] shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-14 h-14 border-2 border-[#F0C76B] bg-[#362718] flex items-center justify-center font-display text-xl font-bold text-[#FFE082] shrink-0">
                      {(myPublic?.displayName ?? 'A').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-display text-lg font-bold text-[#FFF2D4] truncate">
                      {myPublic?.displayName ?? 'Ngư thủ'}
                    </div>
                    {authEmail && <div className="text-xs text-[#DFC495] truncate">{authEmail}</div>}
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[11px] font-mono text-[#FFE082] bg-[#24180F] border border-[#DFB45E]/40 px-2 py-0.5 truncate max-w-[220px]">
                        UID: {authUid}
                      </span>
                      <button
                        onClick={() => void copyUid(authUid)}
                        className="hwf-btn px-2 py-0.5 text-[11px] font-bold border border-[#DFB45E]/55 bg-[#3B2A1A] text-[#FFF2D4] hover:bg-[#533B24] inline-flex items-center gap-1 rounded-none cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        {isVi ? 'Sao chép' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    onClick={async () => {
                      setSyncBusy(true);
                      await onSyncCloudNow();
                      setSyncBusy(false);
                    }}
                    disabled={syncBusy}
                    className="hwf-btn rpg-btn-jade min-h-[38px] px-3.5 text-xs font-bold inline-flex items-center gap-1.5 rounded-none cursor-pointer disabled:opacity-50"
                  >
                    <CloudUpload className="w-4 h-4" />
                    {syncBusy ? (isVi ? 'Đang lưu...' : 'Syncing...') : isVi ? 'Lưu đám mây' : 'Sync Cloud'}
                  </button>
                  <button
                    onClick={() => void onSignOut()}
                    className="hwf-btn min-h-[38px] px-3.5 text-xs font-bold border border-[#E86A4A]/60 bg-[#4B2318]/90 text-[#FFD0C2] hover:bg-[#6A2F20] inline-flex items-center gap-1.5 rounded-none cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    {isVi ? 'Đăng xuất' : 'Sign Out'}
                  </button>
                </div>
              </div>

              {/* Rename Section (7-day cooldown enforced in Firestore + UI) */}
              <div className="rpg-card rounded-none p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="font-display text-sm font-bold text-[#FFE082] uppercase tracking-wider">
                    {isVi ? 'Đổi tên nhân vật (7 ngày / lần)' : 'Rename Display Name (Once per 7 days)'}
                  </h3>
                  {cooldownMs > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#FFCF99] bg-[#3B2616] border border-[#E8B14C]/55 px-2 py-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      {isVi ? `Còn chờ: ${formatCooldownDuration(cooldownMs)}` : `Cooldown: ${formatCooldownDuration(cooldownMs)}`}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-[#82F5CE] bg-[#163B30] border border-[#82F5CE]/45 px-2 py-0.5">
                      {!myPublic?.hasRenamed
                        ? isVi
                          ? 'Lần đổi đầu tiên miễn phí ngay'
                          : 'First rename available now'
                        : isVi
                          ? 'Có thể đổi tên ngay'
                          : 'Ready to rename'}
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={renameInput}
                    maxLength={24}
                    disabled={cooldownMs > 0 || renameBusy}
                    onChange={(e) => {
                      setRenameInput(e.target.value);
                      setRenameError(null);
                    }}
                    placeholder={isVi ? 'Tên mới (2–24 ký tự)' : 'New name (2–24 chars)'}
                    className="flex-1 min-h-[42px] px-3 text-sm bg-[#23180F] border border-[#C99B49]/70 text-[#FFF2D4] placeholder-[#A8916A] rounded-none disabled:opacity-50"
                  />
                  <button
                    onClick={() => void handleRenameSubmit()}
                    disabled={cooldownMs > 0 || renameBusy || renameInput.trim().length < 2}
                    className="hwf-btn rpg-btn-gold min-h-[42px] px-5 text-xs font-bold rounded-none cursor-pointer disabled:opacity-45"
                  >
                    {renameBusy ? '...' : isVi ? 'Đổi tên' : 'Save Name'}
                  </button>
                </div>

                {renameError && <p className="text-xs text-[#FF9B85]">{renameError}</p>}
                <p className="text-[11px] text-[#B89F72]">
                  {isVi
                    ? 'Quy định được khóa trực tiếp bởi máy chủ Firebase: sau khi đổi tên, bạn phải chờ đúng 7 ngày mới đổi được lần tiếp theo.'
                    : 'Enforced directly by Firestore server time: after renaming, you must wait 7 full days before renaming again.'}
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </ModalShell>
  );
}
