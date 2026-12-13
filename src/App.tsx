import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Smartphone,
  Map as MapIcon,
  Sun,
  Moon,
  Star,
  Car,
  Film,
  ArrowRight,
  Swords,
  EyeOff,
  Cpu,
  Briefcase,
  Sliders,
  Radio,
  Wrench,
  Shirt,
  FileSearch,
  Waves,
  PhoneIncoming,
  PhoneOff,
  PhoneCall,
  AlertTriangle,
  Shield,
} from 'lucide-react';
import { FLOOD_STAGE_LABELS, NagaraWorld, TimeOfDay, WorldTelemetry } from './game/NagaraWorld';
import {
  BAR_DRINKS,
  BarDrinkDef,
  CUTSCENE_A_BEATS,
  CUTSCENE_B_BEATS,
  CUTSCENE_B_BETRAYAL_BEATS,
  CutsceneBeat,
  DEFAULT_GAME_SETTINGS,
  GameNotification,
  GameSettings,
  INTRO_CINEMATIC_BEATS,
  InteriorId,
  LedgerEntry,
  MASTER_ROADMAP_STAGES,
  MISSIONS,
  MissionDef,
  MissionId,
  RANSOM_PLAN_NODES,
  RansomPlanNode,
  SMARTPHONE_CONTACTS,
  SmartphoneMessage,
  TelemetryLogRow,
  WEAPON_ARSENAL,
  WeaponId,
} from './data/gameData';
import { BurnerPhoneModal, PhoneTab as CyberDeckTab } from './components/BurnerPhoneModal';
import { LiquidBurnerOverlay } from './components/LiquidBurnerOverlay';
import { LiquidGlassFilter } from './components/LiquidGlassFilter';
import { HudControlCenter } from './components/HudControlCenter';
import { JobsBoardModal } from './components/JobsBoardModal';
import { GarageAndSafehouseModal } from './components/GarageAndSafehouseModal';
import { NotificationBanner } from './components/NotificationBanner';
import { WardrobeModal } from './components/WardrobeModal';
import { FullMapModal } from './components/FullMapModal';
import { SettingsAndSaveModal } from './components/SettingsAndSaveModal';
import { MirrorMissionModal } from './components/MirrorMissionModal';
import { LedgerModal } from './components/LedgerModal';
import { CyberFreezeModal } from './components/CyberFreezeModal';
import { MinimapCanvas } from './components/MinimapCanvas';
import { TelemetryScopeModal } from './components/TelemetryScopeModal';
import { MiniTestAndFinaleModal, MiniTestResult } from './components/MiniTestAndFinaleModal';
import { RADIO_STATIONS, RadioState, soundEngine } from './audio/soundEngine';
import { WardrobeConfig } from './game/characterFactory';
import {
  clearSavedGame,
  DEFAULT_WARDROBE,
  loadSavedGame,
  writeSavedGame,
} from './game/saveManager';
import { MARK_PROFILES } from './data/gameData';
import { HudSettings, loadHudSettings, saveHudSettings } from './data/hudSettings';
import {
  ActiveJobState,
  createHustleJobFromBeacon,
  DEFAULT_VEHICLE_MODS,
  generateJobBoard,
  generateRandomWorldEvent,
  HustleBeaconDef,
  OPEN_CITY_HUSTLE_BEACONS,
  RepeatableJob,
  VehicleModConfig,
  WorldEventAlert,
} from './game/jobSystem';

const INITIAL_TELEMETRY: WorldTelemetry = {
  x: -18,
  z: -18,
  heading: Math.PI,
  speedKmh: 0,
  inVehicle: false,
  vehicleLabel: 'On Foot',
  vehicleType: 'car',
  drifting: false,
  inFloodwater: false,
  floodActive: false,
  floodStage: 0,
  floodStageLabel: 'Clear',
  floodDepthM: 0,
  powerOutageActive: false,
  vehicleHealth: 100,
  currentGear: 1,
  handbrakeActive: false,
  engineStalled: false,
  jumpPhase: 'grounded',
  interiorId: 'SAFEHOUSE',
  nearVehicleLabel: null,
  nearStealTraffic: false,
  nearMissionAction: null,
  nearJobPrompt: null,
  distanceToJob: null,
  nearNpcPrompt: null,
  npcDialog: null,
  zone: 'Raka’s Safehouse · Silk Grid',
  fps: 60,
  frameTimeMs: 16.6,
  drawCalls: 0,
  triangles: 0,
  gpuGeometries: 0,
  gpuTextures: 0,
  qualityProfile: 'high',
  gpuRenderer: 'Initializing WebGL2...',
  isSoftwareGl: false,
  heat: 0,
  bustedProgress: 0,
  closestPoliceDist: 999,
  policeState: 'idle',
  policeHasLos: false,
  policeEvading: false,
  evadeTimerSec: 0,
  arrestState: null,
  playerHealth: 100,
  playerMaxHealth: 100,
  playerStamina: 100,
  isBlocking: false,
  policePositions: [],
  vehiclePositions: [],
  npcPositions: [],
  beaconPos: null,
  distanceToBeacon: null,
  gpsRoute: null,
  isCrouching: false,
  dayBlend: 0,
  activeChunkCoords: { cx: 0, cz: 0, count: 25 },
  customWaypoint: null,
  nearDronePrompt: null,
  nearStealthTakedown: null,
  nearHustlePrompt: null,
  activeWeapon: 'shock_baton',
  unlockedWeapons: ['shock_baton'],
  evidenceCollected: 0,
};

const STARTER_MESSAGES: SmartphoneMessage[] = [
  {
    id: 'msg_init_1',
    from: 'Bhai Saab',
    contactId: 'bhai_saab',
    text: 'Raka, Mayor Shenoy froze the ₹400 Cr flood-drain relief escrow. Start at your Safehouse Desk [E] or press [Tab] to breach leaks and build the Monsoon Ransom fund.',
    time: '21:14',
    unread: true,
  },
  {
    id: 'msg_init_2',
    from: 'Amma (Mother)',
    contactId: 'amma',
    text: 'Beta, heavy monsoon warnings in Old Rona tonight. Visit home when you can, and stay safe near the storm canals.',
    time: '21:08',
    unread: true,
  },
  {
    id: 'msg_init_3',
    from: 'Kiran · Mod Garage',
    contactId: 'garage_kiran',
    text: 'Garage bays are open in Silk Grid East. Open the Garage tab on your Smartphone [P] anytime to summon a street car, bike, cab, or SUV curbside.',
    time: '20:52',
    unread: false,
  },
  {
    id: 'msg_init_4',
    from: '1930 Cyber Helpline',
    contactId: 'helpline_1930',
    text: 'SAFETY ADVISORY (EDUCATIONAL): Real officials never enforce "Digital Arrest" over video/voice calls or demand escrow transfers. Dial 1930 or visit cybercrime.gov.in.',
    time: '20:30',
    unread: false,
  },
];

