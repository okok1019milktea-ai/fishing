import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Anchor,
  BookOpen,
  Coins,
  Copy,
  Gem,
  Gift,
  LogIn,
  Package,
  RefreshCw,
  ScrollText,
  Settings,
  Shield,
  Shirt,
  Sparkles,
  Ticket,
  UserPlus,
  Users,
  WifiOff,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getElementColor, getRarityColor, t } from './core/i18n';
import { SeededRandom } from './core/rng';
import { BOSSES } from './data/bosses';
import { BAITS, ORBS, RODS } from './data/equipment';
import { FISH_SPECIES } from './data/fish';
import { getIslandMerchant, getRodVisualSpec } from './data/islandRodMerchants';
import { ISLANDS } from './data/islands';
import { QUESTS } from './data/quests';
import { SKILLS } from './data/skills';
import { AnglerPose, ScarfNode } from './engine/characterRig';
import { drawDetailedFish } from './engine/fishArt';
import {
  PIER_END_X,
  PIER_MIN_X,
  PIER_NPCS,
  WORLD_WIDTH,
  renderGameWorld,
} from './engine/renderer2d';
import { getIslandTheme } from './engine/themes';
import { ActiveSkillVfx, WaterRipple, classifySkillVfx } from './engine/vfxSystem';
import { parseInviteInput } from './network/protocol';
import { MultiplayerSnapshot, peerTransport } from './network/transport';
import { audioService } from './services/audioService';
import {
  CONSTANTS,
  classifyTensionZone,
  computeBiteChance,
  computeBossEncounterChance,
  computeBossExp,
  computeCombatDamage,
  computeDerivedStats,
  computeEffectiveCooldown,
  computeElementMult,
  computeFishExp,
  computeFishSellCash,
  computeStunDuration,
  expRequiredForLevel,
  formatBigWeight,
  formatCompactNumber,
  getIslandFishPool,
  getIslandIndex,
  rollFishWeightBigInt,
} from './services/formulas';
import {
  applyExpAndLevelUp,
  buyBait,
  buyReroll,
  buyRod,
  buyTicket,
  claimQuest,
  convertFishToMaterial,
  craftBait,
  equipRod,
  equipSkillToSlot,
  learnSkill,
  progressQuestsOnEvent,
  redeemGiftcode,
  rerollTrait,
  rollGacha,
  sellAllFish,
  sellFishByUid,
  socketOrb,
  togglePinQuest,
  travelToIsland,
  unsocketOrb,
  upgradeRod,
} from './services/gameActions';
import {
  clearAllSaves,
  createInitialProfile,
  hasExistingSave,
  loadProfile,
  saveProfile,
} from './services/saveService';
import {
  ActiveEncounter,
  ActiveModal,
  BannerId,
  CatchResultPayload,
  CaughtFishRecord,
  FishingPhase,
  FloatingNumber,
  GachaHistoryEntry,
  Particle,
  PlayerProfile,
  SettingsState,
  TelegraphShape,
} from './types/game';
import {
  auth,
  cancelDesktopSignIn,
  completeRedirectSignIn,
  isDesktopApp,
  isQuotaError,
  signInWithGoogle,
  signOutGoogle,
} from './services/firebaseClient';
import {
  acceptFriendRequest,
  declineFriendRequest,
  deleteFriendRequest,
  deletePartyInvite,
  ensurePublicProfile,
  fetchFriendProfiles,
  loadCloudProfile,
  removeFriend,
  renamePlayer,
  saveCloudProfile,
  searchPlayers,
  sendFriendRequest,
  sendPartyInvite,
  subscribeFriendRequests,
  subscribeFriendships,
  subscribePartyInvites,
  syncPublicProgress,
  type FriendRequestDoc,
  type FriendshipDoc,
  type PartyInviteDoc,
  type PublicProfileDoc,
} from './services/socialService';
import { CompassModal } from './ui/CompassModal';
import { GachaCutscene, SecretSkillCutscene } from './ui/CutsceneOverlay';
import { FriendsModal } from './ui/FriendsModal';
import { CompassHudIcon, RodIcon, SkillIcon } from './ui/GameIcons';
import { InventoryShopModal } from './ui/InventoryShopModal';
import { IslandRodShopModal } from './ui/IslandRodShopModal';
import { NpcDialogueBox, NpcKind } from './ui/NpcDialogueBox';
import { OfflineIndicator, PWAInstallButton } from './ui/PWAWidgets';
import { SageModal } from './ui/SageModal';
import {
  CodesModal,
  CodexModal,
  MultiplayerModal,
  QuestsModal,
  SettingsModal,
} from './ui/SideModals';
import { SkinStudioModal } from './ui/SkinStudioModal';
import { VirtualJoystick } from './ui/VirtualJoystick';

interface ActiveBuffs {
  tempPower: number;
  tempPowerTimer: number;
  nextSkillMult: number;
  drainHpPerSec: number;
  drainTimer: number;
  dotDamage: number;
  dotInterval: number;
  dotTickTimer: number;
  dotRemaining: number;
  delayedBurstTimer: number;
  delayedBurstDmg: number;
}

const ROD_COLORS: Record<string, string> = {
  Golden: '#F5C45E',
  Steel: '#CBD5E1',
  Jade: '#5EEAD4',
  Obsidian: '#64748B',
  Crimson: '#F87171',
  Void: '#C084FC',
  Azure: '#60A5FA',
};

function getRodVisualColor(rodId: string): string {
  const r = RODS.find((x) => x.id === rodId);
  if (!r) return '#E8B14C';
  for (const [k, c] of Object.entries(ROD_COLORS)) {
    if (r.materialTheme.toLowerCase().includes(k.toLowerCase()) || r.name.toLowerCase().includes(k.toLowerCase())) {
      return c;
    }
  }
  return '#E8D5B5';
}