function makeParticipantId(): string {
  const existing = localStorage.getItem('sz_participant_id');
  if (existing) return existing;
  const id = `SZ-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  localStorage.setItem('sz_participant_id', id);
  return id;
}

function formatClockNow(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<NagaraWorld | null>(null);
  const sessionStartRef = useRef(Date.now());
  const pawnFenceUsedRef = useRef(false);
  const mayorDossierUsedRef = useRef(false);

  const initialSave = useMemo(() => loadSavedGame(), []);

  const [participantId] = useState<string>(() => makeParticipantId());
  const [telemetry, setTelemetry] = useState<WorldTelemetry>(INITIAL_TELEMETRY);
  const [aiConfigured, setAiConfigured] = useState<boolean>(true);
  const [aiModel, setAiModel] = useState<string>('gemini-4-hydrogen');
  const [replayMode, setReplayMode] = useState<boolean>(false);

  // Core RONA progression state (hydrated from SaveDataV2)
  const [cash, setCash] = useState<number>(() => initialSave?.cash ?? 45000);
  const [rep, setRep] = useState<number>(() => initialSave?.rep ?? 10);
  const [trace, setTrace] = useState<number>(() => initialSave?.trace ?? 10);
  const [unlockedMarkIds, setUnlockedMarkIds] = useState<string[]>(() => initialSave?.harvestedMarks ?? []);
  const [fundedPlanNodes, setFundedPlanNodes] = useState<string[]>(() => initialSave?.fundedNodes ?? []);
  const [ledger, setLedger] = useState<LedgerEntry[]>(() => initialSave?.ledger ?? []);
  const [completedMissions, setCompletedMissions] = useState<MissionId[]>(
    () => initialSave?.completedMissions ?? []
  );
  const [activeMissionIdx, setActiveMissionIdx] = useState<number>(() =>
    Math.min(initialSave?.missionIdx ?? 0, MISSIONS.length - 1)
  );

  // Mission sub-stage flags
  const [mayorCaptured, setMayorCaptured] = useState<boolean>(() => initialSave?.m3SubStage === 'HAUL_APEX');
  const [stfEscapeActive, setStfEscapeActive] = useState<boolean>(() => Boolean(initialSave?.m4Escaping));
  const [introPlayed, setIntroPlayed] = useState<boolean>(() => Boolean(initialSave));
  const [evidenceChips, setEvidenceChips] = useState<number>(() => initialSave?.evidenceChips ?? 0);

  // Wardrobe, Settings, Messages, Notifications, Save Timestamp
  const [wardrobe, setWardrobe] = useState<WardrobeConfig>(() => initialSave?.wardrobe ?? DEFAULT_WARDROBE);
  const [settings, setSettings] = useState<GameSettings>(() => initialSave?.settings ?? DEFAULT_GAME_SETTINGS);
  const [messages, setMessages] = useState<SmartphoneMessage[]>(() =>
    initialSave && initialSave.messages.length > 0 ? initialSave.messages : STARTER_MESSAGES
  );
  const [notifications, setNotifications] = useState<GameNotification[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() => initialSave?.savedAt ?? null);

  // Real-Time 3D In-Engine Cutscene Queue
  const [activeCutscene, setActiveCutscene] = useState<{
    id: 'INTRO' | 'A' | 'B' | 'B_BETRAYAL';
    beats: CutsceneBeat[];
    idx: number;
  } | null>(null);

  // Overlays & HUD states
  const [flowScreen, setFlowScreen] = useState<
    'SPLASH' | 'PRE_TEST' | 'GAME' | 'FINALE_CHOICE' | 'POST_TEST' | 'SCORECARD'
  >('SPLASH');
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneInitialTab, setPhoneInitialTab] = useState<CyberDeckTab>('breach');
  const [burnerOpen, setBurnerOpen] = useState(false);
  const [fullMapOpen, setFullMapOpen] = useState(false);
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [mirrorOpen, setMirrorOpen] = useState(false);
  const [freezeOpen, setFreezeOpen] = useState(false);
  const [missionsDrawerOpen, setMissionsDrawerOpen] = useState(false);
  const [jobsModalTab, setJobsModalTab] = useState<'contracts' | 'story'>('contracts');
  const [garageModalOpen, setGarageModalOpen] = useState(false);
  const [garageModalTab, setGarageModalTab] = useState<'garage' | 'safehouse' | 'evidence'>('garage');
  const [hudControlOpen, setHudControlOpen] = useState(false);
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [hudSettings, setHudSettings] = useState<HudSettings>(() => loadHudSettings());

  // Dynamic Repeatable Jobs, World Events, Economy Upgrades & 5-Stage Flood Crisis
  const [floodStage, setFloodStage] = useState<number>(() => initialSave?.floodStage ?? 0);
  const [jobSeed, setJobSeed] = useState<number>(0);
  const [availableJobs, setAvailableJobs] = useState<RepeatableJob[]>(() =>
    generateJobBoard(initialSave?.floodStage ?? 0, 0)
  );
  const [activeJob, setActiveJob] = useState<ActiveJobState | null>(null);
  const [activeWorldEvent, setActiveWorldEvent] = useState<WorldEventAlert | null>(null);
  const [completedJobsCount, setCompletedJobsCount] = useState<number>(
    () => initialSave?.completedJobsCount ?? 0
  );
  const [districtTrust, setDistrictTrust] = useState<number>(
    () => initialSave?.districtTrust ?? 35
  );
  const [safehouseUpgrades, setSafehouseUpgrades] = useState<string[]>(
    () => initialSave?.safehouseUpgrades ?? []
  );
  const [vehicleMods, setVehicleMods] = useState<VehicleModConfig>(
    () => initialSave?.vehicleMods ?? DEFAULT_VEHICLE_MODS
  );
  const [unlockedEvidenceIds, setUnlockedEvidenceIds] = useState<string[]>(
    () => initialSave?.unlockedEvidenceIds ?? ['ev_pump_log']
  );
  const [pendingCyberJob, setPendingCyberJob] = useState<RepeatableJob | null>(null);
  const [incomingCall, setIncomingCall] = useState<{
    caller: string;
    role: string;
    message: string;
    jobOffer?: RepeatableJob;
  } | null>(null);

  // Environment atmosphere
  const [rainOn, setRainOn] = useState(true);
  const [floodOn, setFloodOn] = useState(() => (initialSave?.floodStage ?? 0) >= 2);
  const [timeMode, setTimeMode] = useState<TimeOfDay>(() => initialSave?.timeMode ?? 'night');
  const [muted, setMuted] = useState(false);
  const [radioState, setRadioState] = useState<RadioState>(() => soundEngine.getRadioState());
  const [mapZoom, setMapZoom] = useState<number>(1);
  const [toast, setToast] = useState<string | null>(null);

  const hudHidden = hudSettings.hudHidden;
  const setHudHidden = useCallback((val: boolean | ((prev: boolean) => boolean)) => {
    setHudSettings((prev) => {
      const nextHidden = typeof val === 'function' ? val(prev.hudHidden) : val;
      const next = { ...prev, hudHidden: nextHidden };
      saveHudSettings(next);
      return next;
    });
  }, []);

  const updateHudSettings = useCallback((next: HudSettings) => {
    setHudSettings(next);
    saveHudSettings(next);
  }, []);

  // Research instrument states
  const [preResult, setPreResult] = useState<MiniTestResult | null>(null);
  const [postResult, setPostResult] = useState<MiniTestResult | null>(null);
  const [mirrorStats, setMirrorStats] = useState<{
    timeSec: number;
    anomaliesFound: number;
    tacticsStamped: number;
  } | null>(null);
  const [endingChoice, setEndingChoice] = useState<'THRONE' | 'BURN' | null>(() => {
    if (initialSave?.endingChoice === 'throne') return 'THRONE';
    if (initialSave?.endingChoice === 'broadcast') return 'BURN';
    return null;
  });
  const [logs, setLogs] = useState<TelemetryLogRow[]>([]);
  const [barMenuOpen, setBarMenuOpen] = useState(false);
  const [weaponWheelOpen, setWeaponWheelOpen] = useState(false);
  const [modeSelectorOpen, setModeSelectorOpen] = useState(true);
  const [unlockedWeapons, setUnlockedWeapons] = useState<WeaponId[]>(['shock_baton']);
  const [activeDrinkBuff, setActiveDrinkBuff] = useState<{
    name: string;
    composureBoost: number;
    meleeBoostPct: number;
    intoxicationLevel: number;
    expiresAtMs: number;
  } | null>(null);

  const activeMission: MissionDef = MISSIONS[Math.min(activeMissionIdx, MISSIONS.length - 1)];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 4400);
  }, []);

  const pushNotification = useCallback(
    (
      sender: string,
      title: string,
      body: string,
      accent: GameNotification['accent'] = 'cyan',
      playChime = true
    ) => {
      const id = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const notif: GameNotification = {
        id,
        sender,
        title,
        body,
        accent,
        timestamp: formatClockNow(),
        createdAt: Date.now(),
      };
      setNotifications((prev) => [notif, ...prev].slice(0, 14));
      if (playChime) {
        soundEngine.playNotificationChime();
      }
      window.setTimeout(() => {
        setNotifications((curr) => curr.filter((n) => n.id !== id));
      }, 8500);
    },
    []
  );

  const pushSmartphoneMessage = useCallback(
    (contactId: string, from: string, text: string, unread = true) => {
      const msg: SmartphoneMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        from,
        contactId,
        text,
        time: formatClockNow(),
        unread,
      };
      setMessages((prev) => [msg, ...prev].slice(0, 40));
    },
    []
  );

  const logTelemetry = useCallback(
    (row: { event: string; tactic?: string; latencyMs?: number; detail?: string }) => {
      const timeSec = Math.round((Date.now() - sessionStartRef.current) / 1000);
      setLogs((prev) => [
        ...prev,
        {
          timeSec,
          event: row.event,
          tactic: row.tactic,
          latencyMs: row.latencyMs,
          mode: replayMode ? 'REPLAY_SCRIPTED' : 'LIVE_AI',
          detail: row.detail,
        },
      ]);
    },
    [replayMode]
  );

  // Auto-save to localStorage (SaveDataV2) & sync Safehouse wallboard
  const performSave = useCallback(
    (showBanner = false) => {
      const saved = writeSavedGame({
        cash,
        rep,
        trace,
        missionIdx: activeMissionIdx,
        completedMissions,
        harvestedMarks: unlockedMarkIds,
        fundedNodes: fundedPlanNodes as RansomPlanNode['id'][],
        m3SubStage: mayorCaptured ? 'HAUL_APEX' : 'DRIVE_PUMP',
        m4Escaping: stfEscapeActive,
        mirrorScore: mirrorStats?.anomaliesFound ?? 0,
        endingChoice: endingChoice === 'THRONE' ? 'throne' : endingChoice === 'BURN' ? 'broadcast' : null,
        ledger,
        wardrobe,
        timeMode: timeMode === 'day' ? 'day' : 'night',
        settings,
        messages,
        evidenceChips,
        completedJobsCount,
        districtTrust,
        safehouseUpgrades,
        vehicleMods,
        unlockedEvidenceIds,
        floodStage,
      });
      setLastSavedAt(saved.savedAt);
      if (showBanner) {
        pushNotification('RONA-OS', 'Campaign Saved', 'Progress, wardrobe, mods, and ledger saved locally.', 'emerald');
      }
    },
    [
      cash,
      rep,
      trace,
      activeMissionIdx,
      completedMissions,
      unlockedMarkIds,
      fundedPlanNodes,
      mayorCaptured,
      stfEscapeActive,
      mirrorStats,
      endingChoice,
      ledger,
      wardrobe,
      timeMode,
      settings,
      messages,
      evidenceChips,
      completedJobsCount,
      districtTrust,
      safehouseUpgrades,
      vehicleMods,
      unlockedEvidenceIds,
      floodStage,
      pushNotification,
    ]
  );

  useEffect(() => {
    worldRef.current?.updateBlueprintBoard(fundedPlanNodes);
    const timer = window.setTimeout(() => {
      performSave(false);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [fundedPlanNodes, performSave]);

  // Apply settings, jump keybind & vehicle mods to world & soundEngine
  useEffect(() => {
    soundEngine.setMasterVolume(settings.masterVolume);
    worldRef.current?.setMouseSensitivity(settings.mouseSensitivity);
    worldRef.current?.setGraphicsQuality(settings.graphicsQuality);
  }, [settings]);

  useEffect(() => {
    worldRef.current?.setJumpKey(hudSettings.jumpKey);
  }, [hudSettings.jumpKey]);

  useEffect(() => {
    worldRef.current?.applyVehicleMods(vehicleMods);
  }, [vehicleMods]);

  // Apply wardrobe to 3D Raka rig
  useEffect(() => {
    worldRef.current?.applyWardrobe(wardrobe);
  }, [wardrobe]);

  const handleSetFloodStage = useCallback(
    (stage: number) => {
      const clamped = Math.max(0, Math.min(5, stage));
      setFloodStage(clamped);
      setFloodOn(clamped >= 2);
      if (clamped >= 1 && clamped <= 4) setRainOn(true);
      worldRef.current?.setFloodStage(clamped);
      setAvailableJobs(generateJobBoard(clamped, jobSeed));
      const label = FLOOD_STAGE_LABELS[clamped] ?? 'Clear';
      showToast(`Monsoon Flood Stage ${clamped}: ${label}`);
      if (clamped >= 2 && clamped <= 4) {
        pushNotification(
          'RONA FLOOD CONTROL',
          `Stage ${clamped} · ${label}`,
          clamped >= 3
            ? 'Severe water levels & power flickers reported! High-payout Flood Relief contracts active.'
            : 'Rising canal water in Old Rona & Dockside. Low sports cars risk stalling.',
          clamped >= 4 ? 'rose' : 'amber'
        );
      }
    },
    [jobSeed, pushNotification, showToast]
  );

  const finalizeRepeatableJob = useCallback(
    (job: RepeatableJob, damageTaken = 0) => {
      const hasDesk = safehouseUpgrades.includes('desk');
      const hasBoard = safehouseUpgrades.includes('evidence_wall');
      const deskBonus =
        hasDesk && (job.category === 'detective' || job.category === 'cyber') ? 1.15 : 1.0;
      const damagePenalty =
        job.category === 'driving' ? Math.max(0.65, 1 - damageTaken * 0.008) : 1.0;
      const payout = Math.round(job.rewardCash * deskBonus * damagePenalty);
      const repGain = job.rewardRep + (hasBoard ? 5 : 0);

      soundEngine.playCashChime();
      setCash((c) => c + payout);
      setRep((r) => r + repGain);
      setCompletedJobsCount((n) => n + 1);
      setDistrictTrust((t) => Math.min(100, t + job.districtTrustDelta));
      setActiveJob(null);
      worldRef.current?.setJobMarker(null);

      if (job.title.toLowerCase().includes('transformer') || job.title.toLowerCase().includes('power')) {
        worldRef.current?.restoreDistrictPower();
      }

      // Log payout into the persistent Ledger
      const entry: LedgerEntry = {
        id: `job_led_${Date.now()}`,
        timestamp: formatClockNow(),
        markName: `${job.title} (${job.district})`,
        markAge: 0,
        occupation: `${job.client} · ${job.category.replace('_', ' ')}`,
        outcome: 'HOOKED',
        cashDelta: payout,
        tacticsUsed: [],
        aftermath: `Completed ${job.category.replace('_', ' ')} contract for ${job.client}. District trust +${job.districtTrustDelta}%.`,
      };
      setLedger((prev) => [entry, ...prev]);

      pushNotification(
        'CONTRACT COMPLETE',
        job.title,
        `Earned +₹${payout.toLocaleString('en-IN')} · +${repGain} REP · Trust +${job.districtTrustDelta}%`,
        'emerald'
      );
      showToast(`Contract complete! +₹${payout.toLocaleString('en-IN')} deposited.`);
      const nextSeed = jobSeed + 1;
      setJobSeed(nextSeed);
      setAvailableJobs(generateJobBoard(floodStage, nextSeed));
    },
    [floodStage, jobSeed, pushNotification, safehouseUpgrades, showToast]
  );

  const handleAcceptJob = useCallback(
    (job: RepeatableJob) => {
      const hasPickup = typeof job.pickupX === 'number' && typeof job.pickupZ === 'number';
      const phase: ActiveJobState['phase'] = hasPickup ? 'pickup' : 'deliver';
      setActiveJob({
        job,
        phase,
        timeRemainingSec: job.timeLimitSec,
        startedAtMs: Date.now(),
        vehicleDamageTaken: 0,
      });
      setActiveWorldEvent(null);
      worldRef.current?.setCustomWaypoint(null);
      const tx = hasPickup ? job.pickupX! : job.targetX;
      const tz = hasPickup ? job.pickupZ! : job.targetZ;
      worldRef.current?.setJobMarker({
        x: tx,
        z: tz,
        label: hasPickup ? `Pick up cargo (${job.title})` : job.objectivePrompt,
        colorHex: job.category === 'flood' ? 0x38bdf8 : 0x34d399,
      });
      soundEngine.playNotificationChime();
      showToast(`Contract active: ${job.title} — follow the GPS marker!`);
    },
    [showToast]
  );

  const handleCancelJob = useCallback(() => {
    setActiveJob(null);
    worldRef.current?.setJobMarker(null);
    showToast('Contract abandoned.');
  }, [showToast]);

  // Countdown timer for active jobs + periodic dynamic world events & incoming calls
  useEffect(() => {
    if (flowScreen !== 'GAME') return;
    const iv = window.setInterval(() => {
      setActiveJob((curr) => {
        if (!curr) return null;
        const nextSec = curr.timeRemainingSec - 1;
        if (nextSec <= 0) {
          worldRef.current?.setJobMarker(null);
          showToast(`Contract expired: ${curr.job.title}`);
          pushNotification('CONTRACT FAILED', curr.job.title, 'Timer ran out before completion.', 'rose');
          return null;
        }
        return { ...curr, timeRemainingSec: nextSec };
      });

      setActiveWorldEvent((evt) => {
        if (evt && Date.now() > evt.expiresAtMs) {
          return null;
        }
        return evt;
      });
    }, 1000);
    return () => window.clearInterval(iv);
  }, [flowScreen, pushNotification, showToast]);

  useEffect(() => {
    if (flowScreen !== 'GAME') return;
    const eventIv = window.setInterval(() => {
      if (activeJob || activeWorldEvent || incomingCall) return;
      if (Math.random() < 0.55) {
        const evt = generateRandomWorldEvent(floodStage);
        setActiveWorldEvent(evt);
        if (hudSettings.notifications.jobInvites || hudSettings.notifications.emergencyWarnings) {
          pushNotification(
            evt.kind === 'rescue' || evt.kind === 'power_panel' ? 'EMERGENCY DISPATCH' : 'STREET LEAD',
            evt.title,
            evt.detail,
            evt.kind === 'rescue' ? 'amber' : 'cyan'
          );
        }
      } else if (hudSettings.notifications.calls && availableJobs.length > 0) {
        const offer = availableJobs[Math.floor(Math.random() * availableJobs.length)];
        soundEngine.playPhoneRing();
        setIncomingCall({
          caller: offer.client,
          role: `${offer.district} · Priority Offer`,
          message: `Raka, I need a quick hand with "${offer.title}" — paying ₹${offer.rewardCash.toLocaleString('en-IN')}. Want the GPS ping?`,
          jobOffer: offer,
        });
      }
    }, 68000);
    return () => window.clearInterval(eventIv);
  }, [
    activeJob,
    activeWorldEvent,
    availableJobs,
    floodStage,
    flowScreen,
    hudSettings.notifications.calls,
    hudSettings.notifications.emergencyWarnings,
    hudSettings.notifications.jobInvites,
    incomingCall,
    pushNotification,
  ]);

  // Health check
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => {
        setAiConfigured(Boolean(d.aiConfigured));
        if (d.model) setAiModel(d.model);
        if (!d.aiConfigured) setReplayMode(true);
      })
      .catch(() => {
        setAiConfigured(false);
        setReplayMode(true);
      });
  }, []);

  const handleToggleDayNight = useCallback(
    (target: 'day' | 'night') => {
      setTimeMode(target);
      worldRef.current?.setTimeMode(target);
      if (target === 'day') {
        setRainOn(false);
        worldRef.current?.setRain(false);
        showToast('☀️ DAYTIME VIVID — Golden sunlight, drifting clouds & vibrant RONA streets active.');
        pushNotification('RONA WEATHER', 'Daytime Vivid Mode', 'Sunlight & clear skies over Silk Grid and Koramangala-9.', 'amber', false);
      } else {
        setRainOn(true);
        worldRef.current?.setRain(true);
        showToast('🌙 CYBER NIGHT — Rain-slicked neon reflections & deep noir atmosphere active.');
        pushNotification('RONA WEATHER', 'Cyber Night Mode', 'Midnight indigo skyline & rain-slicked neon avenues active.', 'cyan', false);
      }
    },
    [pushNotification, showToast]
  );

  // Start Real-Time 3D In-Engine Cutscene
  const startCutscene = useCallback((id: 'INTRO' | 'A' | 'B' | 'B_BETRAYAL') => {
    const beats =
      id === 'INTRO'
        ? INTRO_CINEMATIC_BEATS
        : id === 'A'
          ? CUTSCENE_A_BEATS
          : id === 'B'
            ? CUTSCENE_B_BEATS
            : CUTSCENE_B_BETRAYAL_BEATS;
    setPhoneOpen(false);
    setBurnerOpen(false);
    setFullMapOpen(false);
    setWardrobeOpen(false);
    setSettingsOpen(false);
    setLedgerOpen(false);
    setMissionsDrawerOpen(false);
    setActiveCutscene({ id, beats, idx: 0 });
    worldRef.current?.setCutsceneShot(beats[0].cameraShot);
    soundEngine.speak(beats[0].text, beats[0].voicePitch, beats[0].voiceRate);
    if (id === 'B_BETRAYAL') {
      soundEngine.playAlarm();
    }
  }, []);

  const finishCutscene = useCallback(
    (id: 'INTRO' | 'A' | 'B' | 'B_BETRAYAL') => {
      soundEngine.stopSpeech();
      setActiveCutscene(null);
      worldRef.current?.setCutsceneShot(null);

      if (id === 'INTRO') {
        setIntroPlayed(true);
        worldRef.current?.enterInterior('SAFEHOUSE');
        showToast('M01 ACTIVE: Walk to Safehouse Desk [E], press [Tab] for Cyber-Deck, or press [P] for Smartphone!');
        pushNotification(
          'BHAI SAAB',
          'M01: Dark-Web Breach Ready',
          'Open Cyber-Deck [Tab] to harvest leaks, or step outside [E] to roam infinite RONA.',
          'cyan'
        );
      } else if (id === 'A') {
        setPhoneInitialTab('breach');
        setPhoneOpen(true);
      } else if (id === 'B') {
        setPhoneInitialTab('line');
        setPhoneOpen(true);
      } else if (id === 'B_BETRAYAL') {
        setStfEscapeActive(true);
        setFloodOn(true);
        setRainOn(true);
        worldRef.current?.setFlood(true);
        worldRef.current?.setRain(true);
        worldRef.current?.unlockFloodRig();
        worldRef.current?.teleportNear(140, -126);
        worldRef.current?.setHeat(5);
        showToast('5-STAR STF BREACH! Mayor Shenoy framed you — escape Koramangala-9 back to Silk Grid Safehouse!');
        pushNotification(
          'STF DISPATCH',
          '5-STAR LOCKDOWN · KORAMANGALA-9',
          'ACP Raghav tactical units closing in! Escape back to your Silk Grid Safehouse.',
          'rose'
        );
      }
    },
    [pushNotification, showToast]
  );

  const advanceCutscene = useCallback(() => {
    if (!activeCutscene) return;
    const nextIdx = activeCutscene.idx + 1;
    if (nextIdx >= activeCutscene.beats.length) {
      finishCutscene(activeCutscene.id);
    } else {
      const nextBeat = activeCutscene.beats[nextIdx];
      setActiveCutscene({ ...activeCutscene, idx: nextIdx });
      worldRef.current?.setCutsceneShot(nextBeat.cameraShot);
      soundEngine.speak(nextBeat.text, nextBeat.voicePitch, nextBeat.voiceRate);
      if (nextBeat.cameraShot === 'stf_breach') soundEngine.playAlarm();
    }
  }, [activeCutscene, finishCutscene]);

  const completeMission = useCallback(
    (m: MissionDef) => {
      soundEngine.playCashChime();
      setCash((c) => c + m.rewardCash);
      setRep((r) => r + m.rewardRep);
      setCompletedMissions((prev) => (prev.includes(m.id) ? prev : [...prev, m.id]));
      showToast(
        `Mission ${m.code} "${m.title}" Complete!${
          m.rewardCash > 0 ? ` +₹${m.rewardCash.toLocaleString('en-IN')}` : ''
        }`
      );
      pushNotification(
        'MISSION COMPLETE',
        `M${m.code}: ${m.title}`,
        `Reward: +₹${m.rewardCash.toLocaleString('en-IN')} · +${m.rewardRep} REP`,
        'emerald'
      );
      logTelemetry({ event: 'MISSION_COMPLETE', detail: m.id });

      const nextIdx = MISSIONS.findIndex((x) => x.id === m.id) + 1;
      if (nextIdx < MISSIONS.length) {
        setActiveMissionIdx(nextIdx);
        const nextM = MISSIONS[nextIdx];
        if (nextM.id === 'M07') {
          worldRef.current?.setDroneMissionActive(true);
          pushSmartphoneMessage(
            'bhai_saab',
            'Bhai Saab',
            'Mayor Shenoy launched a Rogue Courier Drone over Koramangala-9 carrying the backup ₹400 Cr flood ledger. Track the GPS signal and hijack it [E]!'
          );
          pushNotification(
            'BHAI SAAB',
            'M07: Rogue Drone Detected',
            'Courier drone hovering over Koramangala-9 Tech Sector — intercept and press [E] to hijack!',
            'violet'
          );
        } else if (nextM.id === 'M08') {
          pushSmartphoneMessage(
            'bhai_saab',
            'Bhai Saab',
            'You have the decrypted 400-Crore flood ledger, Raka. Head to Mayor Shenoy’s Civic Office (-145, -133) and decide RONA’s fate.'
          );
          pushNotification(
            'FINAL ACT',
            'M08: Throne or Burn',
            'Enter Mayor Shenoy’s Civic Office at Civic Plaza to trigger the RONA Finale.',
            'amber'
          );
        }
      }
    },
    [logTelemetry, pushNotification, pushSmartphoneMessage, showToast]
  );

  const onReachBeaconRef = useRef<() => void>(() => {});
  const onInteractHotspotRef = useRef<(hotspotId: string) => void>(() => {});
  const onInterceptDroneRef = useRef<() => void>(() => {});
  const onCollectEvidenceRef = useRef<(count: number) => void>(() => {});
  const onJobMarkerInteractRef = useRef<() => void>(() => {});
  const onHustleBeaconInteractRef = useRef<(id: HustleBeaconDef['id']) => void>(() => {});
  const onVehicleDamageRef = useRef<(amount: number) => void>(() => {});

  useEffect(() => {
    onReachBeaconRef.current = () => {
      const m = activeMission;
      if (m.type === 'BREACH_AND_CALL' || m.type === 'FUND_PLAN') {
        setPhoneInitialTab(m.type === 'FUND_PLAN' ? 'plan' : 'breach');
        setPhoneOpen(true);
      } else if (m.type === 'SNATCH_MAYOR') {
        if (!mayorCaptured) {
          worldRef.current?.enterInterior('PUMP_HOUSE');
          showToast('Entered Rona Municipal Pump House! Walk to the console [E] to stun guards and abduct Mayor Shenoy.');
        } else {
          setMayorCaptured(false);
          worldRef.current?.setHeat(0);
          completeMission(m);
          worldRef.current?.enterInterior('APEX_FLOOR14');
          startCutscene('B');
        }
      } else if (m.type === 'RANSOM_BACKSNATCH') {
        if (!stfEscapeActive) {
          worldRef.current?.enterInterior('APEX_FLOOR14');
          startCutscene('B');
        } else {
          setStfEscapeActive(false);
          worldRef.current?.setHeat(0);
          completeMission(m);
          setTrace(100);
          setFreezeOpen(true);
        }
      } else if (m.type === 'CYBER_FREEZE') {
        setTrace(100);
        setFreezeOpen(true);
      } else if (m.type === 'MIRROR_MISSION') {
        worldRef.current?.enterInterior('MOTHERS_HOUSE');
        showToast('Inside Mother’s House in Old Rona — step beside Amma and press [E] to expose the forged warrant!');
      } else if (m.type === 'FINALE_CHOICE') {
        worldRef.current?.enterInterior('MAYORS_OFFICE');
        showToast('Inside Mayor Shenoy’s Civic Office — step to the executive desk [E] to decide RONA’s fate!');
      }
    };

    onInterceptDroneRef.current = () => {
      const m7 = MISSIONS.find((m) => m.id === 'M07');
      if (m7 && !completedMissions.includes('M07')) {
        completeMission(m7);
      } else {
        setCash((c) => c + 25000);
        pushNotification('DRONE HIJACKED', 'Encrypted Ledger Secured', 'Recovered ₹400 Cr flood-drain slush ledger (+₹25,000 bonus).', 'emerald');
      }
    };

    onCollectEvidenceRef.current = (count: number) => {
      setEvidenceChips(count);
      setCash((c) => c + 5000);
      setRep((r) => r + 8);
      pushNotification(
        'EVIDENCE RECOVERED',
        `Flood-Ledger Data Chip (${count}/6)`,
        'Encrypted municipal drainage proof collected (+₹5,000 · +8 REP). Fence or hold for Civic Plaza.',
        'cyan'
      );
    };

    onInteractHotspotRef.current = (hotspotId: string) => {
      if (hotspotId === 'SAFEHOUSE_DESK') {
        soundEngine.init();
        setPhoneInitialTab(activeMission.type === 'FUND_PLAN' ? 'plan' : 'breach');
        setPhoneOpen(true);
      } else if (hotspotId === 'SAFEHOUSE_BED') {
        const next: 'day' | 'night' = timeMode === 'day' ? 'night' : 'day';
        handleToggleDayNight(next);
        worldRef.current?.healPlayerFull();
        showToast(`Rested at Safehouse — HP restored & lighting switched to ${next === 'day' ? 'Daytime Vivid' : 'Cyber Night'}.`);
      } else if (hotspotId === 'SAFEHOUSE_WARDROBE') {
        setWardrobeOpen(true);
      } else if (hotspotId === 'MOTHERS_MIRROR') {
        soundEngine.init();
        setMirrorOpen(true);
      } else if (hotspotId === 'PUMP_ABDUCT') {
        soundEngine.playStampThud();
        setMayorCaptured(true);
        worldRef.current?.exitInterior();
        worldRef.current?.setHeat(3);
        showToast('EMP triggered! Convoy guards stunned & Mayor Shenoy secured — haul him to Apex Tower Floor 14 in Koramangala-9!');
        pushNotification('HEIST PHASE 2', 'Mayor Shenoy Captured', 'Evade 3-Star STF interceptors and drive to Apex Tower Floor 14.', 'amber');
      } else if (hotspotId === 'APEX_TREASURY') {
        startCutscene('B');
      } else if (hotspotId === 'cyber_cafe_terminal') {
        soundEngine.init();
        setPhoneInitialTab('breach');
        setPhoneOpen(true);
      } else if (hotspotId === 'chai_tapri_counter') {
        worldRef.current?.healPlayerFull();
        soundEngine.playCashChime();
        showToast('Ordered Masala Cutting Chai — 100% HP & Stamina restored!');
        pushNotification(
          'SHARMA CHAI TAPRI',
          'HP Restored + Street Rumor',
          '“Mayor’s courier drone orbits Koramangala-9 towers after midnight, detective.”',
          'amber'
        );
      } else if (hotspotId === 'pawn_shop_fence') {
        if (evidenceChips > 0) {
          const payout = evidenceChips * 8000;
          setCash((c) => c + payout);
          setEvidenceChips(0);
          soundEngine.playCashChime();
          pushNotification('SILK GRID PAWN', 'Evidence Copies Sold', `Fenced encrypted copies for +₹${payout.toLocaleString('en-IN')}.`, 'emerald');
        } else if (!pawnFenceUsedRef.current) {
          pawnFenceUsedRef.current = true;
          setCash((c) => c + 12000);
          soundEngine.playCashChime();
          pushNotification('SILK GRID PAWN', 'Street Intel Fenced', 'Sold black-market burner IMEIs for +₹12,000.', 'emerald');
        } else {
          showToast('Collect glowing Evidence Chips across RONA streets to fence more encrypted intel here.');
        }
      } else if (hotspotId === 'mayors_office_desk') {
        if (activeMission.id === 'M08' || completedMissions.includes('M07') || completedMissions.includes('M06')) {
          setFlowScreen('FINALE_CHOICE');
        } else if (!mayorDossierUsedRef.current) {
          mayorDossierUsedRef.current = true;
          setCash((c) => c + 8000);
          setRep((r) => r + 15);
          soundEngine.playCashChime();
          pushNotification(
            'CIVIC PLAZA INTEL',
            'Flood Drain Dossier Photographed',
            'Found Mayor Shenoy’s dummy contractor list (+₹8,000 · +15 REP). Complete M07 to trigger Finale.',
            'amber'
          );
        } else {
          showToast('Mayor Shenoy’s Desk: Complete M07 (Rogue Drone Intercept) to execute the final reckoning here.');
        }
      } else if (hotspotId === 'treasury_console') {
        pushNotification(
          'MUNICIPAL TREASURY',
          'Escrow #RONA-904 Locked',
          '₹400 Cr Monsoon Relief Fund held under Mayor Shenoy’s biometric override.',
          'rose'
        );
      } else if (hotspotId === 'police_hq_desk') {
        if (telemetry.heat > 0 && cash >= 5000) {
          setCash((c) => c - 5000);
          worldRef.current?.setHeat(0);
          soundEngine.playCashChime();
          pushNotification('RONA POLICE HQ', 'Wanted Bail Cleared', 'Paid ₹5,000 legal bond. STF pursuit dispatch stood down.', 'cyan');
        } else if (telemetry.heat > 0) {
          showToast('Need ₹5,000 to post bail and clear active STF Wanted level.');
        } else {
          pushNotification('STF DESK', 'Clean Record Active', 'No active STF warrant on your current burner ID. Watch your Trace meter.', 'cyan');
        }
      } else if (hotspotId === 'garage_terminal') {
        setGarageModalTab('garage');
        setGarageModalOpen(true);
      } else if (
        hotspotId === 'bar_counter_copper' ||
        hotspotId === 'bar_counter_cyber' ||
        hotspotId === 'bar_counter_velvet'
      ) {
        soundEngine.playUiClick();
        setBarMenuOpen(true);
      }
    };

    onHustleBeaconInteractRef.current = (hustleId) => {
      const beacon = OPEN_CITY_HUSTLE_BEACONS.find((b) => b.id === hustleId);
      if (!beacon) return;
      if (beacon.requiresFlood && floodStage < 2) {
        showToast('Flood-Relief Supply Hijack activates during Monsoon Floods (Stage 2+). Toggle Flood in HUD!');
        return;
      }
      const job = createHustleJobFromBeacon(beacon);
      setActiveWorldEvent(null);
      setActiveJob({
        job,
        phase: 'deliver',
        timeRemainingSec: job.timeLimitSec,
        startedAtMs: Date.now(),
        vehicleDamageTaken: 0,
      });
      worldRef.current?.setJobMarker({
        x: job.targetX,
        z: job.targetZ,
        label: job.objectivePrompt,
        colorHex: beacon.colorHex,
      });
      soundEngine.playMissionChime();
      pushNotification('STREET HUSTLE', beacon.title, beacon.description, 'amber');
    };

    onJobMarkerInteractRef.current = () => {
      if (activeJob) {
        if (activeJob.phase === 'pickup') {
          setActiveJob({ ...activeJob, phase: 'deliver' });
          worldRef.current?.setJobMarker({
            x: activeJob.job.targetX,
            z: activeJob.job.targetZ,
            label: activeJob.job.objectivePrompt,
            colorHex: 0x34d399,
          });
          showToast(`Cargo secured! Now head to ${activeJob.job.district}.`);
        } else if (activeJob.job.cyberPuzzle) {
          setPendingCyberJob(activeJob.job);
        } else {
          finalizeRepeatableJob(activeJob.job, activeJob.vehicleDamageTaken);
        }
        return;
      }

      if (activeWorldEvent) {
        const evt = activeWorldEvent;
        setActiveWorldEvent(null);
        worldRef.current?.setJobMarker(null);
        soundEngine.playCashChime();
        setCash((c) => c + evt.rewardCash);
        setRep((r) => r + evt.rewardRep);
        setDistrictTrust((t) => Math.min(100, t + 6));
        if (evt.kind === 'power_panel') {
          worldRef.current?.restoreDistrictPower();
        }
        pushNotification(
          'EVENT RESOLVED',
          evt.title,
          `Earned +₹${evt.rewardCash.toLocaleString('en-IN')} · +${evt.rewardRep} REP`,
          'emerald'
        );
        showToast(`${evt.title} resolved! +₹${evt.rewardCash.toLocaleString('en-IN')}`);
      }
    };

    onVehicleDamageRef.current = (amount: number) => {
      setActiveJob((curr) =>
        curr ? { ...curr, vehicleDamageTaken: curr.vehicleDamageTaken + amount } : null
      );
    };
  }, [
    activeJob,
    activeMission,
    activeWorldEvent,
    cash,
    completedMissions,
    completeMission,
    evidenceChips,
    finalizeRepeatableJob,
    handleToggleDayNight,
    mayorCaptured,
    pushNotification,
    showToast,
    startCutscene,
    stfEscapeActive,
    telemetry.heat,
    timeMode,
  ]);

  // Mount Three.js RONA World once
  useEffect(() => {
    const el = canvasMountRef.current;
    if (!el) return;

    const world = new NagaraWorld(el, {
      onTelemetry: (t) => setTelemetry(t),
      onReachBeacon: () => onReachBeaconRef.current(),
      onInteractHotspot: (id) => onInteractHotspotRef.current(id),
      onInteriorChange: (id: InteriorId) => {
        const names: Record<InteriorId, string> = {
          EXTERIOR: 'Stepped outside into infinite RONA.',
          SAFEHOUSE: 'Entered Raka’s Safehouse Apartment (Silk Grid).',
          MOTHERS_HOUSE: 'Entered Mother’s House (Old Rona).',
          PUMP_HOUSE: 'Entered Rona Municipal Pump House (Dockside).',
          APEX_FLOOR14: 'Entered Apex Tower — Floor 14 Executive Suite.',
          CYBER_CAFE: 'Entered Silk Grid Cyber Cafe.',
          CHAI_TAPRI: 'Entered Sharma Chai Tapri (Heal & Intel).',
          PAWN_SHOP: 'Entered Old Silk Pawn & Fence.',
          MAYORS_OFFICE: 'Entered Mayor Shenoy’s Civic Office.',
          TREASURY: 'Entered Rona Municipal Treasury.',
          POLICE_HQ: 'Entered Rona Police & Cyber STF HQ.',
          GARAGE: 'Entered Underground Mod Garage.',
          BAR_COPPER_STILL: 'Entered The Copper Still Speakeasy (Koramangala-9).',
          BAR_CYBER_TODDY: 'Entered Cyber-Toddy Lounge (Silk Grid South).',
          BAR_VELVET_VAULT: 'Entered Velvet Vault Speakeasy (Old Rona).',
        };
        showToast(names[id]);
      },
      onBusted: () => {
        setCash((c) => Math.round(c * 0.85));
        showToast('STF DETAINED YOU! 15% credits seized. Returned to Silk Grid Safehouse.');
      },
      onArrested: (fine, charges) => {
        setCash((c) => Math.max(0, c - fine));
        logTelemetry({ event: 'PLAYER_ARRESTED', detail: `${charges} (-₹${fine})` });
      },
      onCashDelta: (delta, reason) => {
        setCash((c) => Math.max(0, c + delta));
        if (delta > 0) {
          showToast(`${reason} (+₹${delta.toLocaleString('en-IN')})`);
        }
      },
      onHeatChange: (h) => {
        if (h >= 5) {
          showToast('5-STAR STF LOCKDOWN — ACP Raghav units closing in!');
          pushNotification('STF ALERT', '5-Star City Lockdown', 'All Cyber Task Force units converging on your GPS sector!', 'rose');
        } else if (h > 0) {
          showToast(`Wanted Level ${h} — STF interceptors dispatched!`);
        }
      },
      onToast: (msg) => showToast(msg),
      onCollectEvidence: (count) => onCollectEvidenceRef.current(count),
      onInterceptDrone: () => onInterceptDroneRef.current(),
      onJobMarkerInteract: () => onJobMarkerInteractRef.current(),
      onHustleBeaconInteract: (id) => onHustleBeaconInteractRef.current(id),
      onVehicleDamage: (amt) => onVehicleDamageRef.current(amt),
    });

    worldRef.current = world;
    world.updateBlueprintBoard(fundedPlanNodes);
    world.applyWardrobe(wardrobe);
    world.setTimeMode(timeMode);
    world.setFloodStage(floodStage);
    world.setJumpKey(hudSettings.jumpKey);
    world.applyVehicleMods(vehicleMods);
    world.setMouseSensitivity(settings.mouseSensitivity);
    world.setGraphicsQuality(settings.graphicsQuality);
    if (fundedPlanNodes.includes('rig')) {
      world.unlockFloodRig();
    }
    return () => {
      world.dispose();
      worldRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showToast]);

  // Sync active drink buff expiration & unlock Stun Pistol in M02+
  useEffect(() => {
    if (completedMissions.includes('M01') && !unlockedWeapons.includes('stun_pistol')) {
      setUnlockedWeapons((prev) => (prev.includes('stun_pistol') ? prev : [...prev, 'stun_pistol']));
      worldRef.current?.unlockWeapon('stun_pistol');
    }
  }, [completedMissions, unlockedWeapons]);

  useEffect(() => {
    if (!activeDrinkBuff) {
      worldRef.current?.setDrinkBuff(0, 0);
      return;
    }
    worldRef.current?.setDrinkBuff(activeDrinkBuff.meleeBoostPct, activeDrinkBuff.intoxicationLevel);
    const remaining = Math.max(250, activeDrinkBuff.expiresAtMs - Date.now());
    const t = window.setTimeout(() => {
      setActiveDrinkBuff(null);
      worldRef.current?.setDrinkBuff(0, 0);
    }, remaining);
    return () => window.clearTimeout(t);
  }, [activeDrinkBuff]);

  const handleOrderBarDrink = (drink: BarDrinkDef) => {
    if (cash < drink.cost) {
      showToast(`Need ₹${drink.cost.toLocaleString('en-IN')} for ${drink.name}.`);
      return;
    }
    setCash((c) => c - drink.cost);
    soundEngine.playCashChime();
    setActiveDrinkBuff({
      name: drink.name,
      composureBoost: drink.composureBoost,
      meleeBoostPct: drink.meleeBoostPct,
      intoxicationLevel: drink.intoxicationLevel,
      expiresAtMs: Date.now() + drink.durationSec * 1000,
    });
    setBarMenuOpen(false);
    showToast(`${drink.name} served! ${drink.effectSummary}`);
  };

  const handleSelectOrBuyWeapon = (wId: WeaponId) => {
    const def = WEAPON_ARSENAL.find((w) => w.id === wId);
    if (!def) return;
    if (unlockedWeapons.includes(wId)) {
      worldRef.current?.setEquippedWeapon(wId);
      setWeaponWheelOpen(false);
      return;
    }
    if (cash < def.cost) {
      showToast(`Need ₹${def.cost.toLocaleString('en-IN')} to unlock ${def.name}.`);
      return;
    }
    setCash((c) => c - def.cost);
    setUnlockedWeapons((prev) => [...prev, wId]);
    worldRef.current?.unlockWeapon(wId);
    worldRef.current?.setEquippedWeapon(wId);
    soundEngine.playCashChime();
    setWeaponWheelOpen(false);
  };

  // Sync mission beacon, drone mission, and dynamic flood state
  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;

    world.setDroneMissionActive(activeMission.id === 'M07' && !completedMissions.includes('M07'));

    if (activeMission.flooded && !floodOn) {
      setFloodOn(true);
      setRainOn(true);
      world.setFlood(true);
      world.setRain(true);
    }

    if (activeMission.type === 'SNATCH_MAYOR') {
      if (mayorCaptured) {
        world.setMissionBeacon({ x: 145, z: -133 }, 'Deliver Mayor Shenoy to Apex Tower Floor 14', false);
      } else {
        world.setMissionBeacon({ x: 148, z: 134 }, 'Enter Rona Pump House & Snatch Mayor Shenoy', false);
      }
    } else if (activeMission.type === 'RANSOM_BACKSNATCH') {
      if (stfEscapeActive) {
        world.setMissionBeacon({ x: -18, z: -18 }, 'Escape STF to Silk Grid Safehouse!', false);
      } else {
        world.setMissionBeacon({ x: 145, z: -133 }, 'Enter Apex Tower Floor 14', false);
      }
    } else if (activeMission.type === 'MIRROR_MISSION') {
      world.setMissionBeacon({ x: -145, z: 138 }, 'Enter Mother’s House in Old Rona', false);
    } else if (activeMission.type === 'DRONE_INTERCEPT') {
      world.setMissionBeacon({ x: 120, z: -120 }, 'Intercept Hovering Rogue Courier Drone [E]', false);
    } else if (activeMission.type === 'FINALE_CHOICE') {
      world.setMissionBeacon({ x: -145, z: -133 }, 'Enter Mayor Shenoy’s Civic Office (Finale)', false);
    } else {
      world.setMissionBeacon(activeMission.targetPos, activeMission.title, false);
    }
  }, [activeMission, completedMissions, mayorCaptured, stfEscapeActive, floodOn]);

  const anyModalOpen =
    flowScreen !== 'GAME' ||
    Boolean(activeCutscene) ||
    phoneOpen ||
    burnerOpen ||
    fullMapOpen ||
    wardrobeOpen ||
    settingsOpen ||
    ledgerOpen ||
    mirrorOpen ||
    freezeOpen ||
    missionsDrawerOpen ||
    garageModalOpen ||
    Boolean(pendingCyberJob);

  useEffect(() => {
    worldRef.current?.setPaused(anyModalOpen);
  }, [anyModalOpen]);

  useEffect(() => {
    setRadioState(soundEngine.getRadioState());
  }, [telemetry.inVehicle]);

  const closeAllNonBlockingModals = useCallback(() => {
    setPhoneOpen(false);
    setBurnerOpen(false);
    setFullMapOpen(false);
    setWardrobeOpen(false);
    setSettingsOpen(false);
    setLedgerOpen(false);
    setMissionsDrawerOpen(false);
    setGarageModalOpen(false);
    setHudControlOpen(false);
    setPendingCyberJob(null);
  }, []);

  // Global Keyboard Shortcuts (Zero Conflicts):
  // F9 (configurable) = Live HUD Control Center (non-pausing), Tab/P = Burner Smartphone, M = City Map, J/N = Jobs & Story, H = Hide HUD, L = Ledger, Z = Radar Zoom, R = Radio
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (activeCutscene) {
        if (e.code === 'Space') {
          e.preventDefault();
          finishCutscene(activeCutscene.id);
        } else if (e.code === 'Enter' || e.code === 'ArrowRight') {
          e.preventDefault();
          advanceCutscene();
        }
        return;
      }

      if (e.code === hudSettings.controlCenterKey) {
        e.preventDefault();
        soundEngine.playUiClick();
        setHudControlOpen((v) => !v);
      } else if (e.code === 'Escape') {
        closeAllNonBlockingModals();
      } else if (flowScreen === 'GAME' && !mirrorOpen && !freezeOpen) {
        if (e.code === 'Tab' || e.code === 'KeyP') {
          e.preventDefault();
          soundEngine.init();
          soundEngine.playUiClick();
          const next = !burnerOpen;
          closeAllNonBlockingModals();
          setBurnerOpen(next);
          if (next) {
            setMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
          }
        } else if (e.code === 'KeyM') {
          e.preventDefault();
          soundEngine.playUiClick();
          const next = !fullMapOpen;
          closeAllNonBlockingModals();
          setFullMapOpen(next);
        } else if (e.code === 'KeyJ' || e.code === 'KeyN') {
          e.preventDefault();
          soundEngine.playUiClick();
          const next = !missionsDrawerOpen;
          closeAllNonBlockingModals();
          setMissionsDrawerOpen(next);
        } else if (e.code === 'KeyH') {
          e.preventDefault();
          setHudHidden((v) => !v);
        } else if (e.code === 'KeyQ' && e.repeat) {
          e.preventDefault();
          setWeaponWheelOpen(true);
        } else if (e.code === 'KeyL') {
          soundEngine.playUiClick();
          const next = !ledgerOpen;
          closeAllNonBlockingModals();
          setLedgerOpen(next);
        } else if (e.code === 'KeyZ') {
          setMapZoom((z) => (z + 1) % 3);
        } else if (e.code === 'KeyR' && telemetry.inVehicle) {
          soundEngine.init();
          setRadioState(soundEngine.nextRadioStation());
        }
      }
    };
    window.addEventListener('keydown', onKey);
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyQ') setWeaponWheelOpen(false);
    };
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    flowScreen,
    activeCutscene,
    mirrorOpen,
    freezeOpen,
    burnerOpen,
    fullMapOpen,
    ledgerOpen,
    missionsDrawerOpen,
    hudSettings.controlCenterKey,
    telemetry.inVehicle,
    finishCutscene,
    advanceCutscene,
    closeAllNonBlockingModals,
  ]);

  const handleFundPlanNode = (node: RansomPlanNode) => {
    if (fundedPlanNodes.includes(node.id) || cash < node.cost) return;
    setCash((c) => c - node.cost);
    const nextNodes = [...fundedPlanNodes, node.id];
    setFundedPlanNodes(nextNodes);
    logTelemetry({ event: 'PLAN_NODE_FUNDED', detail: node.id });

    if (node.id === 'rig') {
      worldRef.current?.unlockFloodRig();
      showToast('Flood-Spec Heavy SUV/Rig delivered outside Safehouse! Immune to 1.2m floodwater drag.');
      pushNotification('MOD GARAGE', 'Flood-Spec Heavy Rig Delivered', 'Available curbside and in your Smartphone Garage tab.', 'cyan');
    } else {
      showToast(`Funded: ${node.title} — Safehouse Blueprint Wallboard updated!`);
    }

    if (RANSOM_PLAN_NODES.every((n) => nextNodes.includes(n.id))) {
      setFloodOn(true);
      setRainOn(true);
      worldRef.current?.setFlood(true);
      worldRef.current?.setRain(true);
      if (activeMission.id === 'M02' || activeMission.id === 'M01') {
        setCompletedMissions((prev) => Array.from(new Set([...prev, 'M01', 'M02'])));
        setActiveMissionIdx(2);
        showToast('MONSOON CLOUDBURST HIT RONA! All 4 assets funded — M03: Cloudburst & Snatch unlocked!');
        pushNotification('MONSOON ALERT', 'M03: Cloudburst & Snatch', 'Take the Flood-Rig to Dockside Pump House to intercept Mayor Shenoy.', 'amber');
      }
    }
  };

  const handleCallComplete = (res: {
    entry: LedgerEntry;
    traceDelta: number;
    cashDelta: number;
    repDelta: number;
    heatDelta: number;
    markId: string;
  }) => {
    setLedger((prev) => [res.entry, ...prev]);
    setCash((c) => c + res.cashDelta);
    setRep((r) => r + res.repDelta);
    if (res.heatDelta > 0) {
      worldRef.current?.setHeat(telemetry.heat + res.heatDelta);
    }

    const nextTrace = Math.min(100, trace + res.traceDelta);
    setTrace(nextTrace);

    if (activeMission.id === 'M01') {
      completeMission(activeMission);
    } else if (nextTrace >= 100) {
      setPhoneOpen(false);
      setFreezeOpen(true);
    }
  };

  const handleCallContact = useCallback(
    (contactId: string) => {
      const contact = SMARTPHONE_CONTACTS.find((c) => c.id === contactId);
      if (!contact) return;
      soundEngine.init();
      soundEngine.speak(contact.quickReply, 1.0, 1.04);
      pushSmartphoneMessage(contact.id, contact.name, contact.quickReply, false);
      pushNotification(contact.name.toUpperCase(), 'Voice Call Connected', contact.quickReply, 'cyan');
    },
    [pushNotification, pushSmartphoneMessage]
  );

  const handleSendQuickReply = useCallback(
    (contactId: string, text: string) => {
      const contact = SMARTPHONE_CONTACTS.find((c) => c.id === contactId);
      pushSmartphoneMessage(contactId, 'Raka (You)', text, false);
      if (contact) {
        window.setTimeout(() => {
          pushSmartphoneMessage(contactId, contact.name, contact.quickReply, false);
        }, 700);
      }
    },
    [pushSmartphoneMessage]
  );

  const handleSummonVehicle = useCallback(
    (kind: 'sport' | 'bike' | 'taxi' | 'suv' | 'flood_rig') => {
      const ok = worldRef.current?.spawnRequestedVehicle(kind);
      if (ok) {
        setBurnerOpen(false);
        pushNotification('Kiran · Mod Garage', 'Vehicle Delivered Curbside', 'Step outside and press F to drive your summoned ride.', 'violet');
      } else {
        showToast('Step outside into Rona streets to summon a vehicle curbside.');
      }
    },
    [pushNotification, showToast]
  );

  const handleResetCampaign = useCallback(() => {
    clearSavedGame();
    setCash(45000);
    setRep(10);
    setTrace(10);
    setUnlockedMarkIds([]);
    setFundedPlanNodes([]);
    setLedger([]);
    setCompletedMissions([]);
    setActiveMissionIdx(0);
    setMayorCaptured(false);
    setStfEscapeActive(false);
    setEvidenceChips(0);
    setEndingChoice(null);
    setWardrobe(DEFAULT_WARDROBE);
    setMessages(STARTER_MESSAGES);
    setCompletedJobsCount(0);
    setDistrictTrust(28);
    setSafehouseUpgrades([]);
    setVehicleMods(DEFAULT_VEHICLE_MODS);
    setUnlockedEvidenceIds(['ev_ledger_hash']);
    setFloodStage(0);
    setFloodOn(false);
    setActiveJob(null);
    setActiveWorldEvent(null);
    setIncomingCall(null);
    setPendingCyberJob(null);
    setLastSavedAt(null);
    setSettingsOpen(false);
    worldRef.current?.setHeat(0);
    worldRef.current?.setCustomWaypoint(null);
    worldRef.current?.setJobMarker(null);
    worldRef.current?.setFloodStage(0);
    worldRef.current?.applyVehicleMods(DEFAULT_VEHICLE_MODS);
    worldRef.current?.enterInterior('SAFEHOUSE');
    showToast('Campaign reset to Day 1 in Silk Grid Safehouse.');
  }, [showToast]);

  const topTactics = (() => {
    const counts: Record<string, number> = {};
    ledger.forEach((e) => e.tacticsUsed.forEach((t) => (counts[t] = (counts[t] || 0) + 1)));
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([k]) => k);
  })();

  const exportResearchJson = () => {
    const payload = {
      participantId,
      city: 'RONA',
      exportedAt: new Date().toISOString(),
      endingChoice,
      preTest: preResult,
      postTest: postResult,
      recognitionGainPct: preResult && postResult ? postResult.accuracyPct - preResult.accuracyPct : null,
      mirrorMission: mirrorStats,
      ledgerCount: ledger.length,
      fundedPlanNodes,
      tacticsFrequency: topTactics,
      telemetryRows: logs.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `signal_zero_rona_research_${participantId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectMissionAndJump = (idx: number) => {
    const m = MISSIONS[idx];
    setActiveMissionIdx(idx);
    setMissionsDrawerOpen(false);
    worldRef.current?.setCustomWaypoint(null);

    if (m.flooded) {
      setFloodOn(true);
      setRainOn(true);
      worldRef.current?.setFlood(true);
      worldRef.current?.setRain(true);
    }

    if (m.id === 'M01') {
      worldRef.current?.enterInterior('SAFEHOUSE');
      setPhoneInitialTab('breach');
      setPhoneOpen(true);
    } else if (m.id === 'M02') {
      worldRef.current?.enterInterior('SAFEHOUSE');
      setPhoneInitialTab('plan');
      setPhoneOpen(true);
    } else if (m.id === 'M03') {
      worldRef.current?.unlockFloodRig();
      setFundedPlanNodes(RANSOM_PLAN_NODES.map((n) => n.id));
      worldRef.current?.teleportNear(-12, -8);
      showToast('Flood-Spec Heavy SUV/Rig parked beside you [F]! Drive to Rona Pump House in Dockside.');
    } else if (m.id === 'M04') {
      setFundedPlanNodes(RANSOM_PLAN_NODES.map((n) => n.id));
      worldRef.current?.enterInterior('APEX_FLOOR14');
      startCutscene('B');
    } else if (m.id === 'M05') {
      setTrace(100);
      setFreezeOpen(true);
    } else if (m.id === 'M06') {
      worldRef.current?.enterInterior('MOTHERS_HOUSE');
      showToast('Inside Mother’s House in Old Rona — step beside Amma [E] to start The Mirror!');
    } else if (m.id === 'M07') {
      worldRef.current?.setDroneMissionActive(true);
      worldRef.current?.teleportNear(105, -105);
      showToast('M07 Active: Rogue Courier Drone spotted above Koramangala-9 — get beneath it and press [E]!');
    } else if (m.id === 'M08') {
      worldRef.current?.enterInterior('MAYORS_OFFICE');
      showToast('M08 Finale: Step to Mayor Shenoy’s Executive Desk [E] to decide RONA’s fate!');
    }
  };

  const enterGameFromSplash = () => {
    setFlowScreen('GAME');
    if (!introPlayed) {
      startCutscene('INTRO');
    }
  };

  // Concise natural-language objective sentence for the floating Liquid Glass objective strip
  const floatingObjective = useMemo(() => {
    const dist = activeJob ? telemetry.distanceToJob : telemetry.distanceToBeacon;
    const distLabel =
      dist === null
        ? telemetry.interiorId !== 'EXTERIOR'
          ? 'Inside'
          : ''
        : dist >= 1000
          ? `${(dist / 1000).toFixed(1)} km`
          : `${Math.round(dist)} m`;

    if (activeJob) {
      return {
        eyebrow: `${activeJob.job.district} · Active Contract`,
        sentence:
          activeJob.phase === 'pickup'
            ? `Pick up cargo for ${activeJob.job.title}`
            : activeJob.job.objectivePrompt,
        distance: distLabel,
        timerSec: Math.ceil(activeJob.timeRemainingSec),
        rewardCash: activeJob.job.rewardCash,
      };
    }

    if (telemetry.customWaypoint) {
      return {
        eyebrow: 'Pinned Route',
        sentence: `Head to ${telemetry.customWaypoint.label}`,
        distance: distLabel,
        timerSec: null as number | null,
        rewardCash: null as number | null,
      };
    }

    if (activeMission.id === 'M01') {
      return {
        eyebrow: 'Silk Grid',
        sentence:
          unlockedMarkIds.length === 0
            ? 'Decrypt a civilian leak dossier on your Burner'
            : 'Dial a mark on The Line to fund your operation',
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M02') {
      return {
        eyebrow: 'Silk Grid · Safehouse',
        sentence: `Fund Monsoon Ransom assets (${fundedPlanNodes.length}/4 ready)`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M03') {
      return {
        eyebrow: mayorCaptured ? 'Koramangala-9' : 'Dockside',
        sentence: mayorCaptured
          ? 'Deliver Mayor Shenoy to Apex Tower Floor 14'
          : 'Intercept Mayor Shenoy at the Dockside Pump House',
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M04') {
      return {
        eyebrow: stfEscapeActive ? 'Citywide Pursuit' : 'Koramangala-9',
        sentence: stfEscapeActive
          ? 'Evade STF interceptors and reach Silk Grid Safehouse'
          : 'Confront the Municipal Treasury from Apex Tower Floor 14',
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M05') {
      return {
        eyebrow: 'Cyber Cell Trace',
        sentence: 'Scramble your burner IMEI to clear the freeze',
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M06') {
      return {
        eyebrow: 'Old Rona',
        sentence: 'Reach Mother’s House and expose the forged warrant',
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M07') {
      return {
        eyebrow: 'Koramangala-9',
        sentence: 'Track and hijack the hovering courier drone',
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    return {
      eyebrow: activeMission.zone,
      sentence: 'Enter Mayor Shenoy’s Civic Office to decide Rona’s fate',
      distance: distLabel,
      timerSec: null,
      rewardCash: activeMission.rewardCash,
    };
  }, [
    activeJob,
    activeMission,
    fundedPlanNodes.length,
    mayorCaptured,
    stfEscapeActive,
    telemetry.customWaypoint,
    telemetry.distanceToBeacon,
    telemetry.distanceToJob,
    telemetry.interiorId,
    unlockedMarkIds.length,
  ]);

  const shortDistrict = useMemo(() => {
    const parts = telemetry.zone.split('·');
    return (parts[parts.length - 1] || telemetry.zone).trim();
  }, [telemetry.zone]);

  const unreadMsgCount = useMemo(() => messages.filter((m) => m.unread).length, [messages]);
  const civilianMarksCount = useMemo(
    () => MARK_PROFILES.filter((m) => m.id !== 'treasury_chief').length,
    []
  );

  const currentBeat = activeCutscene ? activeCutscene.beats[activeCutscene.idx] : null;
  const treasuryUnlocked =
    activeMission.id === 'M04' || fundedPlanNodes.includes('keys') || completedMissions.includes('M03');

  const isArrested = Boolean(telemetry.arrestState?.active);
  const chaseDangerOpacity =
    flowScreen === 'GAME' &&
    !activeCutscene &&
    !isArrested &&
    telemetry.heat > 0 &&
    telemetry.interiorId === 'EXTERIOR'
      ? Math.max(
          0.14,
          Math.min(0.54, (1 - Math.min(telemetry.closestPoliceDist, 95) / 95) * 0.45 + telemetry.heat * 0.04)
        )
      : 0;

  const showNormalHud = flowScreen === 'GAME' && !activeCutscene && !isArrested && !hudHidden;
  const anyPlayerChip =
    hudSettings.playerInfo.district ||
    hudSettings.playerInfo.cash ||
    hudSettings.playerInfo.wanted ||
    hudSettings.playerInfo.trace ||
    hudSettings.playerInfo.reputation;

  const rootGlassStyle = useMemo(
    () =>
      ({
        '--lg-scale': String(hudSettings.scale),
        '--lg-opacity': String(hudSettings.opacity),
        '--lg-text-scale': String(hudSettings.textSize),
        '--lg-glass-intensity': String(hudSettings.glassIntensity),
        '--lg-magnify': String(hudSettings.magnificationIntensity),
      }) as React.CSSProperties,
    [hudSettings]
  );

  return (
    <div
      style={rootGlassStyle}
      className={`relative w-screen h-screen overflow-hidden bg-[#080c16] text-white ${
        timeMode === 'day' ? 'hud-day-mode' : ''
      } ${hudSettings.magnificationIntensity <= 0.05 ? 'hud-no-refract' : ''}`}
    >
      {/* True Optical Liquid Glass SVG Lens Refraction Filter (backdrop-only, crisp text!) */}
      <LiquidGlassFilter magnificationIntensity={hudSettings.magnificationIntensity} />

      {/* Isolated Three.js RONA WebGL Mount */}
      <div
        ref={canvasMountRef}
        className={`absolute inset-0 w-full h-full transition-[filter] duration-1000 ease-out ${
          isArrested ? 'grayscale contrast-115 brightness-90' : ''
        }`}
      />

      {/* Subtle Red Chase Danger Vignette */}
      {chaseDangerOpacity > 0 && (
        <div
          className="fixed inset-0 z-10 pointer-events-none transition-opacity duration-300"
          style={{
            opacity: chaseDangerOpacity,
            boxShadow: 'inset 0 0 95px 18px rgba(220, 38, 38, 0.65)',
          }}
        />
      )}

      {/* ===================================================================== */}
      {/* ADAPTIVE TRANSLUCENT LIQUID MAGNIFICATION GLASS HUD                   */}
      {/* ===================================================================== */}

      {/* 1. TOP-LEFT — Floating Status Strip + Optional Expanded Vitals */}
      {showNormalHud && anyPlayerChip && (
        <div
          className="fixed top-5 left-5 z-20 pointer-events-none max-w-[calc(100vw-240px)] space-y-2 hud-adaptive-layer origin-top-left"
          style={{ transform: `scale(${hudSettings.scale})` }}
          aria-label="Player status"
        >
          <div className="liquid-glass rounded-full px-4 py-2.5 flex items-center gap-3 text-[13px] text-white whitespace-nowrap">
            {hudSettings.playerInfo.district && (
              <span className="font-medium tracking-tight truncate max-w-[190px]">
                Rona <span className="text-white/45 mx-0.5">·</span>{' '}
                <span className="text-white/85 font-normal">{shortDistrict}</span>
              </span>
            )}

            {hudSettings.playerInfo.cash && (
              <>
                {hudSettings.playerInfo.district && <span className="w-px h-3.5 bg-white/20 shrink-0" />}
                <span className="font-semibold tabular-nums">
                  ₹{cash.toLocaleString('en-IN')}
                </span>
              </>
            )}

            {hudSettings.playerInfo.reputation && (
              <>
                <span className="w-px h-3.5 bg-white/20 shrink-0" />
                <span className="text-white/85 text-[12px] tabular-nums">{rep} Rep</span>
              </>
            )}

            {hudSettings.playerInfo.wanted && (
              <>
                <span className="w-px h-3.5 bg-white/20 shrink-0" />
                <div className="flex items-center gap-0.5 shrink-0" title={`Wanted level ${telemetry.heat}/5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-3.5 h-3.5 transition-all ${
                        n <= telemetry.heat
                          ? 'fill-white text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.65)]'
                          : 'text-white/28'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            {hudSettings.playerInfo.trace && (
              <>
                <span className="w-px h-3.5 bg-white/20 shrink-0 hidden sm:block" />
                <div className="hidden sm:flex flex-col justify-center min-w-[74px]">
                  <div className="flex items-center justify-between gap-2 text-[12px] leading-none">
                    <span className="text-white/70">Trace</span>
                    <span className="font-semibold tabular-nums">{trace}%</span>
                  </div>
                  <div className="h-[2px] w-full rounded-full bg-white/18 mt-1 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white/90 transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(0, trace))}%` }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Optional Expanded Health / Stamina / Flood / Police Scanner Strip */}
          {(hudSettings.playerInfo.health ||
            hudSettings.playerInfo.stamina ||
            (hudSettings.notifications.emergencyWarnings && telemetry.floodStage >= 2)) && (
            <div className="flex flex-wrap items-center gap-2">
              {(hudSettings.playerInfo.health || hudSettings.playerInfo.stamina) && (
                <div className="liquid-glass rounded-full px-3.5 py-1.5 flex items-center gap-3 text-[11px]">
                  {hudSettings.playerInfo.health && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-white/65">HP</span>
                      <div className="w-16 h-1.5 rounded-full bg-white/18 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-white transition-all"
                          style={{ width: `${Math.max(0, Math.min(100, telemetry.playerHealth))}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {hudSettings.playerInfo.stamina && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-white/65">ST</span>
                      <div className="w-14 h-1.5 rounded-full bg-white/18 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-white/75 transition-all"
                          style={{ width: `${Math.max(0, Math.min(100, telemetry.playerStamina))}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {hudSettings.notifications.emergencyWarnings && telemetry.floodStage >= 2 && (
                <div className="liquid-glass rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11.5px] text-white">
                  <Waves className="w-3.5 h-3.5 text-sky-200" />
                  <span className="font-medium">
                    Stage {telemetry.floodStage}: {telemetry.floodStageLabel}
                  </span>
                  {telemetry.floodDepthM > 0.1 && (
                    <span className="text-white/70 tabular-nums">({telemetry.floodDepthM.toFixed(1)}m)</span>
                  )}
                  {telemetry.powerOutageActive && (
                    <span className="text-amber-200 font-medium">· Grid Flicker</span>
                  )}
                </div>
              )}
            </div>
          )}

          {hudSettings.notifications.policeScanner && telemetry.heat > 0 && (
            <div className="liquid-glass rounded-full px-3.5 py-1.5 inline-flex items-center gap-2 text-[11.5px] text-white/90">
              <Shield className="w-3.5 h-3.5 text-rose-300" />
              <span>
                STF Scanner: {telemetry.policeEvading ? `Evading (${telemetry.evadeTimerSec}s)` : `Nearest unit ${Math.round(telemetry.closestPoliceDist)}m`}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 2. TOP-CENTER — Day / Night Atmosphere Toggle + Sleek HUD Control Center Button */}
      {showNormalHud && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          <div
            className="liquid-glass rounded-full p-1 relative grid grid-cols-2 w-[172px]"
            role="group"
            aria-label="Atmosphere lighting mode"
          >
            {/* Sliding Liquid Glass Thumb */}
            <div
              className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full transition-transform duration-300 ease-out pointer-events-none"
              style={{
                background: 'var(--glass-thumb)',
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 2px 10px rgba(0, 0, 0, 0.18)',
                transform: timeMode === 'day' ? 'translateX(0%)' : 'translateX(100%)',
              }}
            />
            <button
              onClick={() => handleToggleDayNight('day')}
              className={`relative z-10 py-1.5 rounded-full text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                timeMode === 'day' ? 'text-white' : 'text-white/65 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Day
            </button>
            <button
              onClick={() => handleToggleDayNight('night')}
              className={`relative z-10 py-1.5 rounded-full text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
                timeMode !== 'day' ? 'text-white' : 'text-white/65 hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Night
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setHudControlOpen((v) => !v);
            }}
            className={`liquid-glass rounded-full h-[38px] px-3 flex items-center gap-1.5 text-[12px] font-medium transition-all ${
              hudControlOpen ? 'bg-white/24 border-white/45' : 'text-white/85 hover:text-white'
            }`}
            title={`HUD Control Center (${hudSettings.controlCenterKey})`}
            aria-label="Open HUD Control Center"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="hidden md:inline">HUD</span>
          </button>
        </div>
      )}

      {/* 3. TOP-RIGHT — Contextual Vehicle-Only Speed & Telemetry Pill (Completely Hidden on Foot) */}
      {showNormalHud && hudSettings.vehicleHud.speed && (
        <div
          className={`fixed top-5 right-5 z-20 pointer-events-none transition-all duration-300 hud-adaptive-layer origin-top-right ${
            telemetry.inVehicle
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 -translate-y-1.5'
          }`}
          style={{ transform: `scale(${hudSettings.scale})` }}
          aria-hidden={!telemetry.inVehicle}
        >
          {telemetry.inVehicle && (
            <div className="liquid-glass rounded-full px-4 py-2 flex items-center gap-2.5 text-[13px] text-white whitespace-nowrap">
              <span className="font-semibold text-[15px] tabular-nums tracking-tight">
                {telemetry.speedKmh} <span className="text-[12px] font-normal text-white/70">km/h</span>
              </span>
              {hudSettings.vehicleHud.gear && (
                <>
                  <span className="w-px h-3.5 bg-white/20" />
                  <span className="text-[12px] font-semibold tabular-nums text-white/90">
                    G{telemetry.currentGear}
                  </span>
                </>
              )}
              {hudSettings.vehicleHud.vehicleName && (
                <>
                  <span className="w-px h-3.5 bg-white/20" />
                  <span className="text-white/85 font-normal">{telemetry.vehicleLabel}</span>
                </>
              )}
              {hudSettings.vehicleHud.damage && (
                <>
                  <span className="w-px h-3.5 bg-white/20" />
                  <span className="text-[11.5px] tabular-nums text-white/80">
                    {telemetry.vehicleHealth}%
                  </span>
                </>
              )}
              {hudSettings.vehicleHud.handbrake && telemetry.handbrakeActive && (
                <span className="text-[11px] font-medium bg-white/20 px-2 py-0.5 rounded-full">
                  HB
                </span>
              )}
              {telemetry.drifting && (
                <span className="text-[11px] font-medium text-white/95 bg-white/18 px-2 py-0.5 rounded-full">
                  Drift
                </span>
              )}
              {telemetry.engineStalled && (
                <span className="text-[11px] font-semibold text-amber-200 bg-amber-500/25 border border-amber-300/35 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Stalled
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Critical STF Arrest / Busted Warning (Stays visible even when HUD is hidden) */}
      {flowScreen === 'GAME' && !activeCutscene && !isArrested && telemetry.bustedProgress > 0 && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
          <div className="liquid-glass rounded-full px-5 py-2.5 flex items-center gap-3 text-xs text-white">
            <span className="font-semibold">STF closing in — move now</span>
            <div className="w-28 h-1.5 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-rose-400 transition-all"
                style={{ width: `${telemetry.bustedProgress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Sleek Translucent Liquid Glass Incoming Call Overlay */}
      {flowScreen === 'GAME' && !activeCutscene && !isArrested && incomingCall && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 w-[340px] max-w-[92vw] liquid-glass-sheet rounded-[24px] p-4 animate-glass-enter">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/16 border border-white/30 flex items-center justify-center animate-glass-ring shrink-0">
              <PhoneIncoming className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-semibold text-white truncate">
                {incomingCall.caller}
              </div>
              <div className="text-[11px] text-white/65 truncate">{incomingCall.role}</div>
            </div>
          </div>
          <p className="text-[12px] text-white/85 mt-2.5 leading-relaxed">
            {incomingCall.message}
          </p>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                if (incomingCall.jobOffer) {
                  handleAcceptJob(incomingCall.jobOffer);
                }
                setIncomingCall(null);
              }}
              className="py-2 rounded-full bg-white/24 hover:bg-white/34 border border-white/38 text-[12px] font-semibold flex items-center justify-center gap-1.5"
            >
              <PhoneCall className="w-3.5 h-3.5" /> Accept
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                setIncomingCall(null);
              }}
              className="py-2 rounded-full bg-white/10 hover:bg-white/18 border border-white/18 text-[12px] font-medium flex items-center justify-center gap-1.5 text-white/80"
            >
              <PhoneOff className="w-3.5 h-3.5" /> Decline
            </button>
          </div>
        </div>
      )}

      {/* Subtle Contextual Event Notifications */}
      {showNormalHud && (hudSettings.notifications.messages || hudSettings.notifications.bankAlerts) && (
        <NotificationBanner
          notifications={notifications}
          offsetForSpeedPill={telemetry.inVehicle}
          onDismiss={(id) => setNotifications((prev) => prev.filter((n) => n.id !== id))}
          onOpenPhone={() => setBurnerOpen(true)}
        />
      )}

      {/* 4. LEFT SIDE (above radar) — Floating Liquid Glass Mission / Contract Objective */}
      {showNormalHud && hudSettings.missionInfo.objective && (
        <div
          className="fixed bottom-[216px] left-5 z-20 w-[274px] max-w-[calc(100vw-2.5rem)] pointer-events-none hud-adaptive-layer origin-bottom-left"
          style={{ transform: `scale(${hudSettings.scale})` }}
          aria-label="Current objective"
        >
          <div className="liquid-glass-objective px-3.5 py-2.5 space-y-0.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-white/62">
              <span className="truncate">{floatingObjective.eyebrow}</span>
              {hudSettings.missionInfo.timer && floatingObjective.timerSec !== null && (
                <span className="tabular-nums text-white/90 font-semibold shrink-0">
                  {floatingObjective.timerSec}s
                </span>
              )}
            </div>
            <p className="text-[13.5px] font-medium text-white leading-snug">
              {floatingObjective.sentence}
            </p>
            <div className="flex items-center justify-between gap-2 pt-0.5 text-[12px] text-white/70 tabular-nums">
              <span>{hudSettings.missionInfo.distance ? floatingObjective.distance : ''}</span>
              {hudSettings.missionInfo.rewards && floatingObjective.rewardCash ? (
                <span className="text-white/85 font-medium">
                  ₹{floatingObjective.rewardCash.toLocaleString('en-IN')}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* 5. BOTTOM-LEFT — Circular Glass Radar (or Expanded Minimap) + Turn-by-Turn */}
      {showNormalHud && (hudSettings.navigation.circularRadar || hudSettings.navigation.expandedMinimap) && (
        <div
          className="fixed bottom-5 left-5 z-20 hidden sm:block hud-adaptive-layer origin-bottom-left"
          style={{
            transform: `scale(${
              hudSettings.scale * (hudSettings.navigation.expandedMinimap ? 1.2 : 1)
            })`,
          }}
        >
          <MinimapCanvas
            telemetry={telemetry}
            zoomLevel={mapZoom}
            onChangeZoom={setMapZoom}
            onOpenFullMap={() => setFullMapOpen(true)}
          />
          {hudSettings.navigation.turnByTurn && telemetry.gpsRoute && (
            <div className="mt-1.5 liquid-glass rounded-full px-3 py-1 text-[11px] text-white/90 text-center max-w-[164px] truncate">
              {telemetry.gpsRoute.instruction}
            </div>
          )}
        </div>
      )}

      {/* Contextual Action Prompts (Quiet Liquid Glass Pills above the Bottom Dock) */}
      {showNormalHud &&
        (telemetry.nearVehicleLabel ||
          telemetry.nearMissionAction ||
          telemetry.nearNpcPrompt ||
          telemetry.npcDialog ||
          toast) && (
          <div className="fixed bottom-[78px] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 pointer-events-none max-w-[90vw]">
            {telemetry.npcDialog && (
              <div className="liquid-glass-prompt rounded-2xl px-4 py-2 text-xs text-white text-center max-w-md">
                <span className="font-semibold text-white/95 mr-1.5">{telemetry.npcDialog.speaker}:</span>
                <span className="text-white/85">{telemetry.npcDialog.text}</span>
              </div>
            )}
            {toast && (
              <div className="liquid-glass-prompt rounded-full px-4 py-1.5 text-xs font-medium text-white/95 text-center max-w-lg">
                {toast}
              </div>
            )}
            {telemetry.nearVehicleLabel && !telemetry.inVehicle && (
              <div className="liquid-glass-prompt rounded-full px-4 py-1.5 text-xs text-white flex items-center gap-2">
                <Car className="w-3.5 h-3.5 text-white/85" />
                <span className="liquid-glass-keycap">F</span>
                <span>
                  {telemetry.nearStealTraffic
                    ? `Hijack ${telemetry.nearVehicleLabel}`
                    : `Drive ${telemetry.nearVehicleLabel}`}
                </span>
              </div>
            )}
            {telemetry.nearNpcPrompt && !telemetry.nearMissionAction && (
              <div className="liquid-glass-prompt rounded-full px-4 py-1.5 text-xs text-white/90 flex items-center gap-2">
                <Swords className="w-3.5 h-3.5 text-white/80" />
                <span>{telemetry.nearNpcPrompt}</span>
              </div>
            )}
            {telemetry.nearMissionAction && (
              <div className="liquid-glass-prompt rounded-full px-4 py-2 text-xs font-medium text-white flex items-center gap-2">
                {telemetry.nearDronePrompt && <Cpu className="w-3.5 h-3.5" />}
                {telemetry.nearStealthTakedown && <EyeOff className="w-3.5 h-3.5" />}
                <span className="liquid-glass-keycap">E</span>
                <span>{telemetry.nearMissionAction}</span>
              </div>
            )}
          </div>
        )}

      {/* 6. BOTTOM-CENTER — Adaptive Liquid Glass Quick Dock */}
      {showNormalHud &&
        (hudSettings.quickAccess.burner ||
          hudSettings.quickAccess.map ||
          hudSettings.quickAccess.jobBoard ||
          hudSettings.quickAccess.garage ||
          hudSettings.quickAccess.wardrobe ||
          hudSettings.quickAccess.evidence) && (
          <div
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 hud-adaptive-layer origin-bottom"
            style={{ transform: `translateX(-50%) scale(${hudSettings.scale})` }}
          >
            <nav
              className="liquid-glass rounded-full px-2 py-1.5 flex items-center gap-1"
              aria-label="Primary controls"
            >
              {hudSettings.quickAccess.burner && (
                <button
                  onClick={() => {
                    soundEngine.init();
                    soundEngine.playUiClick();
                    setBurnerOpen(true);
                    setMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
                  }}
                  className="relative px-3.5 py-1.5 rounded-full hover:bg-white/15 active:bg-white/22 text-[13px] font-medium text-white flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Smartphone className="w-3.5 h-3.5 text-white/90" />
                  <span>Burner</span>
                  <span className="liquid-glass-keycap">Tab</span>
                  {unreadMsgCount > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white absolute top-1.5 right-2" />
                  )}
                </button>
              )}

              {hudSettings.quickAccess.map && (
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    setFullMapOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-full hover:bg-white/15 active:bg-white/22 text-[13px] font-medium text-white flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MapIcon className="w-3.5 h-3.5 text-white/90" />
                  <span>Map</span>
                  <span className="liquid-glass-keycap">M</span>
                </button>
              )}

              {hudSettings.quickAccess.jobBoard && (
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    setJobsModalTab('contracts');
                    setMissionsDrawerOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded-full hover:bg-white/15 active:bg-white/22 text-[13px] font-medium text-white flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Briefcase className="w-3.5 h-3.5 text-white/90" />
                  <span>Jobs</span>
                  <span className="liquid-glass-keycap">J</span>
                </button>
              )}

              {hudSettings.quickAccess.garage && (
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    setGarageModalTab('garage');
                    setGarageModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-full hover:bg-white/15 text-[13px] font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Wrench className="w-3.5 h-3.5 text-white/90" />
                  <span>Garage</span>
                </button>
              )}

              {hudSettings.quickAccess.wardrobe && (
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    setWardrobeOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-full hover:bg-white/15 text-[13px] font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Shirt className="w-3.5 h-3.5 text-white/90" />
                  <span>Outfit</span>
                </button>
              )}

              {hudSettings.quickAccess.evidence && (
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    setGarageModalTab('evidence');
                    setGarageModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-full hover:bg-white/15 text-[13px] font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <FileSearch className="w-3.5 h-3.5 text-white/90" />
                  <span>Evidence</span>
                </button>
              )}

              {hudSettings.quickAccess.radio && telemetry.inVehicle && (
                <button
                  onClick={() => {
                    soundEngine.init();
                    setRadioState(soundEngine.nextRadioStation());
                  }}
                  className="px-3 py-1.5 rounded-full hover:bg-white/15 text-[12.5px] font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  title="Switch RONA FM station (R)"
                >
                  <Radio className="w-3.5 h-3.5 text-white/90" />
                  <span className="liquid-glass-keycap">R</span>
                </button>
              )}

              <button
                onClick={() => setModeSelectorOpen((v) => !v)}
                className="px-3 py-1.5 rounded-full hover:bg-white/15 active:bg-white/22 text-[12.5px] font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                title="Choose Play Mode: Heist / Flood Scam / Side Work / Open-World Explore"
              >
                <Briefcase className="w-3.5 h-3.5 text-amber-300" />
                <span>Modes</span>
              </button>

              <button
                onClick={() => setWeaponWheelOpen((v) => !v)}
                className="px-3 py-1.5 rounded-full hover:bg-white/15 active:bg-white/22 text-[12.5px] font-medium text-white flex items-center gap-1.5 transition-colors whitespace-nowrap"
                title="Non-Lethal Arsenal & Weapon Wheel (Hold Q or Keys 1-4 · G Flash)"
              >
                <Swords className="w-3.5 h-3.5 text-cyan-300" />
                <span>{WEAPON_ARSENAL.find((w) => w.id === telemetry.activeWeapon)?.shortName ?? 'Arsenal'}</span>
                <span className="liquid-glass-keycap">Q</span>
              </button>

              <button
                onClick={() => setHudHidden(true)}
                className="px-3.5 py-1.5 rounded-full hover:bg-white/15 active:bg-white/22 text-[13px] font-medium text-white/85 hover:text-white flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <EyeOff className="w-3.5 h-3.5 text-white/85" />
                <span>Hide HUD</span>
                <span className="liquid-glass-keycap">H</span>
              </button>
            </nav>
          </div>
        )}

      {/* Whisper-Subtle Restore Pill when HUD is Hidden */}
      {flowScreen === 'GAME' && !activeCutscene && !isArrested && hudHidden && (
        <div className="fixed bottom-4 right-5 z-20 flex items-center gap-2">
          <button
            onClick={() => setHudControlOpen((v) => !v)}
            className="liquid-glass rounded-full px-3 py-1.5 text-[11px] text-white/70 hover:text-white opacity-45 hover:opacity-100 transition-opacity flex items-center gap-1.5"
          >
            <Sliders className="w-3 h-3" />
            <span>HUD Controls</span>
          </button>
          <button
            onClick={() => setHudHidden(false)}
            className="liquid-glass rounded-full px-3 py-1.5 text-[11px] text-white/60 hover:text-white opacity-35 hover:opacity-100 transition-opacity flex items-center gap-1.5"
            title="Restore HUD (H)"
          >
            <span className="liquid-glass-keycap">H</span>
            <span>Show HUD</span>
          </button>
        </div>
      )}

      {/* Live Translucent HUD Control Center (F9 — Does Not Pause Gameplay) */}
      <HudControlCenter
        open={hudControlOpen && flowScreen === 'GAME'}
        onClose={() => setHudControlOpen(false)}
        hud={hudSettings}
        onChangeHud={updateHudSettings}
        timeMode={timeMode === 'day' ? 'day' : 'night'}
        onSetTimeMode={handleToggleDayNight}
        floodStage={floodStage}
        floodStageLabel={FLOOD_STAGE_LABELS[floodStage] ?? 'Clear'}
        onSetFloodStage={handleSetFloodStage}
        rainOn={rainOn}
        onToggleRain={() => {
          const next = !rainOn;
          setRainOn(next);
          worldRef.current?.setRain(next);
        }}
        muted={muted}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          soundEngine.setMuted(next);
        }}
        radioState={radioState}
        onRadioTogglePlay={() => {
          soundEngine.init();
          if (!radioState.enabled) setRadioState(soundEngine.setRadioEnabled(true));
          else setRadioState(soundEngine.setRadioPaused(!radioState.paused));
        }}
        onRadioNext={() => {
          soundEngine.init();
          setRadioState(soundEngine.nextRadioStation());
        }}
        onOpenBurner={() => setBurnerOpen(true)}
        onOpenMap={() => setFullMapOpen(true)}
        onOpenJobBoard={() => {
          setJobsModalTab('contracts');
          setMissionsDrawerOpen(true);
        }}
        onOpenGarage={() => {
          setGarageModalTab('garage');
          setGarageModalOpen(true);
        }}
        onOpenWardrobe={() => setWardrobeOpen(true)}
        onOpenEvidence={() => {
          setGarageModalTab('evidence');
          setGarageModalOpen(true);
        }}
        onOpenLedger={() => setLedgerOpen(true)}
        onOpenMissionHistory={() => {
          setJobsModalTab('story');
          setMissionsDrawerOpen(true);
        }}
        onOpenDiagnostics={() => setTelemetryOpen((v) => !v)}
        onOpenSettings={() => setSettingsOpen(true)}
        heat={telemetry.heat}
      />

      {/* Interactive Fictional Cyber Investigation Mini-Audit Modal */}
      {pendingCyberJob && pendingCyberJob.cyberPuzzle && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg liquid-glass-modal rounded-[26px] p-6 space-y-4 text-white animate-glass-enter">
            <div className="text-[11px] uppercase tracking-wider text-white/65 font-semibold">
              1930 Citizen Defense Audit · {pendingCyberJob.district}
            </div>
            <h3 className="text-[17px] font-semibold leading-snug">
              {pendingCyberJob.title}
            </h3>
            <p className="text-[13.5px] text-white/85 leading-relaxed">
              {pendingCyberJob.cyberPuzzle.prompt}
            </p>
            <div className="space-y-2">
              {pendingCyberJob.cyberPuzzle.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    const correct = idx === pendingCyberJob.cyberPuzzle!.correctIdx;
                    const job = pendingCyberJob;
                    setPendingCyberJob(null);
                    if (correct) {
                      finalizeRepeatableJob(job, 0);
                      showToast(`Audit Verified! ${job.cyberPuzzle!.explanation}`);
                    } else {
                      soundEngine.playAlarm();
                      setCash((c) => c + Math.round(job.rewardCash * 0.35));
                      setActiveJob(null);
                      worldRef.current?.setJobMarker(null);
                      showToast(`Partial audit: ${job.cyberPuzzle!.explanation}`);
                    }
                  }}
                  className="w-full text-left p-3.5 rounded-[16px] liquid-glass-card text-[13px] text-white/95 hover:text-white"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Cinematic Black & White ARRESTED Overlay */}
      {isArrested && telemetry.arrestState && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-between py-12 px-6 pointer-events-none bg-black/35">
          <div className="text-center space-y-2 mt-8">
            <div className="text-xs tracking-[0.28em] text-white/75 uppercase">
              Rona Special Task Force
            </div>
            <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-[0.14em] text-white">
              ARRESTED
            </h1>
            <div className="text-sm text-white/85">
              Charges: {telemetry.arrestState.charges}
            </div>
          </div>

          <div className="pointer-events-auto liquid-glass-sheet rounded-[26px] px-6 py-5 max-w-md w-full text-center space-y-4">
            <div className="flex items-center justify-between text-xs border-b border-white/15 pb-3">
              <span className="text-white/70">Custody Bail &amp; Seizure</span>
              <span className="text-white font-semibold tabular-nums">
                -₹{telemetry.arrestState.fine.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              Your wanted level has been cleared. Gear and mission progress remain intact at your Silk Grid Safehouse.
            </p>
            <button
              onClick={() => worldRef.current?.completeArrestRespawn()}
              className="w-full py-2.5 rounded-full bg-white hover:bg-white/90 text-zinc-950 font-semibold text-sm transition-colors"
            >
              Release to Safehouse
            </button>
          </div>
        </div>
      )}

      {/* REAL-TIME 3D OPENING CINEMATIC & ACT CUTSCENES */}
      {activeCutscene && currentBeat && (
        <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-5">
          <div className="liquid-glass rounded-full px-5 py-2.5 flex items-center justify-between pointer-events-auto max-w-4xl w-full mx-auto">
            <div className="flex items-center gap-2 text-xs text-white/90">
              <Film className="w-4 h-4" />
              <span>
                {activeCutscene.id === 'INTRO'
                  ? 'The Rona Brief'
                  : activeCutscene.id === 'A'
                    ? 'Silk Grid Breach'
                    : 'Apex Tower Floor 14'}
              </span>
              <span className="text-white/55 tabular-nums">
                ({activeCutscene.idx + 1}/{activeCutscene.beats.length})
              </span>
            </div>
            <button
              onClick={() => finishCutscene(activeCutscene.id)}
              className="px-3 py-1 rounded-full bg-white/14 hover:bg-white/24 text-xs text-white transition-colors"
            >
              Skip
            </button>
          </div>

          {currentBeat.showRoadmapOverlay && (
            <div className="self-end mr-1 my-auto w-80 max-w-[88vw] liquid-glass-sheet rounded-[24px] p-4 space-y-2.5 pointer-events-auto">
              <div className="text-xs font-semibold text-white/90">
                Rona Story Roadmap
              </div>
              {MASTER_ROADMAP_STAGES.map((st) => (
                <div key={st.stage} className="p-2.5 rounded-[14px] bg-white/8 border border-white/12 space-y-0.5">
                  <div className="text-[11px] font-semibold text-white">
                    Stage {st.stage} · {st.title}
                  </div>
                  <div className="text-[11px] text-white/75 leading-snug">{st.summary}</div>
                </div>
              ))}
            </div>
          )}

          <div className="liquid-glass-sheet rounded-[26px] px-7 py-5 pointer-events-auto max-w-4xl w-full mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-white font-semibold">{currentBeat.speaker}</span>
                  <span className="text-white/45">·</span>
                  <span className="text-white/70">{currentBeat.role}</span>
                </div>
                <p className="text-[15px] text-white/95 leading-relaxed max-w-3xl">{currentBeat.text}</p>
              </div>
              <button
                onClick={advanceCutscene}
                className="px-5 py-2.5 rounded-full bg-white hover:bg-white/90 text-zinc-950 font-semibold text-sm flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                {activeCutscene.idx + 1 >= activeCutscene.beats.length ? 'Enter Rona' : 'Next'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Liquid Glass Repeatable Job Board & Story Campaign Hub (J) */}
      <JobsBoardModal
        open={missionsDrawerOpen}
        initialTab={jobsModalTab}
        onClose={() => setMissionsDrawerOpen(false)}
        jobs={availableJobs}
        activeJob={activeJob}
        activeWorldEvent={activeWorldEvent}
        completedJobsCount={completedJobsCount}
        districtTrust={districtTrust}
        floodStage={floodStage}
        floodStageLabel={FLOOD_STAGE_LABELS[floodStage] ?? 'Clear'}
        activeMissionIdx={activeMissionIdx}
        completedMissions={completedMissions}
        onAcceptJob={handleAcceptJob}
        onCancelJob={handleCancelJob}
        onRefreshJobs={() => {
          const next = jobSeed + 1;
          setJobSeed(next);
          setAvailableJobs(generateJobBoard(floodStage, next));
          soundEngine.playUiClick();
        }}
        onTrackWorldEvent={() => {
          if (!activeWorldEvent) return;
          worldRef.current?.setJobMarker({
            x: activeWorldEvent.x,
            z: activeWorldEvent.z,
            label: activeWorldEvent.title,
            colorHex: 0xf59e0b,
          });
          showToast(`GPS pinned to ${activeWorldEvent.title} (${activeWorldEvent.district})`);
        }}
        onSelectMission={selectMissionAndJump}
        onEnterInterior={(id) => worldRef.current?.enterInterior(id)}
        onStartCutscene={(id) => startCutscene(id)}
        onOpenFinale={() => setFlowScreen('FINALE_CHOICE')}
      />

      {/* Unified Liquid Glass Mod Garage, Safehouse Upgrades & Evidence Reconstruction Board */}
      <GarageAndSafehouseModal
        open={garageModalOpen}
        initialTab={garageModalTab}
        onClose={() => setGarageModalOpen(false)}
        cash={cash}
        vehicleHealth={telemetry.vehicleHealth}
        inVehicle={telemetry.inVehicle}
        vehicleLabel={telemetry.vehicleLabel}
        floodRigUnlocked={fundedPlanNodes.includes('rig')}
        vehicleMods={vehicleMods}
        safehouseUpgrades={safehouseUpgrades}
        unlockedEvidenceIds={unlockedEvidenceIds}
        onApplyVehicleMods={(next, cost, label) => {
          if (cash < cost) return;
          if (cost > 0) setCash((c) => c - cost);
          setVehicleMods(next);
          worldRef.current?.applyVehicleMods(next);
          soundEngine.playCashChime();
          showToast(`Mod installed: ${label}`);
        }}
        onRepairVehicle={(cost) => {
          if (cash < cost) return;
          setCash((c) => c - cost);
          worldRef.current?.repairActiveVehicle();
        }}
        onSummonVehicle={handleSummonVehicle}
        onBuySafehouseUpgrade={(id, cost, name) => {
          if (cash < cost || safehouseUpgrades.includes(id)) return;
          setCash((c) => c - cost);
          setSafehouseUpgrades((prev) => [...prev, id]);
          soundEngine.playCashChime();
          pushNotification('SAFEHOUSE UPGRADED', name, 'Upgrade active across RONA contracts & operations.', 'emerald');
        }}
        onUnlockEvidence={(id, cost, title) => {
          if (cash < cost || unlockedEvidenceIds.includes(id)) return;
          setCash((c) => c - cost);
          setUnlockedEvidenceIds((prev) => [...prev, id]);
          setRep((r) => r + 6);
          soundEngine.playMissionChime();
          showToast(`Forensic lead decrypted: ${title} (+6 Rep)`);
        }}
        onRestAndHeal={() => {
          worldRef.current?.healPlayerFull();
          soundEngine.playMissionChime();
          showToast('Rested at Safehouse — health & stamina restored to 100%.');
        }}
      />

      {/* Liquid Glass Play-Mode Selector Notification (Heist / Flood Scam / Side Work / Open-World Explore) */}
      {modeSelectorOpen && flowScreen === 'GAME' && !activeCutscene && !isArrested && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 w-[94vw] max-w-2xl">
          <div className="liquid-glass-panel rounded-3xl p-4 sm:p-5 border border-cyan-300/30 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.2em] text-cyan-300 font-semibold">
                  RONA Live Dispatch · Choose Your Mode
                </p>
                <h3 className="text-base font-bold text-white">
                  How do you want to run RONA tonight?
                </h3>
              </div>
              <button
                onClick={() => {
                  soundEngine.init();
                  setModeSelectorOpen(false);
                }}
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white"
              >
                Dismiss
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                onClick={() => {
                  soundEngine.init();
                  setModeSelectorOpen(false);
                  setPhoneInitialTab('line');
                  setPhoneOpen(true);
                  showToast('HEIST & SCAM MODE: Dial marks on The Line or follow your Mission Beacon!');
                }}
                className="p-3 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-300/35 text-left transition-all"
              >
                <div className="text-xs font-bold text-cyan-200 mb-0.5">1. Heist & Scam</div>
                <div className="text-[11px] text-slate-300 leading-tight">Run The Line &amp; 8-Act Story</div>
              </button>
              <button
                onClick={() => {
                  soundEngine.init();
                  handleSetFloodStage(3);
                  setModeSelectorOpen(false);
                  pushNotification('MONSOON ALERT', 'Stage 3 Flood Activated', '1.2m water in Dockside & Old Rona! Floating trees & flood scams live.', 'cyan');
                }}
                className="p-3 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-300/35 text-left transition-all"
              >
                <div className="text-xs font-bold text-sky-200 mb-0.5">2. Flood Crisis</div>
                <div className="text-[11px] text-slate-300 leading-tight">1.2m Flood, Floating Trees &amp; Scams</div>
              </button>
              <button
                onClick={() => {
                  soundEngine.init();
                  setModeSelectorOpen(false);
                  setMissionsDrawerOpen(true);
                  showToast('SIDE WORK: Visit glowing world beacons [E] or Neon Bars (Copper Still / Cyber-Toddy)!');
                }}
                className="p-3 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-300/35 text-left transition-all"
              >
                <div className="text-xs font-bold text-amber-200 mb-0.5">3. Side Work &amp; Bars</div>
                <div className="text-[11px] text-slate-300 leading-tight">Bootleg Runs, Races &amp; Drinks</div>
              </button>
              <button
                onClick={() => {
                  soundEngine.init();
                  setRadioState(soundEngine.nextRadioStation());
                  setModeSelectorOpen(false);
                  showToast('OPEN-WORLD EXPLORE: Roam infinite RONA! Press [R] in vehicles for Rona Pop FM.');
                }}
                className="p-3 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-300/35 text-left transition-all"
              >
                <div className="text-xs font-bold text-emerald-200 mb-0.5">4. Free Explore</div>
                <div className="text-[11px] text-slate-300 leading-tight">Infinite City + Pop FM Audio</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Liquid Glass Non-Lethal Weapon Wheel (Hold Q or Click Arsenal Pill) */}
      {weaponWheelOpen && flowScreen === 'GAME' && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm"
          onClick={() => setWeaponWheelOpen(false)}
        >
          <div
            className="liquid-glass-panel rounded-3xl p-6 max-w-xl w-[92vw] border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-cyan-300 font-semibold">
                  Non-Lethal Tactical Arsenal · Zero Gore
                </p>
                <h3 className="text-lg font-bold text-white">Select or Unlock Gear (Keys 1–4 · [G] Flash-Canister)</h3>
              </div>
              <button
                onClick={() => setWeaponWheelOpen(false)}
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WEAPON_ARSENAL.map((w) => {
                const unlocked = unlockedWeapons.includes(w.id);
                const active = telemetry.activeWeapon === w.id;
                return (
                  <button
                    key={w.id}
                    onClick={() => handleSelectOrBuyWeapon(w.id)}
                    className={`text-left p-3.5 rounded-2xl border transition-all ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-300/70 shadow-lg'
                        : 'bg-white/5 hover:bg-white/10 border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">
                        [{w.slot}] {w.name}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-cyan-200">
                        {active ? 'EQUIPPED' : unlocked ? 'EQUIP' : `₹${w.cost.toLocaleString('en-IN')}`}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-slate-300 leading-snug">{w.role}</p>
                    <p className="text-[10.5px] text-emerald-300/90 mt-1">{w.nonLethalNote}</p>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
              <span>[G] Neural Flash-Canister: Disorients STF vision cones in 12m</span>
              {activeDrinkBuff && (
                <span className="text-amber-300 font-semibold">
                  Buff: {activeDrinkBuff.name} ({activeDrinkBuff.meleeBoostPct > 0 ? `+${activeDrinkBuff.meleeBoostPct}% Melee` : `+${activeDrinkBuff.composureBoost}% Composure`})
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Liquid Glass Nightlife Bar Counter Menu */}
      {barMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm"
          onClick={() => setBarMenuOpen(false)}
        >
          <div
            className="liquid-glass-panel rounded-3xl p-6 max-w-md w-[90vw] border border-amber-300/25 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-amber-300 font-semibold">
                  {telemetry.zone}
                </p>
                <h3 className="text-lg font-bold text-white">Neon Taproom Counter</h3>
              </div>
              <button
                onClick={() => setBarMenuOpen(false)}
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white"
              >
                Leave
              </button>
            </div>
            <div className="space-y-3">
              {BAR_DRINKS.map((drink) => (
                <button
                  key={drink.id}
                  onClick={() => handleOrderBarDrink(drink)}
                  className="w-full text-left p-3.5 rounded-2xl bg-white/5 hover:bg-amber-500/15 border border-white/15 hover:border-amber-300/50 transition-all"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold text-white">{drink.name}</span>
                    <span className="text-xs font-semibold text-amber-300">
                      ₹{drink.cost} · {drink.strengthLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-snug">{drink.effectSummary}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating Translucent Liquid Glass Burner Smartphone (Tab) */}
      <LiquidBurnerOverlay
        open={burnerOpen}
        onClose={() => setBurnerOpen(false)}
        zone={telemetry.zone}
        cash={cash}
        trace={trace}
        rep={rep}
        replayMode={replayMode}
        unlockedMarksCount={unlockedMarkIds.length}
        totalMarksCount={civilianMarksCount}
        fundedNodesCount={fundedPlanNodes.length}
        ledgerCount={ledger.length}
        interiorId={telemetry.interiorId}
        floodRigUnlocked={fundedPlanNodes.includes('rig')}
        rainOn={rainOn}
        floodOn={floodOn}
        muted={muted}
        radioState={radioState}
        messages={messages}
        notifications={notifications}
        onOpenBreach={() => {
          setBurnerOpen(false);
          setPhoneInitialTab('breach');
          setPhoneOpen(true);
        }}
        onOpenLine={() => {
          setBurnerOpen(false);
          setPhoneInitialTab('line');
          setPhoneOpen(true);
        }}
        onOpenPlan={() => {
          setBurnerOpen(false);
          setPhoneInitialTab('plan');
          setPhoneOpen(true);
        }}
        onOpenLedger={() => {
          setBurnerOpen(false);
          setLedgerOpen(true);
        }}
        onOpenMirror={() => {
          setBurnerOpen(false);
          setMirrorOpen(true);
        }}
        onOpenJobBoard={() => {
          setBurnerOpen(false);
          setJobsModalTab('contracts');
          setMissionsDrawerOpen(true);
        }}
        onOpenGarage={() => {
          setBurnerOpen(false);
          setGarageModalTab('garage');
          setGarageModalOpen(true);
        }}
        onOpenEvidence={() => {
          setBurnerOpen(false);
          setGarageModalTab('evidence');
          setGarageModalOpen(true);
        }}
        onOpenControlCenter={() => {
          setBurnerOpen(false);
          setHudControlOpen(true);
        }}
        onEnterSafehouse={() => worldRef.current?.enterInterior('SAFEHOUSE')}
        onExitInterior={() => worldRef.current?.exitInterior()}
        onOpenWardrobe={() => {
          setBurnerOpen(false);
          setWardrobeOpen(true);
        }}
        onOpenSettings={() => {
          setBurnerOpen(false);
          setSettingsOpen(true);
        }}
        onToggleTelemetry={() => {
          setBurnerOpen(false);
          setTelemetryOpen((v) => !v);
        }}
        onToggleRain={() => {
          const next = !rainOn;
          setRainOn(next);
          worldRef.current?.setRain(next);
        }}
        onToggleFlood={() => {
          handleSetFloodStage(floodStage >= 2 ? 0 : 3);
        }}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          soundEngine.setMuted(next);
        }}
        onSummonVehicle={handleSummonVehicle}
        onRadioSelectStation={(idx) => {
          soundEngine.init();
          soundEngine.setRadioEnabled(true);
          let st = soundEngine.getRadioState();
          let guard = 0;
          while (st.stationIdx !== idx && guard < RADIO_STATIONS.length) {
            st = soundEngine.nextRadioStation();
            guard++;
          }
          setRadioState(st);
        }}
        onRadioTogglePlay={() => {
          soundEngine.init();
          if (!radioState.enabled) {
            setRadioState(soundEngine.setRadioEnabled(true));
          } else {
            setRadioState(soundEngine.setRadioPaused(!radioState.paused));
          }
        }}
        onRadioVolume={(v) => {
          soundEngine.init();
          setRadioState(soundEngine.setRadioVolume(v));
        }}
        onCallContact={handleCallContact}
        onSendQuickReply={handleSendQuickReply}
      />

      {/* Full Cyber-Deck Modal (Breach / The Line / Ransom Plan) */}
      <BurnerPhoneModal
        open={phoneOpen}
        initialTab={phoneInitialTab}
        onClose={() => setPhoneOpen(false)}
        cash={cash}
        trace={trace}
        replayMode={replayMode}
        onEnableReplayMode={() => setReplayMode(true)}
        unlockedMarkIds={unlockedMarkIds}
        onUnlockMark={(id) => setUnlockedMarkIds((prev) => (prev.includes(id) ? prev : [...prev, id]))}
        fundedPlanNodes={fundedPlanNodes}
        onFundPlanNode={handleFundPlanNode}
        treasuryUnlocked={treasuryUnlocked}
        onTreasuryBetrayal={() => {
          setPhoneOpen(false);
          startCutscene('B_BETRAYAL');
        }}
        onCallComplete={handleCallComplete}
        onLogTelemetry={logTelemetry}
      />

      <FullMapModal
        open={fullMapOpen}
        telemetry={telemetry}
        onSetWaypoint={(wp) => {
          worldRef.current?.setCustomWaypoint(wp);
          if (wp) {
            showToast(`GPS Waypoint pinned: ${wp.label}`);
          } else {
            showToast('Custom GPS pin cleared — following active mission.');
          }
        }}
        onClose={() => setFullMapOpen(false)}
      />

      <WardrobeModal
        open={wardrobeOpen}
        wardrobe={wardrobe}
        onChangeWardrobe={(cfg) => {
          setWardrobe(cfg);
          worldRef.current?.applyWardrobe(cfg);
        }}
        onClose={() => setWardrobeOpen(false)}
      />

      <SettingsAndSaveModal
        open={settingsOpen}
        settings={settings}
        lastSavedAt={lastSavedAt}
        onUpdateSettings={setSettings}
        onManualSave={() => performSave(true)}
        onResetCampaign={handleResetCampaign}
        onClose={() => setSettingsOpen(false)}
      />

      <MirrorMissionModal
        open={mirrorOpen}
        onClose={() => setMirrorOpen(false)}
        replayMode={replayMode}
        onEnableReplayMode={() => setReplayMode(true)}
        onComplete={(stats) => {
          setMirrorOpen(false);
          setMirrorStats(stats);
          const m6 = MISSIONS.find((m) => m.id === 'M06');
          if (m6) {
            completeMission(m6);
          } else {
            setCompletedMissions((prev) => (prev.includes('M06') ? prev : [...prev, 'M06']));
          }
        }}
        onLogTelemetry={logTelemetry}
      />

      <LedgerModal
        open={ledgerOpen}
        onClose={() => setLedgerOpen(false)}
        entries={ledger}
        cash={cash}
        rep={rep}
        trace={trace}
        territoryCount={Math.min(5, Math.floor(completedMissions.length) + 1)}
      />

      <CyberFreezeModal
        open={freezeOpen}
        topTactics={topTactics}
        ledgerCount={ledger.length}
        cash={cash}
        district={telemetry.zone}
        replayMode={replayMode}
        onResolved={(frozenLoss) => {
          setFreezeOpen(false);
          setCash((c) => Math.max(0, c - frozenLoss));
          setTrace(32);
          if (activeMission.id === 'M05') {
            completeMission(activeMission);
            pushSmartphoneMessage(
              'amma',
              'Amma (Mother)',
              'Raka! Someone claiming to be a Magistrate called saying I am under "Digital Arrest"! Please come home to Old Rona right now!'
            );
            pushNotification(
              'URGENT · AMMA',
              'M06: The Mirror — Old Rona',
              'Rival crew is targeting Mother’s House with a forged Digital Arrest call! Race to Old Rona!',
              'rose'
            );
          } else {
            showToast(`Cyber-Deck IMEI scrambled! Trace dropped to 32% (₹${frozenLoss.toLocaleString('en-IN')} frozen).`);
          }
        }}
      />

      <TelemetryScopeModal
        open={telemetryOpen}
        onClose={() => setTelemetryOpen(false)}
        telemetry={telemetry}
        aiConfigured={aiConfigured}
        aiModel={aiModel}
        replayMode={replayMode}
        onToggleReplayMode={() => setReplayMode((v) => !v)}
        logs={logs}
        participantId={participantId}
      />

      {flowScreen !== 'GAME' && (
        <MiniTestAndFinaleModal
          mode={flowScreen}
          participantId={participantId}
          preResult={preResult}
          postResult={postResult}
          mirrorStats={mirrorStats}
          ledger={ledger}
          endingChoice={endingChoice}
          onStartPreTest={() => {
            soundEngine.init();
            setFlowScreen('PRE_TEST');
          }}
          onSkipToGame={() => {
            soundEngine.init();
            enterGameFromSplash();
          }}
          onFinishPreTest={(res) => {
            setPreResult(res);
            logTelemetry({ event: 'PRE_TEST_DONE', detail: `acc=${res.accuracyPct}%` });
            enterGameFromSplash();
          }}
          onSelectEnding={(choice) => {
            setEndingChoice(choice);
            const m8 = MISSIONS.find((m) => m.id === 'M08');
            if (m8 && !completedMissions.includes('M08')) {
              setCompletedMissions((prev) => [...prev, 'M08']);
              setCash((c) => c + m8.rewardCash);
              setRep((r) => r + m8.rewardRep);
            }
            logTelemetry({ event: 'FINALE_CHOICE', detail: choice });
            setFlowScreen('POST_TEST');
          }}
          onFinishPostTest={(res) => {
            setPostResult(res);
            logTelemetry({ event: 'POST_TEST_DONE', detail: `acc=${res.accuracyPct}%` });
            setFlowScreen('SCORECARD');
          }}
          onContinueFreeRoam={() => setFlowScreen('GAME')}
          onExportSummary={exportResearchJson}
        />
      )}
    </div>
  );
}