function CatchFishPreview({ result }: { result: CatchResultPayload }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const render = (now: number) => {
      const c = ref.current;
      if (c) {
        const ctx = c.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, c.width, c.height);
          drawDetailedFish(ctx, c.width * 0.5, c.height * 0.52, {
            name: result.name,
            element: result.element,
            rarity: result.rarity,
            weightKgStr: result.weightKgStr,
            isBoss: result.kind === 'boss',
            time: (now - t0) / 1000,
            overrideScale: result.kind === 'boss' ? 1.25 : 1.35,
          });
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [result]);
  return <canvas ref={ref} width={280} height={116} className="w-full h-28 rounded-none bg-[#24180F] border border-[#DFB45E]/40" />;
}

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile>(() => createInitialProfile());
  const [started, setStarted] = useState(false);
  const [hasSave, setHasSave] = useState(() => hasExistingSave());
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [activeDialogueNpc, setActiveDialogueNpc] = useState<NpcKind | null>(null);
  const [hoveringNpc, setHoveringNpc] = useState(false);
  const [toast, setToast] = useState<{ msg: string; kind: 'info' | 'ok' | 'err' } | null>(null);
  const [lastPulls, setLastPulls] = useState<GachaHistoryEntry[]>([]);
  const [result, setResult] = useState<CatchResultPayload | null>(null);
  const [autoFish, setAutoFish] = useState(false);
  const [gachaCutscene, setGachaCutscene] = useState<{ banner: BannerId; pulls: GachaHistoryEntry[] } | null>(null);
  const [secretCutscene, setSecretCutscene] = useState<{ skillName: string; school: string; rarity: string } | null>(null);
  const [mp, setMp] = useState<MultiplayerSnapshot>(peerTransport.state);
  const [fps, setFps] = useState(60);
  const [saveBytes, setSaveBytes] = useState(0);
  const [lastSavedAt, setLastSavedAt] = useState(0);
  const [customPngImg, setCustomPngImg] = useState<HTMLImageElement | null>(null);

  // Firebase Auth & Social state
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [myPublic, setMyPublic] = useState<PublicProfileDoc | null>(null);
  const [friendships, setFriendships] = useState<FriendshipDoc[]>([]);
  const [friendProfiles, setFriendProfiles] = useState<PublicProfileDoc[]>([]);
  const [incomingReqs, setIncomingReqs] = useState<FriendRequestDoc[]>([]);
  const [outgoingReqs, setOutgoingReqs] = useState<FriendRequestDoc[]>([]);
  const [partyInvites, setPartyInvites] = useState<PartyInviteDoc[]>([]);
  const [friendsInitialTab, setFriendsInitialTab] = useState<'friends' | 'search' | 'requests' | 'account' | undefined>(undefined);
  const cloudLoadedUidRef = useRef<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [checkingOnline, setCheckingOnline] = useState(false);

  const [hud, setHud] = useState({
    phase: 'IDLE' as FishingPhase,
    tension: 0,
    isReeling: false,
    playerHp: 100,
    playerMaxHp: 100,
    playerImmuneSec: 0,
    dodgeCd: 0,
    globalCd: 0,
    skillCds: [0, 0, 0, 0, 0, 0],
    tempPower: 0,
    nearNpcId: null as NpcKind | null,
    encounter: null as ActiveEncounter | null,
  });

  const profileRef = useRef(profile);
  profileRef.current = profile;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rngRef = useRef(new SeededRandom());
  const floatIdRef = useRef(1);
  const vfxIdRef = useRef(1);
  const reelHeldRef = useRef(false);
  const toggleReelRef = useRef(false);
  const keysRef = useRef({ left: false, right: false });
  const joyAxisRef = useRef(0);
  const customPngRef = useRef<HTMLImageElement | null>(null);
  customPngRef.current = customPngImg;
  const mpRef = useRef(mp);
  mpRef.current = mp;
  const startedRef = useRef(started);
  startedRef.current = started;
  const modalRef = useRef<ActiveModal>(activeModal);
  modalRef.current = activeModal;
  const dialogueRef = useRef<NpcKind | null>(activeDialogueNpc);
  dialogueRef.current = activeDialogueNpc;
  const resultRef = useRef<CatchResultPayload | null>(result);
  resultRef.current = result;
  const autoFishRef = useRef(autoFish);
  autoFishRef.current = autoFish;
  const autoCastDelayRef = useRef(0.5);

  useEffect(() => {
    if (activeDialogueNpc) {
      keysRef.current.left = false;
      keysRef.current.right = false;
      joyAxisRef.current = 0;
    }
  }, [activeDialogueNpc]);

  const simRef = useRef({
    time: 0,
    hitStopTimer: 0,
    phase: 'IDLE' as FishingPhase,
    tension: 0,
    snapTimer: 0,
    // Movement & Camera on wide pier
    playerX: 825,
    playerVx: 0,
    facing: 1 as 1 | -1,
    walkCycle: 0,
    stepSoundTimer: 0,
    cameraX: 0,
    nearNpcId: null as NpcKind | null,
    // Pose overrides
    castAnimTimer: 0,
    skillPoseTimer: 0,
    dodgeFlashTimer: 0,
    // Rod & Water Physics
    rodBend: 0,
    rodBendVel: 0,
    breachHeight: 0,
    breachVel: 0,
    breachTimer: 2.2,
    scarfNodes: Array.from({ length: 6 }, (_, i) => ({ x: 825 - i * 8, y: 260 })) as ScarfNode[],
    bobberProgress: 0,
    bobberDip: 0,
    waitTimer: 0,
    biteWindowTimer: 0,
    reelTickTimer: 0,
    playerHp: 100,
    playerImmunityTimer: 0,
    dodgeCd: 0,
    globalCd: 0,
    skillCds: [0, 0, 0, 0, 0, 0],
    shakeAmount: 0,
    encounter: null as ActiveEncounter | null,
    buffs: {
      tempPower: 0,
      tempPowerTimer: 0,
      nextSkillMult: 1,
      drainHpPerSec: 0,
      drainTimer: 0,
      dotDamage: 0,
      dotInterval: 1,
      dotTickTimer: 0,
      dotRemaining: 0,
      delayedBurstTimer: 0,
      delayedBurstDmg: 0,
    } as ActiveBuffs,
    particles: [] as Particle[],
    floatingNumbers: [] as FloatingNumber[],
    skillVfxs: [] as ActiveSkillVfx[],
    ripples: [] as WaterRipple[],
    netSyncTimer: 0,
  });

  const stats = useMemo(() => computeDerivedStats(profile), [profile]);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const currentIsland = useMemo(
    () => ISLANDS.find((i) => i.id === profile.currentIslandId) ?? ISLANDS[0],
    [profile.currentIslandId]
  );
  const loc = profile.settings.locale;

  // Keep custom PNG HTMLImageElement synced
  useEffect(() => {
    const url = profile.customSkin?.customPngDataUrl;
    if (!url) {
      setCustomPngImg(null);
      return;
    }
    const img = new Image();
    img.onload = () => setCustomPngImg(img);
    img.src = url;
  }, [profile.customSkin?.customPngDataUrl]);

  const notify = useCallback((msg: string, kind: 'info' | 'ok' | 'err' = 'info') => {
    setToast({ msg, kind });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2900);
    return () => clearTimeout(id);
  }, [toast]);

  const getCastTargetWorld = useCallback(() => {
    const sim = simRef.current;
    const castDist = 250 + Math.max(0, (sim.playerX - PIER_MIN_X) * 0.25);
    const tx = Math.min(WORLD_WIDTH - 120, Math.max(PIER_END_X + 120, sim.playerX + sim.facing * castDist));
    const h = canvasRef.current?.clientHeight ?? 600;
    const horizonY = h * 0.55;
    const ty = horizonY + (h - horizonY) * 0.42;
    return { x: tx, y: ty };
  }, []);

  const spawnBurstWorld = useCallback((wx: number, wy: number, color: string, count = 16, speed = 150, gravity = 280) => {
    const arr = simRef.current.particles;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * speed;
      arr.push({
        x: wx,
        y: wy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        size: 2.5 + Math.random() * 4,
        color,
        alpha: 0.95,
        life: 0.42 + Math.random() * 0.45,
        maxLife: 0.87,
        gravity,
      });
    }
    if (arr.length > 260) arr.splice(0, arr.length - 260);
  }, []);

  const spawnWaterPlume = useCallback((wx: number, wy: number, strength = 1) => {
    const arr = simRef.current.particles;
    const count = Math.round(16 * strength);
    for (let i = 0; i < count; i++) {
      arr.push({
        x: wx + (Math.random() - 0.5) * 38,
        y: wy + 8,
        vx: (Math.random() - 0.5) * 140 * strength,
        vy: -(110 + Math.random() * 190 * strength),
        size: 2.8 + Math.random() * 4.2,
        color: i % 3 === 0 ? '#FFFFFF' : '#BDF2EE',
        alpha: 0.92,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        gravity: 480,
      });
    }
    simRef.current.ripples.push({
      x: wx,
      y: wy + 12,
      radius: 16,
      maxRadius: 95 * strength,
      alpha: 0.9,
      color: '#DDF8F5',
    });
  }, []);

  const spawnFloatWorld = useCallback((wx: number, wy: number, text: string, color: string, size = 18) => {
    simRef.current.floatingNumbers.push({
      id: floatIdRef.current++,
      x: wx + (Math.random() - 0.5) * 38,
      y: wy + (Math.random() - 0.5) * 14,
      vy: -62,
      text,
      color,
      life: 1.05,
      maxLife: 1.05,
      size,
    });
  }, []);

  const spawnSkillVfx = useCallback((wx: number, wy: number, school: string, isHeavy: boolean) => {
    const color = getElementColor(school);
    simRef.current.skillVfxs.push({
      id: vfxIdRef.current++,
      kind: classifySkillVfx(school, isHeavy),
      x: wx,
      y: wy,
      color,
      secondary: '#E8B14C',
      life: isHeavy ? 0.85 : 0.62,
      maxLife: isHeavy ? 0.85 : 0.62,
      scale: isHeavy ? 1.4 : 1.08,
    });
  }, []);

  // Load save on boot
  useEffect(() => {
    loadProfile().then(({ profile: loaded, restoredFromBackup, isNew }) => {
      setProfile(loaded);
      setHasSave(!isNew);
      simRef.current.playerHp = computeDerivedStats(loaded).maxHp;
      audioService.setSettings(
        loaded.settings.masterVolume,
        loaded.settings.musicVolume,
        loaded.settings.sfxVolume,
        loaded.settings.muted
      );
      if (restoredFromBackup) {
        notify(
          loaded.settings.locale === 'vi'
            ? 'Đã khôi phục dữ liệu từ bản sao lưu an toàn.'
            : 'Recovered progress from backup save.',
          'ok'
        );
      }
    });
    const unsub = peerTransport.subscribe(setMp);
    const onBlur = () => {
      audioService.setDucked(true);
      reelHeldRef.current = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
    };
    const onFocus = () => audioService.setDucked(false);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    return () => {
      unsub();
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, [notify]);

  useEffect(() => {
    const s = profile.settings;
    document.documentElement.style.fontSize = `${s.fontScale}%`;
    document.body.classList.toggle('high-contrast', s.highContrast);
    document.body.classList.toggle('reduce-motion', s.reducedMotion);
    audioService.setSettings(s.masterVolume, s.musicVolume, s.sfxVolume, s.muted);
  }, [profile.settings]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      saveProfile(profile).then((res) => {
        if (res.saved) {
          setSaveBytes(res.estimatedBytes);
          setLastSavedAt(Date.now());
        }
      });
    }, 650);
    return () => clearTimeout(id);
  }, [profile]);

  // Mandatory Online Connectivity Monitor
  useEffect(() => {
    const onUp = () => setIsOnline(true);
    const onDown = () => {
      setIsOnline(false);
      setAutoFish(false);
    };
    window.addEventListener('online', onUp);
    window.addEventListener('offline', onDown);
    return () => {
      window.removeEventListener('online', onUp);
      window.removeEventListener('offline', onDown);
    };
  }, []);

  const handleRetryOnline = useCallback(async () => {
    setCheckingOnline(true);
    try {
      const ok = navigator.onLine;
      setIsOnline(ok);
      if (ok) {
        notify(loc === 'vi' ? 'Đã kết nối lại Internet!' : 'Back online!', 'ok');
      } else {
        notify(loc === 'vi' ? 'Vẫn chưa có kết nối Internet.' : 'Still offline.', 'err');
      }
    } finally {
      setCheckingOnline(false);
    }
  }, [loc, notify]);

  // Auth listener & initial profile/cloud save hydration
  useEffect(() => {
    void completeRedirectSignIn().then((res) => {
      if (res.error) {
        const detail = res.code ? ` (${res.code})` : '';
        setAuthError(
          loc === 'vi'
            ? `Đăng nhập Google thất bại${detail}: ${res.error}`
            : `Google sign-in failed${detail}: ${res.error}`
        );
      }
    });

    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user) {
        setAuthError(null);
      } else {
        cloudLoadedUidRef.current = null;
        setMyPublic(null);
        setFriendships([]);
        setFriendProfiles([]);
        setIncomingReqs([]);
        setOutgoingReqs([]);
        setPartyInvites([]);
        setStarted(false);
        setActiveModal(null);
        setAutoFish(false);
      }
    });
    return unsub;
  }, [loc]);

  useEffect(() => {
    const uid = authUser?.uid;
    if (!authReady || !uid) return;
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const pub = await ensurePublicProfile(
          uid,
          authUser.displayName || profileRef.current.displayName,
          authUser.photoURL,
          profileRef.current,
          statsRef.current.rodPower
        );
        if (cancelled) return;
        setMyPublic(pub);
        setProfile((p) => (p.displayName !== pub.displayName ? { ...p, displayName: pub.displayName } : p));

        if (cloudLoadedUidRef.current !== uid) {
          cloudLoadedUidRef.current = uid;
          const cloud = await loadCloudProfile(uid);
          if (!cancelled && cloud && cloud.revision > profileRef.current.revision) {
            setProfile((prev) => ({
              ...prev,
              ...cloud.profileData,
              displayName: pub.displayName,
              playerId: uid,
              settings: { ...prev.settings, ...(cloud.profileData.settings ?? {}) },
              customSkin: {
                ...prev.customSkin,
                ...(cloud.profileData.customSkin ?? {}),
                colors: { ...prev.customSkin.colors, ...(cloud.profileData.customSkin?.colors ?? {}) },
                customPngDataUrl: prev.customSkin.customPngDataUrl,
              },
              revision: cloud.revision,
            }));
            notify(loc === 'vi' ? 'Đã đồng bộ tiến trình từ đám mây!' : 'Cloud save synced!', 'ok');
          }
        }
      } catch (err) {
        if (isQuotaError(err)) {
          notify(
            loc === 'vi'
              ? 'Đã vượt hạn mức Firebase hôm nay (sẽ đặt lại vào ngày mai).'
              : 'Firebase daily quota exceeded (resets midnight Pacific).',
            'err'
          );
        }
      }
    };
    void bootstrap();

    const unsubReqs = subscribeFriendRequests(uid, (inc, out) => {
      setIncomingReqs(inc);
      setOutgoingReqs(out);
    });
    const unsubFriends = subscribeFriendships(uid, (list) => {
      setFriendships(list);
    });
    const unsubInvites = subscribePartyInvites(uid, (list) => {
      setPartyInvites(list);
    });

    return () => {
      cancelled = true;
      unsubReqs();
      unsubFriends();
      unsubInvites();
    };
  }, [authReady, authUser?.uid, authUser?.displayName, authUser?.photoURL, loc, notify]);

  // Batch-load public profiles for accepted friends
  useEffect(() => {
    const uid = authUser?.uid;
    if (!uid) return;
    const friendUids = friendships.map((f) => (f.uidA === uid ? f.uidB : f.uidA)).filter(Boolean);
    if (friendUids.length === 0) {
      setFriendProfiles([]);
      return;
    }
    let cancelled = false;
    void fetchFriendProfiles(friendUids).then((list) => {
      if (!cancelled) setFriendProfiles(list);
    });
    return () => {
      cancelled = true;
    };
  }, [authUser?.uid, friendships]);

  // Debounced cloud save + public progress sync (>= 2.5s)
  useEffect(() => {
    const uid = authUser?.uid;
    if (!authReady || !uid || !myPublic) return;
    const timer = window.setTimeout(() => {
      void Promise.all([
        saveCloudProfile(uid, profile),
        syncPublicProgress(uid, profile, statsRef.current.rodPower, authUser?.photoURL),
      ]).catch((err) => {
        if (isQuotaError(err)) {
          notify(
            loc === 'vi'
              ? 'Đã vượt hạn mức Firebase hôm nay.'
              : 'Firebase daily quota exceeded.',
            'err'
          );
        }
      });
    }, 2500);
    return () => clearTimeout(timer);
  }, [authReady, authUser?.uid, authUser?.photoURL, myPublic, profile, loc, notify]);

  const handleSignInGoogle = useCallback(async () => {
    if (!navigator.onLine) {
      setIsOnline(false);
      const offlineMsg = loc === 'vi' ? 'Cần kết nối Internet để đăng nhập Google.' : 'Internet required to sign in.';
      setAuthError(offlineMsg);
      notify(offlineMsg, 'err');
      return;
    }
    setAuthError(null);
    setAuthBusy(true);
    try {
      const user = await signInWithGoogle();
      if (user) {
        setAuthError(null);
        notify(loc === 'vi' ? 'Đăng nhập Google thành công!' : 'Signed in with Google!', 'ok');
      }
    } catch (e) {
      const code = (e as { code?: string })?.code || '';
      const msg = e instanceof Error ? e.message : '';
      const cancelled =
        code.includes('popup-closed-by-user') ||
        code.includes('cancelled-by-user') ||
        msg.includes('popup-closed-by-user');
      if (!cancelled) {
        const detail = code ? ` (${code})` : '';
        const text =
          loc === 'vi'
            ? `Đăng nhập Google thất bại${detail}: ${msg || 'Vui lòng thử lại.'}`
            : `Google sign-in failed${detail}: ${msg || 'Please try again.'}`;
        setAuthError(text);
        notify(text, 'err');
      }
    } finally {
      setAuthBusy(false);
    }
  }, [loc, notify]);

  const handleSignOutGoogle = useCallback(async () => {
    await signOutGoogle();
    setStarted(false);
    setActiveModal(null);
    notify(loc === 'vi' ? 'Đã đăng xuất.' : 'Signed out.', 'info');
  }, [loc, notify]);

  const handleInviteFriendToParty = useCallback(
    async (friend: PublicProfileDoc) => {
      if (!authUser || !myPublic) return;
      const localPeer = {
        playerId: authUser.uid,
        displayName: myPublic.displayName,
        islandId: profileRef.current.currentIslandId,
        x: Math.round(simRef.current.playerX),
        y: 0.52,
        facing: simRef.current.facing,
        moving: false,
        fishingPhase: simRef.current.phase,
        rodId: profileRef.current.equippedRodId,
        level: profileRef.current.level,
        rodPower: statsRef.current.rodPower,
        ready: false,
      };
      let hostPeerId = mpRef.current.isHost ? mpRef.current.myPeerId : null;
      let roomId = mpRef.current.isHost ? mpRef.current.roomId : null;

      if (!hostPeerId || !roomId) {
        peerTransport.hostRoom(localPeer);
        notify(loc === 'vi' ? 'Đang mở phòng Party...' : 'Opening Party room...', 'info');
        for (let i = 0; i < 30; i++) {
          await new Promise((r) => setTimeout(r, 200));
          if (peerTransport.state.isHost && peerTransport.state.myPeerId && peerTransport.state.roomId) {
            hostPeerId = peerTransport.state.myPeerId;
            roomId = peerTransport.state.roomId;
            break;
          }
        }
      }
      if (!hostPeerId || !roomId) {
        notify(loc === 'vi' ? 'Không thể mở phòng PeerJS lúc này.' : 'Could not open PeerJS room.', 'err');
        return;
      }
      await sendPartyInvite(authUser.uid, myPublic.displayName, friend.uid, hostPeerId, roomId);
      notify(
        loc === 'vi' ? `Đã gửi lời mời Party tới ${friend.displayName}!` : `Party invite sent to ${friend.displayName}!`,
        'ok'
      );
    },
    [authUser, myPublic, loc, notify]
  );

  useEffect(() => {
    if (!started) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('host')) {
      setActiveModal('multiplayer');
      notify(loc === 'vi' ? 'Đã phát hiện liên kết phòng mời PeerJS.' : 'Detected PeerJS room invite link.', 'info');
    }
  }, [started, loc, notify]);

  const finishEncounter = useCallback(
    (success: boolean, reason: string) => {
      const sim = simRef.current;
      const enc = sim.encounter;
      if (!enc) return;

      const curProfile = profileRef.current;
      const island = ISLANDS.find((i) => i.id === curProfile.currentIslandId) ?? ISLANDS[0];
      const islIdx = getIslandIndex(island.id);
      const durationSec = Math.max(0.5, (Date.now() - enc.startedAt) / 1000);
      const target = getCastTargetWorld();

      reelHeldRef.current = false;
      toggleReelRef.current = false;
      sim.buffs = {
        tempPower: 0, tempPowerTimer: 0, nextSkillMult: 1, drainHpPerSec: 0, drainTimer: 0,
        dotDamage: 0, dotInterval: 1, dotTickTimer: 0, dotRemaining: 0, delayedBurstTimer: 0, delayedBurstDmg: 0,
      };

      if (!success) {
        audioService.playSnap();
        sim.phase = 'RESULT';
        sim.tension = 0;
        sim.snapTimer = 0;
        sim.shakeAmount = 16;
        sim.playerHp = statsRef.current.maxHp;
        setResult({
          encounterId: enc.encounterId, success: false, reason, kind: enc.kind, entityId: enc.entityId,
          name: enc.name, rarity: enc.rarity, element: enc.element, weightKgStr: enc.weightKgStr,
          quality: enc.quality, expGained: 0, cashEstimate: 0, materialDropped: null, orbDropped: null,
          skillDropped: null, leveledUp: false, newLevel: curProfile.level, durationSec,
        });
        if (reason === 'line_break') {
          setProfile((p) => ({ ...p, lineBreaks: p.lineBreaks + 1 }));
        }
        return;
      }

      audioService.playVictory();
      spawnWaterPlume(target.x, target.y, 1.8);
      spawnBurstWorld(target.x, target.y - 25, '#FFE285', 32, 220, 220);
      spawnSkillVfx(target.x, target.y - 16, 'Light', true);
      sim.phase = 'RESULT';
      sim.tension = 0;
      sim.snapTimer = 0;

      const rng = rngRef.current;
      let expGained = 0;
      let cashEstimate = 0;
      let materialDropped: string | null = null;
      let orbDropped: string | null = null;
      let skillDropped: string | null = null;
      let crystalsGain = 0;
      let ticketsGain = 0;

      if (enc.kind === 'fish') {
        const fishData = FISH_SPECIES.find((f) => f.id === enc.entityId) ?? FISH_SPECIES[0];
        expGained = computeFishExp(Number(enc.weightKgStr), islIdx, enc.rarity);
        cashEstimate = computeFishSellCash(fishData, enc.weightKgStr, enc.quality, island.marketFactor);
        if (rng.chance(Math.min(0.85, (fishData.materialDropChancePercent / 100) * statsRef.current.luckMult))) {
          materialDropped = fishData.lootMaterial;
        }
        if (rng.chance(0.08 * statsRef.current.luckMult)) {
          orbDropped = ORBS[rng.int(0, Math.min(ORBS.length - 1, islIdx + 3))].id;
        }
      } else {
        const bossData = BOSSES.find((b) => b.id === enc.entityId) ?? BOSSES[0];
        expGained = computeBossExp(bossData.requiredLevel, 1.25);
        cashEstimate = Math.round(bossData.referenceRewardCash * island.marketFactor);
        materialDropped = `BOSS_MAT_${bossData.id}`;
        crystalsGain = 1 + Math.floor(islIdx / 4);
        if (rng.chance(0.35)) ticketsGain = 1;
        if (rng.chance(0.28)) orbDropped = ORBS[rng.int(0, Math.min(ORBS.length - 1, islIdx + 6))].id;
        if (rng.chance(0.18)) {
          const skPool = SKILLS.filter((s) => s.requiredLevel <= curProfile.level + 25);
          if (skPool.length > 0) skillDropped = skPool[rng.int(0, skPool.length - 1)].id;
        }
      }

      const caughtRecord: CaughtFishRecord = {
        uid: `cf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        speciesId: enc.entityId,
        name: enc.name,
        rarity: enc.rarity,
        element: enc.element,
        islandId: enc.islandId,
        weightKgStr: enc.weightKgStr,
        quality: enc.quality,
        sellCashStr: String(cashEstimate),
        caughtAt: Date.now(),
        isBoss: enc.kind === 'boss',
      };

      const prevLv = curProfile.level;
      let nextLevel = prevLv;
      setProfile((prev) => {
        const leveled = applyExpAndLevelUp(prev, expGained);
        nextLevel = leveled.profile.level;
        let p = {
          ...leveled.profile,
          cash: enc.kind === 'boss' ? leveled.profile.cash + cashEstimate : leveled.profile.cash,
          crystals: leveled.profile.crystals + crystalsGain,
          tickets: leveled.profile.tickets + ticketsGain,
          totalCatches: leveled.profile.totalCatches + (enc.kind === 'fish' ? 1 : 0),
          totalBossDefeats: leveled.profile.totalBossDefeats + (enc.kind === 'boss' ? 1 : 0),
          caughtFish: enc.kind === 'fish' ? [caughtRecord, ...leveled.profile.caughtFish] : leveled.profile.caughtFish,
        };
        if (materialDropped) p = { ...p, materials: { ...p.materials, [materialDropped]: (p.materials[materialDropped] ?? 0) + 1 } };
        if (orbDropped) p = { ...p, orbs: { ...p.orbs, [orbDropped]: (p.orbs[orbDropped] ?? 0) + 1 } };
        if (skillDropped && !p.learnedSkillIds.includes(skillDropped)) {
          p = { ...p, learnedSkillIds: [...p.learnedSkillIds, skillDropped] };
        }
        if (enc.kind === 'fish') {
          const prevCodex = p.fishCodex[enc.entityId];
          let bestW = enc.weightKgStr;
          try { if (prevCodex && BigInt(prevCodex.bestWeightKgStr) > BigInt(bestW)) bestW = prevCodex.bestWeightKgStr; } catch { /* ignore */ }
          p = {
            ...p,
            fishCodex: {
              ...p.fishCodex,
              [enc.entityId]: {
                caughtCount: (prevCodex?.caughtCount ?? 0) + 1,
                bestWeightKgStr: bestW,
                firstCaughtAt: prevCodex?.firstCaughtAt ?? Date.now(),
              },
            },
          };
          p = progressQuestsOnEvent(p, 'catch', 1);
        } else {
          const prevBC = p.bossCodex[enc.entityId];
          p = {
            ...p,
            bossCodex: {
              ...p.bossCodex,
              [enc.entityId]: {
                defeatedCount: (prevBC?.defeatedCount ?? 0) + 1,
                bestTimeSec: prevBC ? Math.min(prevBC.bestTimeSec, durationSec) : durationSec,
                firstDefeatedAt: prevBC?.firstDefeatedAt ?? Date.now(),
              },
            },
          };
          p = progressQuestsOnEvent(p, 'boss', 1);
        }
        return p;
      });

      sim.playerHp = statsRef.current.maxHp;
      setResult({
        encounterId: enc.encounterId, success: true, reason: enc.kind === 'boss' ? 'boss_defeated' : 'caught',
        kind: enc.kind, entityId: enc.entityId, name: enc.name, rarity: enc.rarity, element: enc.element,
        weightKgStr: enc.weightKgStr, quality: enc.quality, expGained, cashEstimate, materialDropped,
        orbDropped, skillDropped, caughtRecord, leveledUp: nextLevel > prevLv, newLevel: nextLevel, durationSec,
      });
    },
    [getCastTargetWorld, spawnBurstWorld, spawnSkillVfx, spawnWaterPlume]
  );

  const handleCast = useCallback(() => {
    const sim = simRef.current;
    if (sim.phase !== 'IDLE' || modalRef.current || dialogueRef.current || resultRef.current) return;
    sim.facing = 1;
    audioService.playCast();
    sim.phase = 'CASTING';
    sim.castAnimTimer = 0.52; // windup -> whip
    sim.bobberProgress = 0;
    sim.tension = 0;
    sim.snapTimer = 0;
    sim.encounter = null;
    sim.playerHp = statsRef.current.maxHp;
    setProfile((p) => progressQuestsOnEvent({ ...p, totalCasts: p.totalCasts + 1 }, 'cast', 1));
  }, []);

  const handleCancelCast = useCallback(() => {
    const sim = simRef.current;
    if (sim.phase === 'WAITING_FOR_BITE' || sim.phase === 'CASTING' || sim.phase === 'BITE') {
      sim.phase = 'IDLE';
      sim.bobberProgress = 0;
      sim.bobberDip = 0;
      sim.encounter = null;
      audioService.playClick();
    }
  }, []);

  const handleHook = useCallback(() => {
    const sim = simRef.current;
    if (sim.phase !== 'BITE') return;
    const target = getCastTargetWorld();
    audioService.playHook();
    spawnWaterPlume(target.x, target.y, 1.45);
    sim.shakeAmount = 8;

    const curProfile = profileRef.current;
    const ds = statsRef.current;
    const rng = rngRef.current;
    const bait = curProfile.equippedBaitId ? BAITS.find((b) => b.id === curProfile.equippedBaitId) : null;

    if (bait && (curProfile.baits[bait.id] ?? 0) > 0) {
      setProfile((p) => ({
        ...p,
        baits: { ...p.baits, [bait.id]: Math.max(0, (p.baits[bait.id] ?? 0) - 1) },
      }));
    }

    const islandBosses = BOSSES.filter((b) => b.islandId === curProfile.currentIslandId);
    const primaryBoss = islandBosses[0] ?? BOSSES[0];
    const bossChance = computeBossEncounterChance(
      primaryBoss.encounterChancePercent,
      bait?.bossEncounterMultiplier ?? 1,
      ds.luckMult
    );
    const isBoss = islandBosses.length > 0 && rng.chance(bossChance);

    if (isBoss) {
      const b = islandBosses[rng.int(0, islandBosses.length - 1)];
      audioService.playBossTelegraph();
      spawnSkillVfx(target.x, target.y - 10, b.element, true);
      spawnFloatWorld(target.x, target.y - 68, t(curProfile.settings.locale, 'bossIncoming'), '#FFD27D', 24);
      sim.encounter = {
        encounterId: `boss_${b.id}_${Date.now()}`, kind: 'boss', entityId: b.id, name: b.name,
        rarity: b.rarity, element: b.element, weakness: b.elementWeakness, islandId: b.islandId,
        maxHp: b.hp, hp: b.hp, shieldHp: 0, armor: b.armor,
        tensionDamagePerSec: 18 + getIslandIndex(b.islandId) * 4,
        attackDamage: b.damagePerConfirmedHit, attackCooldown: Math.max(2.6, b.attackCooldownSeconds),
        attackTimer: 2.2, weightKgStr: String(5000 + getIslandIndex(b.islandId) * 25000),
        quality: 'Superior', phaseIndex: 0, phaseName: b.phases[0]?.name ?? 'Opening',
        telegraphShape: 'wide_sweep', telegraphDuration: Math.max(0.75, b.attackSequence.telegraphSeconds),
        telegraphTimer: 0, attackActiveTimer: 0, recoveryTimer: 0, chainHitsLeft: 0,
        chainCadenceTimer: 0, hitFlashTimer: 0, invulnerable: false, stunTimer: 0,
        stunResistance: b.stunResistance, stunHistoryTimestamps: [], startedAt: Date.now(), comboDamageDealt: 0,
      };
      sim.breachVel = 240;
    } else {
      const pool = getIslandFishPool(curProfile.currentIslandId);
      const list = pool.length > 0 ? pool : FISH_SPECIES.slice(0, 10);
      const weights = list.map((f) => f.spawnChancePercent * (f.rarity === 'Common' ? 1 : ds.luckMult));
      const f = rng.pickWeighted(list, weights);
      const rolled = rollFishWeightBigInt(f, bait?.weightBonus ?? 0, 0, rng);
      sim.encounter = {
        encounterId: `fish_${f.id}_${Date.now()}`, kind: 'fish', entityId: f.id, name: f.name,
        rarity: f.rarity, element: f.element, weakness: f.elementWeakness, islandId: f.islandId,
        maxHp: f.hp, hp: f.hp, shieldHp: 0, armor: 0, tensionDamagePerSec: f.tensionDamagePerSecond,
        attackDamage: 0, attackCooldown: f.attackCooldownSeconds, attackTimer: f.attackCooldownSeconds,
        weightKgStr: rolled.weightKgStr, quality: rolled.quality, phaseIndex: 0, phaseName: '',
        telegraphShape: 'wide_sweep', telegraphDuration: 1, telegraphTimer: 0, attackActiveTimer: 0,
        recoveryTimer: 0, chainHitsLeft: 0, chainCadenceTimer: 0, hitFlashTimer: 0, invulnerable: false,
        stunTimer: 0, stunResistance: 0, stunHistoryTimestamps: [], startedAt: Date.now(), comboDamageDealt: 0,
      };
      sim.breachVel = 165;
    }

    sim.phase = 'REEL_COMBAT';
    sim.tension = 36;
    sim.snapTimer = 0;
    sim.breachTimer = 2.6;
  }, [getCastTargetWorld, spawnFloatWorld, spawnSkillVfx, spawnWaterPlume]);

  const handleDodge = useCallback(() => {
    const sim = simRef.current;
    if (sim.dodgeCd > 0) return;
    if (sim.phase !== 'REEL_COMBAT' && sim.phase !== 'BOSS_TELEGRAPH' && sim.phase !== 'BOSS_ATTACK') return;
    audioService.playDodge();
    sim.playerImmunityTimer = Math.max(sim.playerImmunityTimer, CONSTANTS.DODGE_IMMUNITY_SEC);
    sim.dodgeFlashTimer = 0.34;
    sim.dodgeCd = CONSTANTS.DODGE_COOLDOWN_SEC;
    sim.tension = Math.max(15, sim.tension - 8);
    const h = canvasRef.current?.clientHeight ?? 600;
    spawnFloatWorld(sim.playerX, h * 0.42, 'DODGE!', '#7CEFD0', 17);
  }, [spawnFloatWorld]);

  const handleCastSkill = useCallback(
    (slotIdx: number) => {
      const sim = simRef.current;
      const enc = sim.encounter;
      if (!enc || (sim.phase !== 'REEL_COMBAT' && sim.phase !== 'BOSS_TELEGRAPH' && sim.phase !== 'BOSS_ATTACK')) return;
      if (sim.globalCd > 0 || sim.skillCds[slotIdx] > 0) return;

      const curProfile = profileRef.current;
      const ds = statsRef.current;
      if (slotIdx >= ds.unlockedSkillSlots) return;
      const skId = curProfile.equippedSkillIds[slotIdx];
      if (!skId) return;
      const sk = SKILLS.find((s) => s.id === skId);
      if (!sk) return;

      const isHeavy = sk.damageMultiplier >= 2 || sk.stunSeconds >= 5 || sk.rarity === 'Secret' || sk.rarity === 'Mythical';
      const triggersCutscene =
        sk.rarity === 'Secret' || (sk.rarity === 'Mythical' && (sk.damageMultiplier >= 3 || sk.stunSeconds >= 6));
      const target = getCastTargetWorld();
      if (triggersCutscene) {
        audioService.playSecretCutscene();
        setSecretCutscene({ skillName: sk.name, school: sk.school, rarity: sk.rarity });
      } else {
        audioService.playSkillCast(isHeavy);
      }
      sim.skillPoseTimer = 0.45;
      sim.globalCd = CONSTANTS.GLOBAL_COOLDOWN;
      sim.skillCds[slotIdx] = computeEffectiveCooldown(sk.cooldownSeconds, ds.cdr);

      const h = canvasRef.current?.clientHeight ?? 600;
      if (sk.healFlat > 0) {
        sim.playerHp = Math.min(ds.maxHp, sim.playerHp + sk.healFlat);
        spawnFloatWorld(sim.playerX, h * 0.38, `+${sk.healFlat} HP`, '#7CEFD0', 17);
      }
      if (sk.bossDamageImmunity) {
        const dur = Math.max(2.5, sk.effectDurationSeconds || 3.5);
        sim.playerImmunityTimer = Math.max(sim.playerImmunityTimer, dur);
        spawnFloatWorld(sim.playerX, h * 0.32, 'IMMUNE', '#FFE285', 16);
      }
      if (sk.temporaryRodPower > 0) {
        sim.buffs.tempPower = sk.temporaryRodPower;
        sim.buffs.tempPowerTimer = sk.temporaryPowerDurationSeconds || 10;
        spawnFloatWorld(sim.playerX, h * 0.27, `+${sk.temporaryRodPower} PWR`, '#F59E0B', 18);
      }
      if (sk.selfHpDrainPerSecond > 0) {
        sim.buffs.drainHpPerSec = sk.selfHpDrainPerSecond;
        sim.buffs.drainTimer = sk.temporaryPowerDurationSeconds || 10;
      }

      spawnSkillVfx(target.x, target.y - sim.breachHeight - 10, sk.school, isHeavy);
      spawnWaterPlume(target.x, target.y, isHeavy ? 1.55 : 1.0);

      const blocked = enc.invulnerable && !sk.bypassBossInvincibility;
      if (blocked) {
        spawnFloatWorld(target.x, target.y - 54, 'INVULNERABLE', '#9CEEFF', 19);
        return;
      }

      const islandObj = ISLANDS.find((i) => i.id === enc.islandId);
      const elemMult = computeElementMult(sk.school, enc.weakness, enc.element);
      const hit = computeCombatDamage({
        baseDamage: ds.baseDamage,
        skillMultiplier: sk.damageMultiplier,
        rodPower: ds.rodPower,
        tempPower: sim.buffs.tempPower,
        targetPower: islandObj?.requiredRodPower ?? 0,
        targetArmor: enc.armor,
        armorBreak: ds.armorBreak,
        targetMaxHp: enc.maxHp,
        isFinalBoss: enc.entityId === 'BOSS-066' || enc.entityId === 'BOSS-070',
        elementMult: elemMult,
        damageBonusMult: ds.damageBonusMult,
        elementalDamageBonus: ds.elementalDamageBonus,
        nextSkillMult: sim.buffs.nextSkillMult,
        critChance: ds.critChance,
        critDamageMult: ds.critDamageMult,
        rng: rngRef.current,
      });
      sim.buffs.nextSkillMult = sk.nextSkillDamageMultiplier > 1 ? sk.nextSkillDamageMultiplier : 1;

      enc.hp = Math.max(0, enc.hp - hit.damage);
      enc.hitFlashTimer = 0.5;
      sim.shakeAmount = hit.isCrit || isHeavy ? 14 : 7;
      if (hit.isCrit || isHeavy) sim.hitStopTimer = 0.055; // punchy micro hit-stop!
      sim.rodBendVel -= 65;

      audioService.playHit(hit.isCrit);
      spawnBurstWorld(target.x, target.y - sim.breachHeight - 10, getElementColor(sk.school), hit.isCrit ? 26 : 14, 190, 200);
      spawnFloatWorld(
        target.x,
        target.y - sim.breachHeight - 52,
        hit.isCrit ? `${formatCompactNumber(hit.damage)}!` : formatCompactNumber(hit.damage),
        hit.isCrit ? '#FFE278' : '#FFFFFF',
        hit.isCrit ? 26 : 19
      );

      if (sk.damageOverTimeMultiplierPerTick > 0) {
        sim.buffs.dotDamage = Math.max(12, Math.round(hit.damage * sk.damageOverTimeMultiplierPerTick));
        sim.buffs.dotInterval = Math.max(0.4, sk.damageOverTimeIntervalSeconds || 1);
        sim.buffs.dotTickTimer = sim.buffs.dotInterval;
        sim.buffs.dotRemaining = sk.effectDurationSeconds || 10;
      }
      if (sk.delayedBurstAfterSeconds > 0) {
        sim.buffs.delayedBurstTimer = sk.delayedBurstAfterSeconds;
        sim.buffs.delayedBurstDmg = Math.max(50, Math.round(hit.damage * ((sk.delayedBurstCurrentDamagePercent || 50) / 100)));
      }
      if (sk.stunSeconds > 0) {
        const effStun = computeStunDuration(sk.stunSeconds, enc.stunResistance, enc.stunHistoryTimestamps, sim.time);
        enc.stunTimer = Math.max(enc.stunTimer, effStun);
        enc.stunHistoryTimestamps = [...enc.stunHistoryTimestamps.slice(-5), sim.time];
        if (sim.phase === 'BOSS_TELEGRAPH') sim.phase = 'REEL_COMBAT';
        spawnFloatWorld(target.x, target.y - 82, `STUN ${effStun.toFixed(1)}s`, '#FFE285', 17);
      }

      sim.tension = Math.max(20, sim.tension - 6);
      if (enc.hp <= 0) {
        finishEncounter(true, enc.kind === 'boss' ? 'boss_defeated' : 'caught');
      }
    },
    [finishEncounter, getCastTargetWorld, spawnBurstWorld, spawnFloatWorld, spawnSkillVfx, spawnWaterPlume]
  );

  // Keyboard controls (including A/D & Arrow movement + E to talk to NPCs!)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (!startedRef.current || modalRef.current || dialogueRef.current || resultRef.current) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') keysRef.current.left = true;
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') keysRef.current.right = true;
      else if (e.code === 'KeyE') {
        const near = simRef.current.nearNpcId;
        if (near && simRef.current.phase === 'IDLE') {
          setActiveDialogueNpc(near);
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        const ph = simRef.current.phase;
        if (ph === 'IDLE') handleCast();
        else if (ph === 'BITE') handleHook();
        else if (ph === 'REEL_COMBAT' || ph === 'BOSS_TELEGRAPH' || ph === 'BOSS_ATTACK') reelHeldRef.current = true;
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        handleDodge();
      } else if (e.key >= '1' && e.key <= '6') {
        handleCastSkill(Number(e.key) - 1);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') keysRef.current.left = false;
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') keysRef.current.right = false;
      else if (e.code === 'Space') reelHeldRef.current = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [handleCast, handleHook, handleDodge, handleCastSkill]);

  // Main fixed-timestep simulation + Canvas 2D render loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let acc = 0;
    let hudTimer = 0;
    let fpsFrames = 0;
    let fpsTimer = 0;
    const FIXED_DT = 1 / 60;

    const tickSim = (dt: number) => {
      const sim = simRef.current;
      const ds = statsRef.current;
      const curProfile = profileRef.current;
      const canvas = canvasRef.current;
      const cw = canvas ? canvas.clientWidth : 1024;
      const ch = canvas ? canvas.clientHeight : 640;
      const dockY = ch * 0.55 - ch * 0.012 - 10;

      // Micro hit-stop freeze on massive crits/skills
      if (sim.hitStopTimer > 0) {
        sim.hitStopTimer -= dt;
        sim.shakeAmount = Math.max(0, sim.shakeAmount - dt * 10);
        return;
      }

      sim.time += dt;
      sim.shakeAmount = Math.max(0, sim.shakeAmount - dt * 36);
      sim.playerImmunityTimer = Math.max(0, sim.playerImmunityTimer - dt);
      sim.dodgeFlashTimer = Math.max(0, sim.dodgeFlashTimer - dt);
      sim.castAnimTimer = Math.max(0, sim.castAnimTimer - dt);
      sim.skillPoseTimer = Math.max(0, sim.skillPoseTimer - dt);
      sim.dodgeCd = Math.max(0, sim.dodgeCd - dt);
      sim.globalCd = Math.max(0, sim.globalCd - dt);
      for (let i = 0; i < 6; i++) sim.skillCds[i] = Math.max(0, sim.skillCds[i] - dt);

      // Player walking along wide wooden pier (enabled when IDLE and no modal/dialogue open)
      const canWalk = startedRef.current && !modalRef.current && !dialogueRef.current && !resultRef.current && sim.phase === 'IDLE';
      let moveAxis = 0;
      if (canWalk) {
        if (keysRef.current.left) moveAxis -= 1;
        if (keysRef.current.right) moveAxis += 1;
        if (Math.abs(joyAxisRef.current) > 0.1) moveAxis = joyAxisRef.current;
      }
      const targetVx = moveAxis * 225;
      sim.playerVx += (targetVx - sim.playerVx) * Math.min(1, dt * 14);
      sim.playerX = Math.max(PIER_MIN_X, Math.min(PIER_END_X - 24, sim.playerX + sim.playerVx * dt));
      if (Math.abs(moveAxis) > 0.12) {
        sim.facing = moveAxis >= 0 ? 1 : -1;
        sim.walkCycle += dt * 11 * Math.abs(moveAxis);
        sim.stepSoundTimer -= dt;
        if (sim.stepSoundTimer <= 0) {
          sim.stepSoundTimer = 0.28;
          audioService.playFootstep();
          // Footstep dust puff on pier planks
          sim.particles.push({
            x: sim.playerX,
            y: dockY,
            vx: -sim.facing * (18 + Math.random() * 24),
            vy: -14 - Math.random() * 18,
            size: 3 + Math.random() * 2.5,
            color: 'rgba(218,200,170,0.65)',
            alpha: 0.65,
            life: 0.34,
            maxLife: 0.34,
            gravity: -15,
          });
        }
      }

      // Check NPC proximity
      let near: NpcKind | null = null;
      if (sim.phase === 'IDLE') {
        for (const npc of PIER_NPCS) {
          if (Math.abs(sim.playerX - npc.x) < 62) {
            near = npc.id;
            break;
          }
        }
      }
      sim.nearNpcId = near;

      // Smooth camera follow clamped within world width
      const desiredCam =
        sim.phase === 'IDLE'
          ? sim.playerX - cw * 0.36
          : sim.playerX - cw * 0.25;
      const maxCam = Math.max(0, WORLD_WIDTH - cw);
      const clampedCam = Math.max(0, Math.min(maxCam, desiredCam));
      sim.cameraX += (clampedCam - sim.cameraX) * Math.min(1, dt * 6);

      // Verlet scarf physics anchored at player neck
      const anchorX = sim.playerX - sim.facing * 5;
      const anchorY = dockY - 52;
      const scarf = sim.scarfNodes;
      scarf[0].x = anchorX;
      scarf[0].y = anchorY;
      const windX = -sim.facing * 18 - sim.playerVx * 0.32 + Math.sin(sim.time * 4.5) * 18;
      for (let i = 1; i < scarf.length; i++) {
        scarf[i].x += windX * dt;
        scarf[i].y += (12 + Math.sin(sim.time * 7 + i * 1.1) * 20) * dt;
        const dx = scarf[i].x - scarf[i - 1].x;
        const dy = scarf[i].y - scarf[i - 1].y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const rest = 8.5;
        scarf[i].x = scarf[i - 1].x + (dx / dist) * rest;
        scarf[i].y = scarf[i - 1].y + (dy / dist) * rest;
      }

      // Spring-damped dynamic rod bend physics
      const inFight = sim.phase === 'REEL_COMBAT' || sim.phase === 'BOSS_TELEGRAPH' || sim.phase === 'BOSS_ATTACK';
      const targetBend = inFight ? (sim.tension / 100) * 44 : sim.phase === 'BITE' ? 28 : 2;
      const force = (targetBend - sim.rodBend) * 58;
      sim.rodBendVel = (sim.rodBendVel + force * dt) * Math.pow(0.08, dt);
      sim.rodBend += sim.rodBendVel * dt;

      // Breaching fish jump physics
      if (inFight && sim.encounter) {
        sim.breachTimer -= dt;
        if (sim.breachTimer <= 0 && sim.breachHeight <= 1) {
          sim.breachTimer = 2.6 + Math.random() * 2.4;
          sim.breachVel = sim.encounter.kind === 'boss' ? 260 : 185;
          const target = getCastTargetWorld();
          spawnWaterPlume(target.x, target.y, sim.encounter.kind === 'boss' ? 1.5 : 1.0);
          audioService.playBreach(sim.encounter.kind === 'boss' ? 1.4 : 0.9);
        }
        sim.breachHeight += sim.breachVel * dt;
        sim.breachVel -= 520 * dt;
        if (sim.breachHeight < 0) {
          if (sim.breachVel < -90) {
            const target = getCastTargetWorld();
            spawnWaterPlume(target.x, target.y, 0.9);
          }
          sim.breachHeight = 0;
          sim.breachVel = 0;
        }
      } else {
        sim.breachHeight = 0;
        sim.breachVel = 0;
      }

      // Buffs
      if (sim.buffs.tempPowerTimer > 0) {
        sim.buffs.tempPowerTimer -= dt;
        if (sim.buffs.tempPowerTimer <= 0) sim.buffs.tempPower = 0;
      }
      if (sim.buffs.drainTimer > 0) {
        sim.buffs.drainTimer -= dt;
        sim.playerHp = Math.max(1, sim.playerHp - sim.buffs.drainHpPerSec * dt);
      }

      // Particles, ripples, VFX & floating numbers
      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const p = sim.particles[i];
        p.life -= dt;
        if (p.life <= 0) { sim.particles.splice(i, 1); continue; }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (let i = sim.ripples.length - 1; i >= 0; i--) {
        const r = sim.ripples[i];
        r.radius += dt * 78;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius);
        if (r.radius >= r.maxRadius) sim.ripples.splice(i, 1);
      }
      for (let i = sim.skillVfxs.length - 1; i >= 0; i--) {
        sim.skillVfxs[i].life -= dt;
        if (sim.skillVfxs[i].life <= 0) sim.skillVfxs.splice(i, 1);
      }
      for (let i = sim.floatingNumbers.length - 1; i >= 0; i--) {
        const fn = sim.floatingNumbers[i];
        fn.life -= dt;
        if (fn.life <= 0) { sim.floatingNumbers.splice(i, 1); continue; }
        fn.y += fn.vy * dt;
        fn.vy *= 0.96;
      }

      // Auto-Fish helper (auto-casts when idle, auto-hooks on bite)
      const canAutoRun = autoFishRef.current && startedRef.current && !modalRef.current && !dialogueRef.current && !resultRef.current;
      if (canAutoRun && sim.phase === 'IDLE' && !near) {
        autoCastDelayRef.current -= dt;
        if (autoCastDelayRef.current <= 0) {
          autoCastDelayRef.current = 0.65;
          handleCast();
        }
      } else if (sim.phase !== 'IDLE') {
        autoCastDelayRef.current = 0.65;
      }

      // Fishing State Machine
      if (sim.phase === 'CASTING') {
        sim.bobberProgress = Math.min(1, sim.bobberProgress + dt * 2.0);
        if (sim.bobberProgress >= 1) {
          const target = getCastTargetWorld();
          audioService.playSplash(0.85);
          spawnWaterPlume(target.x, target.y, 0.85);
          const bait = curProfile.equippedBaitId ? BAITS.find((b) => b.id === curProfile.equippedBaitId) : null;
          const biteChance = computeBiteChance(0.55, bait?.biteChanceBonus ?? 0, ds.luckMult);
          sim.waitTimer = Math.max(1.2, 3.6 - biteChance * 2.0 + rngRef.current.range(0, 1.3));
          sim.phase = 'WAITING_FOR_BITE';
        }
      } else if (sim.phase === 'WAITING_FOR_BITE') {
        sim.bobberDip = Math.max(0, sim.bobberDip - dt * 3);
        sim.waitTimer -= dt;
        if (sim.waitTimer <= 0) {
          const target = getCastTargetWorld();
          audioService.playBite();
          sim.bobberDip = 1;
          sim.phase = 'BITE';
          sim.biteWindowTimer = 2.6;
          spawnWaterPlume(target.x, target.y, 1.15);
        }
      } else if (sim.phase === 'BITE') {
        sim.bobberDip = 0.7 + Math.sin(sim.time * 24) * 0.3;
        sim.biteWindowTimer -= dt;
        if (canAutoRun) {
          handleHook();
        } else if (sim.biteWindowTimer <= 0) {
          sim.phase = 'IDLE';
          sim.bobberDip = 0;
          notify(t(curProfile.settings.locale, 'biteMissed'), 'err');
        }
      } else if (sim.encounter && inFight) {
        const enc = sim.encounter;
        const target = getCastTargetWorld();
        enc.hitFlashTimer = Math.max(0, enc.hitFlashTimer - dt);
        if (enc.stunTimer > 0) enc.stunTimer = Math.max(0, enc.stunTimer - dt);

        if (sim.buffs.dotRemaining > 0) {
          sim.buffs.dotRemaining -= dt;
          sim.buffs.dotTickTimer -= dt;
          if (sim.buffs.dotTickTimer <= 0) {
            sim.buffs.dotTickTimer = sim.buffs.dotInterval;
            enc.hp = Math.max(0, enc.hp - sim.buffs.dotDamage);
            spawnFloatWorld(target.x, target.y - 32, `${formatCompactNumber(sim.buffs.dotDamage)}`, '#7CEFD0', 14);
          }
        }
        if (sim.buffs.delayedBurstTimer > 0) {
          sim.buffs.delayedBurstTimer -= dt;
          if (sim.buffs.delayedBurstTimer <= 0) {
            enc.hp = Math.max(0, enc.hp - sim.buffs.delayedBurstDmg);
            enc.hitFlashTimer = 0.5;
            audioService.playHit(true);
            spawnSkillVfx(target.x, target.y - 16, 'Dark', true);
            spawnFloatWorld(target.x, target.y - 72, `BURST ${formatCompactNumber(sim.buffs.delayedBurstDmg)}!`, '#FFE278', 22);
          }
        }

        const manualReeling = curProfile.settings.reelMode === 'toggle' ? toggleReelRef.current : reelHeldRef.current;
        const isReeling = manualReeling || (canAutoRun && sim.tension < 78);
        const fishPull = Math.min(26, enc.tensionDamagePerSec * (enc.stunTimer > 0 ? 0.15 : 0.42)) / Math.max(0.6, ds.rodPower / 18 + 0.7);
        if (isReeling) {
          sim.tension += (16 + fishPull * 0.9) * dt;
          const reelDmg = (ds.baseDamage * 0.65 + ds.rodPower * 0.55 + sim.buffs.tempPower * 0.15) * ds.reelRate * dt;
          if (!enc.invulnerable) enc.hp = Math.max(0, enc.hp - reelDmg);
          sim.reelTickTimer -= dt;
          if (sim.reelTickTimer <= 0) {
            sim.reelTickTimer = Math.max(0.11, 0.22 - (sim.tension / 100) * 0.08);
            audioService.playReelTick(sim.tension);
          }
        } else {
          sim.tension -= (22 * ds.elasticity + 8) * dt;
          if (sim.tension < 18) sim.tension += 6 * dt;
        }
        sim.tension = Math.max(0, Math.min(100, sim.tension));

        if (sim.tension > 90) {
          sim.snapTimer += dt;
          if (sim.snapTimer >= CONSTANTS.SNAP_HOLD_SEC) {
            finishEncounter(false, 'line_break');
            return;
          }
        } else {
          sim.snapTimer = Math.max(0, sim.snapTimer - dt * 1.4);
        }

        // Boss AI state machine
        if (enc.kind === 'boss' && enc.stunTimer <= 0) {
          const hpPct = (enc.hp / Math.max(1, enc.maxHp)) * 100;
          const nextPhase = hpPct <= 30 ? 2 : hpPct <= 65 ? 1 : 0;
          if (nextPhase !== enc.phaseIndex) {
            enc.phaseIndex = nextPhase;
            const bData = BOSSES.find((b) => b.id === enc.entityId);
            enc.phaseName = bData?.phases[nextPhase]?.name ?? `Phase ${nextPhase + 1}`;
            enc.invulnerable = true;
            setTimeout(() => {
              if (simRef.current.encounter?.encounterId === enc.encounterId) simRef.current.encounter.invulnerable = false;
            }, 1400);
            spawnFloatWorld(target.x, target.y - 84, `PHASE ${nextPhase + 1}!`, '#F59E0B', 24);
          }

          if (sim.phase === 'REEL_COMBAT') {
            enc.attackTimer -= dt;
            if (enc.attackTimer <= 0) {
              const shapes: TelegraphShape[] = ['wide_sweep', 'line_pierce', 'ring_pulse', 'dive'];
              enc.telegraphShape = shapes[rngRef.current.int(0, shapes.length - 1)];
              enc.telegraphDuration = Math.max(0.75, 1.15 - enc.phaseIndex * 0.1);
              enc.telegraphTimer = enc.telegraphDuration;
              enc.comboDamageDealt = 0;
              sim.phase = 'BOSS_TELEGRAPH';
              audioService.playBossTelegraph();
            }
          } else if (sim.phase === 'BOSS_TELEGRAPH') {
            enc.telegraphTimer -= dt;
            if (enc.telegraphTimer <= 0) {
              sim.phase = 'BOSS_ATTACK';
              enc.attackActiveTimer = 0.42;
              enc.chainHitsLeft = 1 + enc.phaseIndex;
              enc.chainCadenceTimer = 0;
            }
          } else if (sim.phase === 'BOSS_ATTACK') {
            enc.attackActiveTimer -= dt;
            enc.chainCadenceTimer -= dt;
            if (enc.chainHitsLeft > 0 && enc.chainCadenceTimer <= 0) {
              enc.chainHitsLeft -= 1;
              enc.chainCadenceTimer = 0.5;
              if (sim.playerImmunityTimer > 0) {
                spawnFloatWorld(sim.playerX, dockY - 76, 'BLOCKED', '#7CEFD0', 17);
              } else {
                const maxComboDmg = ds.maxHp * CONSTANTS.BOSS_COMBO_MAX_HP_PCT;
                const mitigated = Math.max(4, enc.attackDamage * (1 - ds.resistanceBonus));
                const applied = Math.min(mitigated, Math.max(0, maxComboDmg - enc.comboDamageDealt));
                enc.comboDamageDealt += applied;
                sim.playerHp = Math.max(0, sim.playerHp - applied);
                sim.shakeAmount = 12;
                audioService.playDamageTaken();
                spawnFloatWorld(sim.playerX, dockY - 74, `-${Math.round(applied)}`, '#FF6B57', 21);
                if (sim.playerHp <= 0) {
                  finishEncounter(false, 'player_defeated');
                  return;
                }
              }
            }
            if (enc.attackActiveTimer <= 0 && enc.chainHitsLeft <= 0) {
              sim.phase = 'REEL_COMBAT';
              enc.attackTimer = enc.attackCooldown;
            }
          }
        }

        if (enc.hp <= 0) {
          finishEncounter(true, enc.kind === 'boss' ? 'boss_defeated' : 'caught');
        }
      }

      // Throttled PeerJS state broadcast including walk X, facing, moving & compact skinSummary
      sim.netSyncTimer += dt;
      if (mpRef.current.connected && sim.netSyncTimer >= 0.35) {
        sim.netSyncTimer = 0;
        const sk = curProfile.customSkin;
        peerTransport.updateLocalState({
          islandId: curProfile.currentIslandId,
          x: Math.round(sim.playerX),
          y: 0.52,
          facing: sim.facing,
          moving: Math.abs(sim.playerVx) > 25,
          fishingPhase: sim.phase,
          rodId: curProfile.equippedRodId,
          level: curProfile.level,
          rodPower: ds.rodPower,
          skinSummary: {
            outfit: sk.colors.outfit,
            accent: sk.colors.accent,
            scarf: sk.colors.scarf,
            hair: sk.colors.hair,
            hat: sk.colors.hat,
            skin: sk.colors.skin,
            hatStyle: sk.hatStyle,
            hairStyle: sk.hairStyle,
            robeStyle: sk.robeStyle,
          },
        });
      }
    };

    const frame = (ts: number) => {
      const rawDt = Math.min(0.25, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;
      acc += rawDt;

      while (acc >= FIXED_DT) {
        tickSim(FIXED_DT);
        acc -= FIXED_DT;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cw = canvas.clientWidth;
        const ch = canvas.clientHeight;
        if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
          canvas.width = Math.round(cw * dpr);
          canvas.height = Math.round(ch * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const sim = simRef.current;
          const curProfile = profileRef.current;

          let pose: AnglerPose = 'idle';
          if (sim.dodgeFlashTimer > 0) pose = 'dodge';
          else if (sim.skillPoseTimer > 0) pose = 'skill';
          else if (sim.castAnimTimer > 0.24) pose = 'cast_windup';
          else if (sim.castAnimTimer > 0) pose = 'cast_whip';
          else if (sim.phase === 'REEL_COMBAT' || sim.phase === 'BOSS_TELEGRAPH' || sim.phase === 'BOSS_ATTACK') pose = 'fight';
          else if (sim.phase === 'BITE') pose = 'bite';
          else if (sim.phase === 'WAITING_FOR_BITE' || sim.phase === 'CASTING') pose = 'wait';
          else if (Math.abs(sim.playerVx) > 22) pose = 'walk';

          renderGameWorld(ctx, cw, ch, {
            time: sim.time,
            islandId: curProfile.currentIslandId,
            islandName: ISLANDS.find((i) => i.id === curProfile.currentIslandId)?.name ?? 'Beginning Isle',
            theme: getIslandTheme(curProfile.currentIslandId),
            phase: sim.phase,
            tension: sim.tension,
            isReeling: curProfile.settings.reelMode === 'toggle' ? toggleReelRef.current : reelHeldRef.current,
            playerX: sim.playerX,
            facing: sim.facing,
            walkCycle: sim.walkCycle,
            pose,
            cameraX: sim.cameraX,
            rodBend: sim.rodBend,
            nearNpcId: sim.nearNpcId,
            playerImmunityTimer: sim.playerImmunityTimer,
            dodgeFlashTimer: sim.dodgeFlashTimer,
            shakeAmount: sim.shakeAmount,
            rodColor: getRodVisualColor(curProfile.equippedRodId),
            rodSpec: getRodVisualSpec(RODS.find((r) => r.id === curProfile.equippedRodId) ?? RODS[0]),
            playerName: curProfile.displayName,
            playerSkin: curProfile.customSkin,
            customPngImg: customPngRef.current,
            scarfNodes: sim.scarfNodes,
            bobberProgress: sim.bobberProgress,
            bobberDip: sim.bobberDip,
            breachHeight: sim.breachHeight,
            encounter: sim.encounter,
            remotePeers: mpRef.current.peers.filter((p) => p.playerId !== curProfile.playerId),
            particles: sim.particles,
            floatingNumbers: sim.floatingNumbers,
            skillVfxs: sim.skillVfxs,
            ripples: sim.ripples,
            reducedMotion: curProfile.settings.reducedMotion,
            graphicsQuality: curProfile.settings.graphicsQuality,
          });
        }
      }

      hudTimer += rawDt;
      if (hudTimer >= 0.065) {
        hudTimer = 0;
        const sim = simRef.current;
        setHud({
          phase: sim.phase,
          tension: sim.tension,
          isReeling: profileRef.current.settings.reelMode === 'toggle' ? toggleReelRef.current : reelHeldRef.current,
          playerHp: sim.playerHp,
          playerMaxHp: statsRef.current.maxHp,
          playerImmuneSec: sim.playerImmunityTimer,
          dodgeCd: sim.dodgeCd,
          globalCd: sim.globalCd,
          skillCds: [...sim.skillCds],
          tempPower: sim.buffs.tempPower,
          nearNpcId: sim.nearNpcId,
          encounter: sim.encounter ? { ...sim.encounter } : null,
        });
      }

      fpsFrames += 1;
      fpsTimer += rawDt;
      if (fpsTimer >= 0.8) {
        setFps(Math.round(fpsFrames / fpsTimer));
        fpsFrames = 0;
        fpsTimer = 0;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [finishEncounter, getCastTargetWorld, handleCast, handleHook, notify, spawnFloatWorld, spawnSkillVfx, spawnWaterPlume]);

  const inCombat = hud.phase === 'REEL_COMBAT' || hud.phase === 'BOSS_TELEGRAPH' || hud.phase === 'BOSS_ATTACK';
  const lockedCompass = inCombat || hud.phase === 'BITE' || hud.phase === 'CASTING' || hud.phase === 'WAITING_FOR_BITE' || Boolean(result);
  const tensionZone = classifyTensionZone(hud.tension);
  const expReq = expRequiredForLevel(profile.level);
  const equippedBait = profile.equippedBaitId ? BAITS.find((b) => b.id === profile.equippedBaitId) : null;
  const equippedBaitCount = equippedBait ? profile.baits[equippedBait.id] ?? 0 : 0;
  const equippedRod = useMemo(
    () => RODS.find((r) => r.id === profile.equippedRodId) ?? RODS[0],
    [profile.equippedRodId]
  );
  const currentMerchant = useMemo(
    () => getIslandMerchant(profile.currentIslandId),
    [profile.currentIslandId]
  );

  const pinnedQuestList = useMemo(
    () =>
      profile.pinnedQuestIds
        .map((id) => QUESTS.find((q) => q.id === id))
        .filter((q): q is NonNullable<typeof q> => Boolean(q))
        .slice(0, 3),
    [profile.pinnedQuestIds]
  );

  const applyAction = (res: { ok: boolean; message: string; profile: PlayerProfile }) => {
    setProfile(res.profile);
    notify(res.message, res.ok ? 'ok' : 'err');
    if (res.ok) audioService.playClick();
    else audioService.playError();
  };

  const nearNpcObj = hud.nearNpcId ? PIER_NPCS.find((n) => n.id === hud.nearNpcId) : null;

  const findNpcAtClientPoint = (clientX: number, clientY: number): NpcKind | null => {
    const canvas = canvasRef.current;
    if (!canvas || !startedRef.current || modalRef.current || dialogueRef.current || resultRef.current) return null;
    if (simRef.current.phase !== 'IDLE') return null;
    const rect = canvas.getBoundingClientRect();
    const worldX = clientX - rect.left + simRef.current.cameraX;
    const localY = clientY - rect.top;
    const dockY = rect.height * 0.55 - rect.height * 0.012 - 10;
    if (localY < dockY - 102 || localY > dockY + 12) return null;
    for (const npc of PIER_NPCS) {
      if (Math.abs(worldX - npc.x) <= 34) return npc.id;
    }
    return null;
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#071620]">
      <canvas
        ref={canvasRef}
        className={`block w-full h-full ${hoveringNpc ? 'cursor-pointer' : ''}`}
        onMouseMove={(e) => {
          const hit = findNpcAtClientPoint(e.clientX, e.clientY);
          if (Boolean(hit) !== hoveringNpc) setHoveringNpc(Boolean(hit));
        }}
        onMouseLeave={() => setHoveringNpc(false)}
        onClick={(e) => {
          const hit = findNpcAtClientPoint(e.clientX, e.clientY);
          if (hit) {
            audioService.unlock();
            setActiveDialogueNpc(hit);
          }
        }}
      />

      {/* TITLE OVERLAY */}
      {!started && (
        <div className="fixed inset-0 z-40 flex flex-col justify-between p-5 sm:p-10 bg-gradient-to-b from-[#2A1D12]/48 via-[#1E150C]/20 to-[#1B130B]/74">
          <div className="flex items-center justify-between gap-3">
            <OfflineIndicator locale={loc} />
            <div className="flex items-center gap-2">
              <PWAInstallButton locale={loc} compact />
              <button
                onClick={() =>
                  setProfile((p) => ({ ...p, settings: { ...p.settings, locale: p.settings.locale === 'vi' ? 'en' : 'vi' } }))
                }
                className="hwf-btn rpg-tile px-3 py-1.5 text-xs font-bold text-[#FFF2D4] cursor-pointer"
              >
                {loc === 'vi' ? 'VI / EN' : 'EN / VI'}
              </button>
            </div>
          </div>

          <div className="max-w-xl my-auto">
            <h1 className="font-banner-taiji text-5xl sm:text-7xl font-bold text-[#FFF0C4] tracking-tight leading-tight drop-shadow-[0_6px_18px_rgba(24,14,6,0.9)]">
              {t(loc, 'appTitle')}
            </h1>
            <p className="font-display text-lg sm:text-2xl text-[#FFE082] font-bold mt-1 drop-shadow">
              {t(loc, 'appSubtitle')}
            </p>
            <p className="text-sm sm:text-base text-[#FBF0D6] mt-3 leading-relaxed drop-shadow">
              {loc === 'vi'
                ? '13 đảo · 130 loài cá · 82 cần câu aura riêng · 150 tuyệt kỹ · Gacha Cutscene & Thợ Cần từng đảo'
                : '13 islands · 130 fish · 82 unique aura rods · 150 skills · Gacha Cutscenes & Island Rodsmiths'}
            </p>

            <div className="flex flex-wrap gap-3 mt-7">
              {!authReady ? (
                <div className="rpg-panel rounded-none px-5 py-3 text-sm font-bold text-[#FFE082]">
                  {loc === 'vi' ? 'Đang kiểm tra đăng nhập...' : 'Checking sign-in...'}
                </div>
              ) : !authUser ? (
                <>
                  <button
                    onClick={() => void handleSignInGoogle()}
                    disabled={authBusy || !isOnline}
                    className="hwf-btn rpg-btn-gold min-h-[50px] px-7 py-3 rounded-none inline-flex items-center gap-2.5 font-bold text-sm sm:text-base shadow-xl cursor-pointer disabled:opacity-50"
                  >
                    <LogIn className="w-5 h-5" />
                    {authBusy
                      ? loc === 'vi'
                        ? 'Đang đăng nhập...'
                        : 'Signing in...'
                      : loc === 'vi'
                        ? 'Đăng nhập Google để chơi'
                        : 'Sign in with Google to Play'}
                  </button>
                  {authBusy && isDesktopApp() && (
                    <button
                      onClick={() => void cancelDesktopSignIn()}
                      className="hwf-btn rpg-tile min-h-[50px] px-5 py-3 rounded-none text-[#FFF2D4] font-bold text-sm cursor-pointer"
                    >
                      {loc === 'vi' ? 'Hủy' : 'Cancel'}
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      if (!isOnline || !authUser) return;
                      audioService.unlock();
                      setStarted(true);
                    }}
                    disabled={!isOnline}
                    className="hwf-btn rpg-btn-gold min-h-[48px] px-7 py-3 rounded-none font-bold text-sm sm:text-base shadow-xl cursor-pointer disabled:opacity-50"
                  >
                    {hasSave ? t(loc, 'continueGame') : loc === 'vi' ? 'Bắt đầu hành trình' : 'Start Journey'}
                  </button>
                  <button
                    onClick={() => {
                      if (!isOnline || !authUser) return;
                      audioService.unlock();
                      setStarted(true);
                      setActiveModal('multiplayer');
                    }}
                    disabled={!isOnline}
                    className="hwf-btn rpg-tile min-h-[48px] px-5 py-3 text-[#FFF2D4] font-bold text-sm cursor-pointer disabled:opacity-50"
                  >
                    {t(loc, 'hostRoomQuick')}
                  </button>
                </>
              )}
            </div>

            {!authUser && authBusy && isDesktopApp() && (
              <div className="mt-3 max-w-lg border-2 border-[#F0C76B] bg-[#2A1D12]/95 rounded-none px-3.5 py-2.5 text-xs text-[#FFE082] leading-relaxed">
                {loc === 'vi'
                  ? 'Đang mở trình duyệt Chrome/Edge để đăng nhập Google an toàn. Sau khi xong, game sẽ tự động quay lại.'
                  : 'Opening your default browser (Chrome/Edge) for secure Google Sign-In. The game will resume automatically.'}
              </div>
            )}

            {!authUser && authError && (
              <div className="mt-3 max-w-lg border-2 border-red-400 bg-red-950/90 rounded-none px-3.5 py-2.5 text-xs text-red-100 leading-relaxed break-words">
                <div className="font-bold text-red-200">
                  {loc === 'vi' ? 'Chi tiết lỗi đăng nhập' : 'Sign-in error details'}
                </div>
                <div className="mt-0.5 font-mono text-[11px]">{authError}</div>
              </div>
            )}

            {!authUser && authReady && (
              <p className="mt-4 max-w-lg rpg-panel rounded-none px-3.5 py-2.5 text-xs text-[#F2E0BA] leading-relaxed">
                {loc === 'vi'
                  ? 'Game yêu cầu kết nối Internet và đăng nhập Google để bảo vệ tài khoản, lưu tiến trình đám mây, kết bạn và chơi chung Party.'
                  : 'An active Internet connection and Google Sign-In are required to play, save to the cloud, add friends, and join Party rooms.'}
              </p>
            )}

            {authUser && (
              <div className="mt-5 max-w-lg">
                <div className="rpg-panel rounded-none px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {myPublic?.photoUrl || authUser.photoURL ? (
                      <img
                        src={myPublic?.photoUrl || authUser.photoURL || ''}
                        alt={myPublic?.displayName || 'Player'}
                        className="w-9 h-9 object-cover border border-[#F0C76B] shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-9 h-9 border border-[#F0C76B] bg-[#362718] flex items-center justify-center font-display font-bold text-[#FFE082] shrink-0">
                        {(myPublic?.displayName || authUser.displayName || 'A').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#FFF2D4] truncate">
                        {myPublic?.displayName || authUser.displayName || 'Ngư thủ'}
                      </div>
                      <div className="text-[10px] font-mono text-[#E4C684] flex items-center gap-1.5">
                        <span className="truncate">UID: {authUser.uid.slice(0, 12)}…</span>
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(authUser.uid).catch(() => {});
                            notify(loc === 'vi' ? 'Đã sao chép UID!' : 'UID copied!', 'ok');
                          }}
                          className="text-[#FFE082] hover:text-white cursor-pointer"
                          aria-label="Copy UID"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      audioService.unlock();
                      setFriendsInitialTab('account');
                      setStarted(true);
                      setActiveModal('friends');
                    }}
                    className="hwf-btn shrink-0 px-3 py-1.5 text-[11px] font-bold border border-[#DFB45E]/70 bg-[#3B2A1A] text-[#FFE082] hover:bg-[#523B25] rounded-none cursor-pointer"
                  >
                    {loc === 'vi' ? 'Tài khoản / Đổi tên' : 'Account / Rename'}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="text-xs text-[#F6E4BE] drop-shadow">
            {loc === 'vi'
              ? 'Bắt buộc Online & Đăng nhập Google · PeerJS WebRTC'
              : 'Online & Google Sign-In Required · PeerJS WebRTC'}
          </div>
        </div>
      )}

      {/* ACTIVE GAME HUD — Screenshot-inspired warm bronze & gold RPG layout */}
      {started && authUser && (
        <>
          {/* LEFT 2x3 GOLD-FRAMED SQUARE ICON RAIL */}
          <nav
            aria-label="Main Menu"
            className="fixed top-3 left-2.5 sm:top-4 sm:left-3.5 z-20 grid grid-cols-2 gap-1.5 sm:gap-2 pointer-events-auto"
          >
            {(
              [
                ['quests', ScrollText, loc === 'vi' ? 'Quest' : 'Quest'],
                ['sage', Sparkles, loc === 'vi' ? 'Summon' : 'Summon'],
                ['codes', Gift, 'Code'],
                ['settings', Settings, loc === 'vi' ? 'Settings' : 'Settings'],
                ['island_rods', Package, loc === 'vi' ? 'Shop' : 'Shop'],
                ['codex', BookOpen, loc === 'vi' ? 'Index' : 'Index'],
              ] as const
            ).map(([id, Icon, label]) => (
              <button
                key={id}
                onClick={() => setActiveModal(id)}
                aria-label={label}
                className="hwf-btn rpg-tile w-[52px] h-[54px] sm:w-[60px] sm:h-[62px] flex flex-col items-center justify-center gap-0.5 text-[#FFF1CF] hover:brightness-115 cursor-pointer"
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFE082] drop-shadow" />
                <span className="text-[9.5px] sm:text-[10.5px] font-bold tracking-tight leading-none text-[#FFF2D4]">
                  {label}
                </span>
              </button>
            ))}
          </nav>

          {/* TOP-RIGHT COMPACT BADGES: Party, Skin, Bag */}
          <div className="fixed top-3 right-2.5 sm:top-4 sm:right-3.5 z-20 flex flex-col items-end gap-2 pointer-events-auto">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setActiveModal('inventory')}
                aria-label={t(loc, 'bag')}
                className="hwf-btn rpg-tile w-[48px] h-[50px] sm:w-[54px] sm:h-[56px] flex flex-col items-center justify-center gap-0.5 text-[#FFF1CF] hover:brightness-115 cursor-pointer"
              >
                <Package className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE082]" />
                <span className="text-[9.5px] font-bold leading-none">{loc === 'vi' ? 'Túi' : 'Bag'}</span>
              </button>
              <button
                onClick={() => setActiveModal('skin')}
                aria-label={t(loc, 'skin')}
                className="hwf-btn rpg-tile w-[48px] h-[50px] sm:w-[54px] sm:h-[56px] flex flex-col items-center justify-center gap-0.5 text-[#FFF1CF] hover:brightness-115 cursor-pointer"
              >
                <Shirt className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE082]" />
                <span className="text-[9.5px] font-bold leading-none">Skin</span>
              </button>
              <button
                onClick={() => {
                  setFriendsInitialTab(undefined);
                  setActiveModal('friends');
                }}
                aria-label={loc === 'vi' ? 'Bạn bè & Tài khoản' : 'Friends & Account'}
                className="relative hwf-btn rpg-tile w-[48px] h-[50px] sm:w-[54px] sm:h-[56px] flex flex-col items-center justify-center gap-0.5 text-[#FFF1CF] hover:brightness-115 cursor-pointer"
              >
                <UserPlus className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE082]" />
                <span className="text-[9.5px] font-bold leading-none">{loc === 'vi' ? 'Bạn bè' : 'Friends'}</span>
                {incomingReqs.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-[#E8503A] border border-[#FFF2D4] text-[9px] font-bold text-white flex items-center justify-center">
                    {incomingReqs.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveModal('multiplayer')}
                aria-label={t(loc, 'party')}
                className="hwf-btn rpg-tile w-[48px] h-[50px] sm:w-[54px] sm:h-[56px] flex flex-col items-center justify-center gap-0.5 text-[#FFF1CF] hover:brightness-115 cursor-pointer"
              >
                <Users className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE082]" />
                <span className="text-[9.5px] font-bold leading-none">
                  {mp.connected ? `${mp.peers.length}/4` : 'Party'}
                </span>
              </button>
            </div>

            {/* Live Party Invite Toast/Banner */}
            {partyInvites.length > 0 && (
              <div className="rpg-panel rounded-none p-2.5 w-64 border-[#82F5CE] space-y-1.5">
                <div className="text-[10.5px] font-bold text-[#82F5CE] uppercase tracking-wider">
                  {loc === 'vi' ? 'Lời mời vào Party!' : 'Party Invite!'}
                </div>
                <div className="text-xs text-[#FFF2D4]">
                  <span className="font-bold text-[#FFE082]">{partyInvites[0].fromName}</span>{' '}
                  {loc === 'vi' ? `mời bạn câu chung (${partyInvites[0].roomId})` : `invited you (${partyInvites[0].roomId})`}
                </div>
                <div className="flex gap-1.5 pt-0.5">
                  <button
                    onClick={() => {
                      const inv = partyInvites[0];
                      peerTransport.joinRoom(
                        inv.hostPeerId,
                        {
                          playerId: authUser?.uid ?? profile.playerId,
                          displayName: myPublic?.displayName ?? profile.displayName,
                          islandId: profile.currentIslandId,
                          x: Math.round(simRef.current.playerX),
                          y: 0.52,
                          facing: simRef.current.facing,
                          moving: false,
                          fishingPhase: simRef.current.phase,
                          rodId: profile.equippedRodId,
                          level: profile.level,
                          rodPower: stats.rodPower,
                          ready: false,
                        },
                        inv.roomId
                      );
                      void deletePartyInvite(inv.id);
                      notify(loc === 'vi' ? `Đang vào phòng của ${inv.fromName}...` : `Joining ${inv.fromName}...`, 'ok');
                    }}
                    className="hwf-btn rpg-btn-jade flex-1 py-1 text-[11px] font-bold rounded-none cursor-pointer"
                  >
                    {loc === 'vi' ? 'Tham gia' : 'Join'}
                  </button>
                  <button
                    onClick={() => void deletePartyInvite(partyInvites[0].id)}
                    className="hwf-btn px-2.5 py-1 text-[11px] font-bold border border-[#DFB45E]/40 bg-[#3B2A1A] text-[#F2DFBA] rounded-none cursor-pointer"
                  >
                    {loc === 'vi' ? 'Bỏ qua' : 'Dismiss'}
                  </button>
                </div>
              </div>
            )}

            {/* Pinned Quest Tracker right below top-right tiles when idle */}
            {pinnedQuestList.length > 0 && !inCombat && (
              <aside className="hidden md:block w-56 rpg-panel rounded-none p-2.5">
                <div className="text-[10.5px] font-bold text-[#FFE082] uppercase tracking-wider mb-1">
                  {t(loc, 'pinnedTracker')}
                </div>
                <div className="space-y-1">
                  {pinnedQuestList.map((q) => {
                    const prog = profile.quests[q.id];
                    const cur = prog?.progress ?? 0;
                    const target = Math.max(1, Number(q.objective.targetCount ?? 1));
                    return (
                      <div key={q.id} className="text-[11px] flex items-center justify-between gap-2">
                        <span className="truncate text-[#FFF0D4]">{q.name}</span>
                        <span className={`font-mono tabular-nums shrink-0 ${prog?.completed ? 'text-[#82F5CE]' : 'text-[#DFC495]'}`}>
                          {prog?.claimed ? '✓' : `${cur}/${target}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </aside>
            )}
          </div>

          {/* RIGHT-SIDE CIRCULAR ACTION BUTTONS: Dodge (combat) & Auto Fish Toggle */}
          {!activeDialogueNpc && (
            <div className="fixed right-3 sm:right-4 bottom-[108px] sm:bottom-[104px] z-20 flex items-center gap-2.5 pointer-events-auto">
              {inCombat && (
                <button
                  onClick={handleDodge}
                  disabled={hud.dodgeCd > 0}
                  aria-label={t(loc, 'dodge')}
                  className="hwf-btn rpg-circle-btn w-14 h-14 sm:w-16 sm:h-16 flex flex-col items-center justify-center text-[#FFF2D4] disabled:opacity-45 cursor-pointer"
                >
                  <Shield className="w-6 h-6 text-[#9FFAE0]" />
                  <span className="text-[9.5px] font-bold tabular-nums leading-none mt-0.5">
                    {hud.dodgeCd > 0 ? `${hud.dodgeCd.toFixed(1)}s` : t(loc, 'dodge')}
                  </span>
                </button>
              )}
              <div className="flex flex-col items-center gap-0.5">
                <button
                  onClick={() => setAutoFish((v) => !v)}
                  aria-pressed={autoFish}
                  className={`hwf-btn rpg-circle-btn w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center text-xs sm:text-sm font-extrabold tracking-wide cursor-pointer ${
                    autoFish ? 'border-[#82F5CE] shadow-[0_0_18px_rgba(130,245,206,0.55)] text-[#82F5CE]' : 'text-[#FFE28A]'
                  }`}
                >
                  {autoFish ? 'ON' : 'OFF'}
                </button>
                <span className="text-[10px] font-bold text-[#FFF2D4] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                  Auto Fish
                </span>
              </div>
            </div>
          )}

          {/* BOTTOM-LEFT: ORNATE COMPASS + ISLAND + VERTICAL CURRENCY STACK */}
          <div className="fixed left-2.5 sm:left-3.5 bottom-3 z-20 flex flex-col items-start gap-1.5 pointer-events-none">
            <button
              onClick={() => setActiveModal('compass')}
              className="hwf-btn pointer-events-auto flex items-center gap-2 rounded-none pr-3 pl-1 py-1 bg-[#2C1F14]/78 border border-[#DFB45E]/55 backdrop-blur-sm shadow-lg cursor-pointer hover:brightness-110"
            >
              <CompassHudIcon size={44} />
              <div className="text-left leading-tight">
                <div className="font-display text-xs sm:text-sm font-bold text-[#FFF2D4] max-w-[115px] sm:max-w-[140px] truncate">
                  {currentIsland.name}
                </div>
                <div className="text-[10.5px] font-mono text-[#FFE082] tabular-nums">
                  Pwr {(stats.rodPower + hud.tempPower).toFixed(0)} · {getIslandTheme(currentIsland.id).weather}
                </div>
              </div>
            </button>

            <div className="flex flex-col gap-0.5 text-[11px] sm:text-xs font-mono font-bold tabular-nums drop-shadow-[0_2px_3px_rgba(0,0,0,0.95)] pl-1">
              <div className="flex items-center gap-1.5 text-[#A4ECFF]">
                <Gem className="w-3.5 h-3.5 text-[#64D8FF] shrink-0" />
                <span>{profile.crystals.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#FFD2A6]">
                <Ticket className="w-3.5 h-3.5 text-[#FFAB6B] shrink-0" />
                <span>{profile.tickets.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#9DF7B8]">
                <Coins className="w-3.5 h-3.5 text-[#FFE07D] shrink-0" />
                <span>{formatCompactNumber(profile.cash)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#E8B8FF]">
                <RefreshCw className="w-3.5 h-3.5 text-[#D894FF] shrink-0" />
                <span>{profile.traitRerolls.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* NPC proximity prompt button (E or tap!) */}
          {nearNpcObj && hud.phase === 'IDLE' && !activeModal && !activeDialogueNpc && (
            <button
              onClick={() => {
                audioService.unlock();
                setActiveDialogueNpc(nearNpcObj.id);
              }}
              className="hwf-prompt-float hwf-btn rpg-panel fixed bottom-36 left-1/2 z-20 px-4 py-2 rounded-none text-xs sm:text-sm font-bold text-[#FFF2D4] cursor-pointer"
            >
              [E]{' '}
              {nearNpcObj.id === 'sage'
                ? 'Sage EU · Tu luyện'
                : nearNpcObj.id === 'mira'
                ? 'Mira · Túi & Mồi'
                : nearNpcObj.id === 'rodsmith'
                ? `${currentMerchant.name} · 3 Cần Đảo`
                : 'Old Netter · Nhiệm vụ'}
            </button>
          )}

          {/* ENEMY / BOSS HP BAR */}
          {hud.encounter && inCombat && (
            <div className="fixed top-4 left-1/2 -translate-x-1/2 z-20 w-[min(64vw,440px)] rpg-panel rounded-none px-4 py-2.5">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="truncate font-bold text-[#FFF2D4]">
                  {hud.encounter.kind === 'boss' && <span className="text-[#FFE07D] font-mono mr-1.5">BOSS</span>}
                  {hud.encounter.name}
                </div>
                <span className="font-mono text-xs font-bold shrink-0" style={{ color: getRarityColor(hud.encounter.rarity) }}>
                  {hud.encounter.element}
                </span>
              </div>
              <div className="w-full h-3 rounded-none bg-[#1C120A]/90 border border-[#DFB45E]/35 mt-1.5 overflow-hidden">
                <div
                  className="h-full transition-all duration-100"
                  style={{
                    width: `${Math.max(0, (hud.encounter.hp / Math.max(1, hud.encounter.maxHp)) * 100)}%`,
                    backgroundColor: hud.encounter.kind === 'boss' ? '#E05A47' : '#35C99A',
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-[#EED5A4] mt-1 tabular-nums">
                <span>{formatCompactNumber(hud.encounter.hp)} / {formatCompactNumber(hud.encounter.maxHp)} HP</span>
                <span>
                  {hud.encounter.stunTimer > 0
                    ? `${t(loc, 'bossStunned')} ${hud.encounter.stunTimer.toFixed(1)}s`
                    : hud.phase === 'BOSS_TELEGRAPH'
                    ? t(loc, 'bossTelegraph')
                    : hud.encounter.kind === 'boss'
                    ? `${t(loc, 'phase')} ${hud.encounter.phaseIndex + 1} · ${hud.encounter.phaseName}`
                    : formatBigWeight(hud.encounter.weightKgStr)}
                </span>
              </div>
            </div>
          )}

          {/* BITE / WAIT CUE */}
          {(hud.phase === 'WAITING_FOR_BITE' || hud.phase === 'BITE') && (
            <div className="fixed top-5 left-1/2 -translate-x-1/2 z-20 px-5 py-2 rounded-none rpg-panel text-sm font-bold text-[#FFE48C]">
              {hud.phase === 'BITE' ? t(loc, 'biteAlert') : t(loc, 'waitingBite')}
            </div>
          )}

          {/* VIRTUAL JOYSTICK (idle movement helper) */}
          {hud.phase === 'IDLE' && !activeDialogueNpc && (
            <div className="fixed left-[170px] sm:left-[186px] bottom-24 sm:bottom-20 z-20 pointer-events-auto">
              <VirtualJoystick onMove={(ax) => { joyAxisRef.current = ax; }} />
            </div>
          )}

          {/* BOTTOM-CENTER GOLDEN-FRAMED HOTBAR & ACTION DOCK */}
          {!activeDialogueNpc && (
            <footer className="fixed bottom-2.5 inset-x-0 z-20 flex flex-col items-center gap-1.5 px-2 pointer-events-none">
              {/* Combat HP & Tension bars above hotbar */}
              {inCombat && (
                <div className="w-[min(92vw,520px)] grid grid-cols-2 gap-2 pointer-events-auto">
                  <div className="rpg-panel rounded-none px-2.5 py-1.5">
                    <div className="flex items-center justify-between text-[10.5px] font-mono tabular-nums">
                      <span className="text-[#EED5A4]">{t(loc, 'hp')}</span>
                      <span className="text-[#82F5CE] font-bold">
                        {Math.round(hud.playerHp)}/{hud.playerMaxHp}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-none bg-[#1C120A]/90 mt-1 overflow-hidden">
                      <div className="h-full bg-[#35C99A]" style={{ width: `${Math.max(0, (hud.playerHp / Math.max(1, hud.playerMaxHp)) * 100)}%` }} />
                    </div>
                  </div>
                  <div className="rpg-panel rounded-none px-2.5 py-1.5">
                    <div className="flex items-center justify-between text-[10.5px] font-mono tabular-nums">
                      <span className="text-[#EED5A4]">
                        {t(loc, 'tension')}:{' '}
                        <strong className={tensionZone === 'SNAPPING' ? 'text-[#FF8570]' : tensionZone === 'WARNING' ? 'text-[#FFE07D]' : tensionZone === 'OPTIMAL' ? 'text-[#82F5CE]' : 'text-[#DFC495]'}>
                          {tensionZone === 'SNAPPING' ? t(loc, 'zoneSnapping') : tensionZone === 'WARNING' ? t(loc, 'zoneWarning') : tensionZone === 'OPTIMAL' ? t(loc, 'zoneOptimal') : t(loc, 'zoneSlack')}
                        </strong>
                      </span>
                      <span className="text-[#FFF2D4] font-bold">{Math.round(hud.tension)}%</span>
                    </div>
                    <div className="relative w-full h-2 rounded-none bg-[#1C120A]/90 mt-1 overflow-hidden">
                      <div className="absolute top-0 bottom-0 left-[25%] w-[45%] bg-[#35C99A]/25" />
                      <div className="absolute top-0 bottom-0 left-[90%] w-[10%] bg-[#E05A47]/45" />
                      <div className="h-full transition-all duration-75" style={{ width: `${hud.tension}%`, backgroundColor: tensionZone === 'SNAPPING' ? '#E05A47' : tensionZone === 'WARNING' ? '#F3C368' : '#35C99A' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Golden Hotbar Strip */}
              <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto max-w-[96vw] overflow-x-auto px-1 py-0.5">
                {hud.phase === 'IDLE' && (
                  <>
                    <button
                      onClick={() => setActiveModal('inventory')}
                      title={equippedRod.name}
                      className="hwf-btn rpg-tile w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <RodIcon rod={equippedRod} size={42} />
                    </button>
                    <button
                      onClick={handleCast}
                      className="hwf-btn rpg-btn-gold min-h-[48px] sm:min-h-[54px] px-5 sm:px-7 rounded-none font-bold text-sm sm:text-base shadow-xl cursor-pointer flex items-center gap-2 shrink-0"
                    >
                      <Anchor className="w-5 h-5" />
                      <span>{t(loc, 'cast')}</span>
                    </button>
                  </>
                )}

                {(hud.phase === 'CASTING' || hud.phase === 'WAITING_FOR_BITE') && (
                  <button
                    onClick={handleCancelCast}
                    className="hwf-btn rpg-tile min-h-[48px] px-6 text-[#FFF2D4] font-bold text-sm cursor-pointer"
                  >
                    {t(loc, 'cancelCast')}
                  </button>
                )}

                {hud.phase === 'BITE' && (
                  <button
                    onClick={handleHook}
                    className="hwf-btn min-h-[54px] px-8 rounded-none border-2 border-[#FFC3A6] bg-gradient-to-b from-[#EE6A4F] to-[#B53520] text-[#FFF8E8] font-extrabold text-base shadow-2xl animate-pulse cursor-pointer"
                  >
                    {t(loc, 'hook')}
                  </button>
                )}

                {inCombat && (
                  <>
                    {Array.from({ length: 6 }).map((_, i) => {
                      const unlocked = i < stats.unlockedSkillSlots;
                      const skId = profile.equippedSkillIds[i];
                      const sk = skId ? SKILLS.find((s) => s.id === skId) : null;
                      const cd = hud.skillCds[i];
                      const ready = unlocked && sk && cd <= 0 && hud.globalCd <= 0;
                      return (
                        <button
                          key={i}
                          disabled={!ready}
                          onClick={() => handleCastSkill(i)}
                          title={!unlocked ? `${t(loc, 'skillLocked')} ${CONSTANTS.SKILL_SLOT_UNLOCK_LEVELS[i]}` : sk?.name ?? ''}
                          className={`hwf-btn rpg-tile relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                            !unlocked ? 'opacity-50' : ready ? 'hover:brightness-115' : 'opacity-75'
                          }`}
                        >
                          <span className="absolute top-0.5 left-1 text-[9px] font-mono font-bold text-[#FFE8A8] z-10 drop-shadow">
                            {i + 1}
                          </span>
                          {!unlocked ? (
                            <span className="text-[9.5px] font-mono text-[#E4CFA7]">Lv{CONSTANTS.SKILL_SLOT_UNLOCK_LEVELS[i]}</span>
                          ) : sk ? (
                            <>
                              <SkillIcon skill={sk} size={42} />
                              {cd > 0 && (
                                <div className="absolute inset-0 rounded-none-[9px] bg-[#1A1008]/78 flex items-center justify-center font-mono text-xs font-bold text-[#FFE28A] tabular-nums">
                                  {cd.toFixed(1)}
                                </div>
                              )}
                            </>
                          ) : (
                            <span className="text-[10px] text-[#CBB082]">—</span>
                          )}
                        </button>
                      );
                    })}

                    <button
                      onPointerDown={() => {
                        if (profile.settings.reelMode === 'toggle') toggleReelRef.current = !toggleReelRef.current;
                        else reelHeldRef.current = true;
                      }}
                      onPointerUp={() => { if (profile.settings.reelMode === 'hold') reelHeldRef.current = false; }}
                      onPointerLeave={() => { if (profile.settings.reelMode === 'hold') reelHeldRef.current = false; }}
                      className={`hwf-btn min-h-[48px] sm:min-h-[54px] px-5 sm:px-6 rounded-none font-bold text-sm shadow-xl cursor-pointer select-none shrink-0 ${
                        hud.isReeling ? 'rpg-btn-jade' : 'rpg-btn-gold'
                      }`}
                    >
                      {profile.settings.reelMode === 'toggle' && hud.isReeling ? t(loc, 'reelToggleOn') : t(loc, 'reel')}
                    </button>
                  </>
                )}
              </div>

              {/* Screenshot-style thin bottom Level + EXP bar */}
              <div className="w-[min(86vw,360px)] text-center">
                <div className="h-1.5 rounded-none bg-[#24180F]/85 border border-[#DFB45E]/40 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#D99B38] to-[#FFE48C]"
                    style={{ width: `${Math.min(100, Math.round((profile.exp / expReq) * 100))}%` }}
                  />
                </div>
                <div className="text-[10.5px] font-mono font-bold text-[#FFF2D4] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] mt-0.5 tabular-nums">
                  Lv {profile.level} [{Math.round(profile.exp).toLocaleString()} / {Math.round(expReq).toLocaleString()}]
                  {equippedBait ? ` · ${equippedBait.name} (${equippedBaitCount})` : ''}
                </div>
              </div>
            </footer>
          )}
        </>
      )}

      {/* RPG NPC DIALOGUE BOX (portrait + Undertale-style voice + Accept/Cancel) */}
      {activeDialogueNpc && !activeModal && (
        <NpcDialogueBox
          npcId={activeDialogueNpc}
          islandId={profile.currentIslandId}
          islandName={currentIsland.name}
          accent={getIslandTheme(currentIsland.id).accent}
          playerLevel={profile.level}
          locale={loc}
          onAccept={() => {
            const npc = PIER_NPCS.find((n) => n.id === activeDialogueNpc);
            setActiveDialogueNpc(null);
            if (npc) setActiveModal(npc.modal);
          }}
          onCancel={() => setActiveDialogueNpc(null)}
        />
      )}

      {/* CATCH / BOSS RESULT MODAL (warm bronze-gold RPG card) */}
      {result && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A120A]/62 backdrop-blur-[2px] p-4 hwf-backdrop-in">
          <div className="hwf-modal-in rpg-panel w-full max-w-md rounded-none p-5 space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#FFF2D4]">
                {result.success ? t(loc, result.kind === 'boss' ? 'bossDefeated' : 'catchSuccess') : t(loc, 'catchFailed')}
              </h2>
              <p className="text-sm text-[#E4CFA7] mt-1">
                {result.success ? result.name : result.reason === 'line_break' ? t(loc, 'lineSnapped') : t(loc, 'playerDefeated')}
              </p>
            </div>

            {result.success && <CatchFishPreview result={result} />}

            {result.success && (
              <div className="rpg-card rounded-none p-3.5 space-y-1.5 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#DEC699]">{t(loc, 'weight')}</span>
                  <span className="font-mono font-bold text-[#FFE082]">{formatBigWeight(result.weightKgStr)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#DEC699]">{t(loc, 'rarity')} / {t(loc, 'quality')}</span>
                  <span className="font-bold" style={{ color: getRarityColor(result.rarity) }}>{result.rarity} · {result.quality}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#DEC699]">{t(loc, 'expGained')}</span>
                  <span className="font-mono font-bold text-[#82F5CE]">+{result.expGained.toLocaleString()} EXP</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#DEC699]">Cash</span>
                  <span className="font-mono font-bold text-[#FFE082]">
                    {result.kind === 'boss' ? `+${result.cashEstimate.toLocaleString()}` : `${result.cashEstimate.toLocaleString()}`}
                  </span>
                </div>
                {result.materialDropped && (
                  <div className="text-xs text-[#9CEEFF] pt-1 border-t border-[#DFB45E]/25">
                    {t(loc, 'drops')}: {result.materialDropped}
                    {result.orbDropped ? ' · Orb' : ''}
                    {result.skillDropped ? ' · Skill!' : ''}
                  </div>
                )}
                {result.leveledUp && <div className="text-xs font-bold text-[#FFE082] pt-1">LEVEL UP! → Lv {result.newLevel}</div>}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {result.success && result.kind === 'fish' && result.caughtRecord && (
                <>
                  <button
                    onClick={() => {
                      const rec = result.caughtRecord!;
                      applyAction(sellFishByUid(profile, rec.uid));
                      setResult(null);
                      simRef.current.phase = 'IDLE';
                      simRef.current.encounter = null;
                    }}
                    className="hwf-btn rpg-btn-gold flex-1 min-h-[44px] rounded-none font-bold text-sm cursor-pointer"
                  >
                    {t(loc, 'sellFish')}
                  </button>
                  <button
                    onClick={() => {
                      const rec = result.caughtRecord!;
                      setProfile((p) => convertFishToMaterial(p, rec));
                      notify('+2 Elemental Essence', 'ok');
                      setResult(null);
                      simRef.current.phase = 'IDLE';
                      simRef.current.encounter = null;
                    }}
                    className="hwf-btn min-h-[44px] px-3.5 rounded-none border border-[#DFB45E]/40 bg-[#3B2A1A] text-[#F6E4BE] text-xs font-bold hover:bg-[#523A24] cursor-pointer"
                  >
                    {t(loc, 'convertFish')}
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  setResult(null);
                  simRef.current.phase = 'IDLE';
                  simRef.current.encounter = null;
                }}
                className="hwf-btn rpg-btn-jade flex-1 min-h-[44px] rounded-none font-bold text-sm cursor-pointer"
              >
                {result.success && result.kind === 'fish' ? t(loc, 'keepFish') : t(loc, 'continueFishing')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {activeModal === 'compass' && (
        <CompassModal
          profile={profile}
          stats={stats}
          lockedByCombat={lockedCompass}
          onTravel={(islId) => {
            const res = travelToIsland(profile, islId);
            applyAction(res);
            if (res.ok) setActiveModal(null);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'island_rods' && (
        <IslandRodShopModal
          profile={profile}
          islandId={profile.currentIslandId}
          islandName={currentIsland.name}
          onBuyRod={(rid) => applyAction(buyRod(profile, rid))}
          onEquipRod={(rid) => applyAction(equipRod(profile, rid))}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'sage' && (
        <SageModal
          profile={profile}
          stats={stats}
          lastPulls={lastPulls}
          onLearnSkill={(id) => applyAction(learnSkill(profile, id))}
          onEquipSkill={(id, slot) => applyAction(equipSkillToSlot(profile, id, slot))}
          onRollGacha={(banner: BannerId, count: 1 | 10) => {
            const res = rollGacha(profile, banner, count, rngRef.current);
            setProfile(res.profile);
            if (res.ok && Array.isArray(res.extra)) {
              const pulls = res.extra as GachaHistoryEntry[];
              setLastPulls(pulls);
              const top = pulls.some((p) => p.rarity === 'Secret')
                ? 'Secret'
                : pulls.some((p) => p.rarity === 'Mythical')
                ? 'Mythical'
                : pulls.some((p) => p.rarity === 'Legendary')
                ? 'Legendary'
                : 'Rare';
              audioService.playGachaCutscene(top);
              setGachaCutscene({ banner, pulls });
            } else {
              notify(res.message, 'err');
              audioService.playError();
            }
          }}
          onBuyTicket={() => applyAction(buyTicket(profile))}
          onRerollTrait={() => applyAction(rerollTrait(profile, rngRef.current))}
          onBuyReroll={() => applyAction(buyReroll(profile))}
          onUpgradeRod={(rid) => applyAction(upgradeRod(profile, rid))}
          onSocketOrb={(rid, oid) => applyAction(socketOrb(profile, rid, oid))}
          onUnsocketOrb={(rid, idx) => applyAction(unsocketOrb(profile, rid, idx))}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'inventory' && (
        <InventoryShopModal
          profile={profile}
          onSellFish={(uid) => applyAction(sellFishByUid(profile, uid))}
          onSellAllFish={() => applyAction(sellAllFish(profile))}
          onConvertFish={(f) => {
            setProfile((p) => convertFishToMaterial(p, f));
            notify('+2 Elemental Essence', 'ok');
          }}
          onEquipRod={(rid) => applyAction(equipRod(profile, rid))}
          onEquipBait={(bid) => setProfile((p) => ({ ...p, equippedBaitId: bid }))}
          onBuyBait={(bid) => applyAction(buyBait(profile, bid, 5))}
          onCraftBait={(bid) => applyAction(craftBait(profile, bid))}
          onOpenIslandShop={() => setActiveModal('island_rods')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'quests' && (
        <QuestsModal
          profile={profile}
          onClaim={(id) => applyAction(claimQuest(profile, id))}
          onTogglePin={(id) => applyAction(togglePinQuest(profile, id))}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'codex' && <CodexModal profile={profile} onClose={() => setActiveModal(null)} />}

      {activeModal === 'skin' && (
        <SkinStudioModal
          skin={profile.customSkin}
          playerName={profile.displayName}
          locale={loc}
          onChange={(nextSkin) => setProfile((p) => ({ ...p, customSkin: nextSkin }))}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'codes' && (
        <CodesModal
          profile={profile}
          onRedeem={(code) => {
            const res = redeemGiftcode(profile, code);
            applyAction(res);
            return { ok: res.ok, message: res.message };
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'multiplayer' && (
        <MultiplayerModal
          profile={profile}
          mp={mp}
          onHost={() =>
            peerTransport.hostRoom({
              playerId: profile.playerId,
              displayName: profile.displayName,
              islandId: profile.currentIslandId,
              x: Math.round(simRef.current.playerX),
              y: 0.52,
              facing: simRef.current.facing,
              moving: false,
              fishingPhase: simRef.current.phase,
              rodId: profile.equippedRodId,
              level: profile.level,
              rodPower: stats.rodPower,
              ready: false,
            })
          }
          onJoin={(hostId, roomId) => {
            const parsed = parseInviteInput(hostId);
            peerTransport.joinRoom(
              parsed?.hostPeerId ?? hostId,
              {
                playerId: profile.playerId,
                displayName: profile.displayName,
                islandId: profile.currentIslandId,
                x: Math.round(simRef.current.playerX),
                y: 0.52,
                facing: simRef.current.facing,
                moving: false,
                fishingPhase: simRef.current.phase,
                rodId: profile.equippedRodId,
                level: profile.level,
                rodPower: stats.rodPower,
                ready: false,
              },
              roomId ?? parsed?.roomId
            );
          }}
          onLeave={() => peerTransport.disconnect()}
          onToggleReady={() => peerTransport.toggleReady()}
          onKick={(id) => peerTransport.kickPlayer(id)}
          onSendChat={(txt) => peerTransport.sendChat(txt)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          profile={profile}
          fps={fps}
          saveBytes={saveBytes}
          lastSavedAt={lastSavedAt}
          onUpdateSettings={(patch: Partial<SettingsState>) =>
            setProfile((p) => ({ ...p, settings: { ...p.settings, ...patch } }))
          }
          onUpdateName={(name) => {
            if (authUser) {
              notify(
                loc === 'vi'
                  ? 'Hãy đổi tên trong mục Bạn bè → Tài khoản (giới hạn 7 ngày/lần).'
                  : 'Rename in Friends → Account (7-day limit).',
                'info'
              );
              return;
            }
            setProfile((p) => ({ ...p, displayName: name.slice(0, 24) }));
          }}
          onSaveNow={() => {
            saveProfile(profile).then((r) => {
              setSaveBytes(r.estimatedBytes);
              setLastSavedAt(Date.now());
              notify(t(loc, 'saved'), 'ok');
            });
          }}
          onExportSave={() => {
            const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `hwf-backup-rev${profile.revision}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}
          onResetAll={async () => {
            await clearAllSaves();
            const fresh = createInitialProfile();
            setProfile(fresh);
            setResult(null);
            simRef.current.phase = 'IDLE';
            simRef.current.encounter = null;
            setActiveModal(null);
            notify(loc === 'vi' ? 'Đã tạo lại nhân vật mới.' : 'Save reset complete.', 'info');
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'friends' && (
        <FriendsModal
          locale={loc}
          authUid={authUser?.uid ?? null}
          authEmail={authUser?.email ?? null}
          authBusy={authBusy}
          myPublic={myPublic}
          friendProfiles={friendProfiles}
          incomingRequests={incomingReqs}
          outgoingRequests={outgoingReqs}
          initialTab={friendsInitialTab}
          onSignInGoogle={handleSignInGoogle}
          onSignOut={handleSignOutGoogle}
          onRename={async (newName) => {
            if (!authUser || !myPublic) {
              return { ok: false, error: loc === 'vi' ? 'Vui lòng đăng nhập Google trước.' : 'Sign in first.' };
            }
            const res = await renamePlayer(authUser.uid, newName, myPublic);
            if (res.ok && res.updated) {
              setMyPublic(res.updated);
              setProfile((p) => ({ ...p, displayName: res.updated!.displayName }));
            }
            return { ok: res.ok, error: res.error };
          }}
          onSearch={async (q) => {
            if (!authUser) return [];
            return searchPlayers(q, authUser.uid);
          }}
          onSendRequest={async (target) => {
            if (!authUser || !myPublic) return;
            await sendFriendRequest(authUser.uid, myPublic.displayName, target);
            notify(loc === 'vi' ? `Đã gửi lời mời kết bạn tới ${target.displayName}!` : `Friend request sent!`, 'ok');
          }}
          onAcceptRequest={async (req) => {
            if (!authUser) return;
            await acceptFriendRequest(req, authUser.uid);
            notify(loc === 'vi' ? `Đã kết bạn với ${req.fromName}!` : `Now friends with ${req.fromName}!`, 'ok');
          }}
          onDeclineRequest={async (req) => {
            await declineFriendRequest(req);
            notify(loc === 'vi' ? 'Đã từ chối lời mời.' : 'Request declined.', 'info');
          }}
          onDeleteRequest={async (reqId) => {
            await deleteFriendRequest(reqId);
            notify(loc === 'vi' ? 'Đã xóa lời mời.' : 'Request removed.', 'info');
          }}
          onRemoveFriend={async (friendUid) => {
            if (!authUser) return;
            await removeFriend(authUser.uid, friendUid);
            notify(loc === 'vi' ? 'Đã xóa khỏi danh sách bạn bè.' : 'Friend removed.', 'info');
          }}
          onInviteFriend={handleInviteFriendToParty}
          onSyncCloudNow={async () => {
            if (!authUser) return;
            await Promise.all([
              saveCloudProfile(authUser.uid, profile),
              syncPublicProgress(authUser.uid, profile, stats.rodPower, authUser.photoURL),
            ]);
            notify(loc === 'vi' ? 'Đã lưu tiến trình lên đám mây!' : 'Cloud save synced!', 'ok');
          }}
          onNotify={(txt, tone) => notify(txt, tone === 'ok' ? 'ok' : tone === 'err' ? 'err' : 'info')}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* GACHA ROLL & SECRET SKILL CUTSCENES */}
      {gachaCutscene && (
        <GachaCutscene
          banner={gachaCutscene.banner}
          pulls={gachaCutscene.pulls}
          speed={profile.settings.cutsceneSpeed ?? 'balanced'}
          locale={loc}
          onFinish={() => setGachaCutscene(null)}
        />
      )}

      {secretCutscene && (
        <SecretSkillCutscene
          skillName={secretCutscene.skillName}
          school={secretCutscene.school}
          rarity={secretCutscene.rarity}
          speed={profile.settings.cutsceneSpeed ?? 'balanced'}
          locale={loc}
          onFinish={() => setSecretCutscene(null)}
        />
      )}

      {/* MANDATORY ONLINE BLOCKER OVERLAY */}
      {!isOnline && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#140D07]/90 backdrop-blur-sm p-4"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="rpg-panel rounded-none max-w-md w-full p-6 text-center space-y-4 border-2 border-[#E86A4A]">
            <WifiOff className="w-12 h-12 text-[#FF9B85] mx-auto" />
            <h2 className="font-display text-2xl font-bold text-[#FFF2D4]">
              {loc === 'vi' ? 'Mất kết nối Internet' : 'No Internet Connection'}
            </h2>
            <p className="text-xs sm:text-sm text-[#E4CFA7] leading-relaxed">
              {loc === 'vi'
                ? 'Heavyweight Fishing yêu cầu kết nối mạng để tiếp tục chơi, xác thực tài khoản và đồng bộ dữ liệu.'
                : 'Heavyweight Fishing requires an active Internet connection to play, verify your account, and sync progress.'}
            </p>
            <button
              onClick={() => void handleRetryOnline()}
              disabled={checkingOnline}
              className="hwf-btn rpg-btn-gold min-h-[44px] px-6 py-2.5 text-sm font-bold rounded-none inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${checkingOnline ? 'animate-spin' : ''}`} />
              {checkingOnline
                ? loc === 'vi'
                  ? 'Đang kiểm tra...'
                  : 'Checking...'
                : loc === 'vi'
                  ? 'Thử kết nối lại'
                  : 'Retry Connection'}
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`hwf-toast-in fixed bottom-24 left-1/2 z-[60] px-4 py-2 rounded-none border-2 text-xs sm:text-sm font-bold shadow-xl backdrop-blur-sm ${
            toast.kind === 'ok'
              ? 'border-[#82F5CE]/75 bg-[#1B3A2E]/94 text-[#B8FFE5]'
              : toast.kind === 'err'
              ? 'border-[#FF967D]/75 bg-[#461E16]/94 text-[#FFD8CF]'
              : 'border-[#F0C66B]/80 bg-[#3B2A1A]/94 text-[#FFF2D4]'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
