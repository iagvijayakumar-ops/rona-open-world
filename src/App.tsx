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
  Scale,
  Flame,
  ShieldCheck,
  Zap,
  SkipForward,
  Layers,
  Grid,
  Settings,
  Crosshair,
} from 'lucide-react';
import { FLOOD_STAGE_LABELS, NagaraWorld, TimeOfDay, WorldTelemetry } from './game/NagaraWorld';
import {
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
} from './data/gameData';
import { BurnerPhoneModal, PhoneTab as CyberDeckTab } from './components/BurnerPhoneModal';
import { LiquidBurnerOverlay } from './components/LiquidBurnerOverlay';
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
import { IntroComicPrologue, PrologueCompletionPayload } from './components/IntroComicPrologue';
import { HouseholdTriageModal } from './components/HouseholdTriageModal';
import { StoryDialogueStrip } from './components/StoryDialogueStrip';
import {
  SubstationTriageModal,
  ShenoyCoercionModal,
  ServerTerminalModal,
} from './components/RansomDecisionModals';
import {
  StalledVanModal,
  ShadyVaultKeypadModal,
  ClinicMoralCrossroadsModal,
  RobinHoodReliefModal,
  IronThroneEmpireModal,
  ApexHelipadFinaleModal,
} from './components/CampaignStoryModals';
import { MissionCompleteToast, MissionToastPayload } from './components/MissionCompleteToast';
import { LevelSelectorModal } from './components/LevelSelectorModal';
import { RetroDiagnosticsStatus, RetroPixelPanel } from './components/RetroPixelPanel';
import { UnifiedSettingsPanel } from './components/UnifiedSettingsPanel';
import { WeaponWheelModal } from './components/WeaponWheelModal';
import { createInitialWeaponInventory, WEAPON_BY_ID, WeaponDef, WeaponId } from './game/weaponSystem';
import { DEFAULT_RETRO_CONFIG, loadRetroConfig, RetroPixelConfig } from './game/retro/retroConfig';
import {
  CampaignBranchState,
  INITIAL_CAMPAIGN_STATE,
  clampRel,
  getCompassBearing,
  sanitizeCampaignState,
} from './game/campaignState';
import { CAMPAIGN_COORDS } from './game/skyAndEnvironment';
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
  DEFAULT_DRIVING_SETTINGS,
  DrivingAssistSettings,
  loadDrivingSettings,
  sanitizeDrivingSettings,
  saveDrivingSettings,
} from './game/drivingAndFloodMath';
import {
  ActiveJobState,
  DEFAULT_VEHICLE_MODS,
  generateJobBoard,
  generateRandomWorldEvent,
  RepeatableJob,
  VehicleModConfig,
  WorldEventAlert,
} from './game/jobSystem';
import {
  INITIAL_ALIGNMENT,
  INITIAL_HOUSEHOLD_STATE,
  clampAlignment,
  getAlignmentTier,
  getAlignmentPerks,
  HouseholdState,
  DiscountToken,
  TacticalIntelCard,
  StoryBeatEntry,
  MoralChoiceRecord,
  StartingCreed,
  VariableRewardBundle,
} from './game/alignmentSystem';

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
  floodDepthTier: 'dry',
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
  evidenceCollected: 0,
  pumpStealthState: 'calm',
  pumpInvestigateTimer: 0,
  pumpBlackoutActive: false,
  pumpAuditLured: false,
  guardCones: [],
  rowdiesRemaining: 0,
  weaponInventory: createInitialWeaponInventory(),
  hitMarkerActive: false,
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
  const [drivingSettings, setDrivingSettings] = useState<DrivingAssistSettings>(() =>
    loadDrivingSettings()
  );

  // Grey Morality, Variable-Ratio Rewards, Household Triage & Story-First State
  const [alignment, setAlignment] = useState<number>(() => initialSave?.alignment ?? INITIAL_ALIGNMENT);
  const [startingCreed, setStartingCreed] = useState<StartingCreed>(() => initialSave?.startingCreed ?? null);
  const [moralInjury, setMoralInjury] = useState<number>(() => initialSave?.moralInjury ?? 0);
  const [household, setHousehold] = useState<HouseholdState>(
    () => initialSave?.household ?? INITIAL_HOUSEHOLD_STATE
  );
  const [discountTokens, setDiscountTokens] = useState<DiscountToken[]>(
    () => initialSave?.discountTokens ?? []
  );
  const [tacticalIntelCards, setTacticalIntelCards] = useState<TacticalIntelCard[]>(
    () => initialSave?.tacticalIntelCards ?? []
  );
  const [storyBacklog, setStoryBacklog] = useState<StoryBeatEntry[]>(
    () => initialSave?.storyBacklog ?? []
  );
  const [moralChoices, setMoralChoices] = useState<MoralChoiceRecord[]>(
    () => initialSave?.moralChoices ?? []
  );
  const [prologueCompleted, setPrologueCompleted] = useState<boolean>(
    () => Boolean(initialSave?.prologueCompleted)
  );
  const [substationChoice, setSubstationChoice] = useState<'clinic_power' | 'pump_blackout' | null>(
    () =>
      initialSave?.substationChoice === 'clinic'
        ? 'clinic_power'
        : initialSave?.substationChoice === 'blackout'
          ? 'pump_blackout'
          : null
  );
  const [serverTerminalChoice, setServerTerminalChoice] = useState<'broadcast_divert' | 'siphon_burn' | null>(
    () => initialSave?.serverTerminalChoice ?? null
  );

  // Story & Mission Decision Overlays + Micro-Checkpoints
  const [prologueOpen, setPrologueOpen] = useState(false);
  const [householdTriageOpen, setHouseholdTriageOpen] = useState(false);
  const [householdCycleReason, setHouseholdCycleReason] = useState<string | null>(null);
  const [substationModalOpen, setSubstationModalOpen] = useState(false);
  const [shenoyCoercionOpen, setShenoyCoercionOpen] = useState(false);
  const [serverTerminalOpen, setServerTerminalOpen] = useState(false);
  const [rn400Unlocked, setRn400Unlocked] = useState(false);

  // Unified 5-Act Campaign Branch, Relationships & Act I–V Story Modals
  const [campaignState, setCampaignState] = useState<CampaignBranchState>(() =>
    sanitizeCampaignState(initialSave?.campaignState)
  );
  const [vanModalOpen, setVanModalOpen] = useState(false);
  const [shadyVaultOpen, setShadyVaultOpen] = useState(false);
  const [clinicCrossroadsOpen, setClinicCrossroadsOpen] = useState(false);
  const [robinHoodReliefOpen, setRobinHoodReliefOpen] = useState(false);
  const [ironThroneOpen, setIronThroneOpen] = useState(false);
  const [helipadFinaleOpen, setHelipadFinaleOpen] = useState(false);
  const [levelSelectorOpen, setLevelSelectorOpen] = useState(false);
  const [retroPanelOpen, setRetroPanelOpen] = useState(false);
  const [unifiedSettingsOpen, setUnifiedSettingsOpen] = useState(false);
  const [weaponWheelOpen, setWeaponWheelOpen] = useState(false);
  const [retroConfig, setRetroConfig] = useState<RetroPixelConfig>(() => loadRetroConfig());
  const [retroStatus, setRetroStatus] = useState<RetroDiagnosticsStatus | null>(null);
  const [missionToast, setMissionToast] = useState<MissionToastPayload | null>(null);
  const vaultFirstTryRef = useRef(true);
  const [activeStoryBeat, setActiveStoryBeat] = useState<StoryBeatEntry | null>(() => ({
    id: 'boot_beat',
    speaker: 'BHAI SAAB',
    dialogue: 'Mayor Shenoy locked the ₹400-Cr monsoon drain fund. Open your Burner [Tab] to start the breach.',
    storyContext: 'Choose between Corrupt Profiteers (+Robin Hood) or Sympathetic Marks (-Thief) to fund your operation.',
    timestamp: formatClockNow(),
    category: 'mission',
  }));
  const [lastCheckpoint, setLastCheckpoint] = useState<{
    label: string;
    interiorId: InteriorId;
    mayorCaptured: boolean;
    stfEscapeActive: boolean;
  } | null>(null);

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
      const durationMs = Math.max(2500, Math.min(10000, (hudSettings.notificationDurationSec ?? 4.5) * 1000));
      window.setTimeout(() => {
        setNotifications((curr) => curr.filter((n) => n.id !== id));
      }, durationMs);
    },
    [hudSettings.notificationDurationSec]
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

  const pushStoryBeat = useCallback(
    (
      speaker: string,
      dialogue: string,
      storyContext: string,
      category: StoryBeatEntry['category'] = 'mission'
    ) => {
      const entry: StoryBeatEntry = {
        id: `sb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        speaker,
        dialogue,
        storyContext,
        timestamp: formatClockNow(),
        category,
      };
      setActiveStoryBeat(entry);
      setStoryBacklog((prev) => [entry, ...prev].slice(0, 40));
    },
    []
  );

  const recordMoralChoice = useCallback(
    (title: string, choiceLabel: string, alignmentDelta: number, consequence: string) => {
      setAlignment((prev) => clampAlignment(prev + alignmentDelta));
      const rec: MoralChoiceRecord = {
        id: `mc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        title,
        choiceLabel,
        alignmentDelta,
        consequence,
        timestamp: formatClockNow(),
      };
      setMoralChoices((prev) => [rec, ...prev].slice(0, 30));
    },
    []
  );

  const applyVariableReward = useCallback(
    (bundle: VariableRewardBundle) => {
      if (bundle.bonusCash > 0) {
        setCash((c) => c + bundle.bonusCash);
      }
      if (bundle.discountToken) {
        setDiscountTokens((prev) => [bundle.discountToken!, ...prev].slice(0, 12));
      }
      if (bundle.intelCard) {
        setTacticalIntelCards((prev) =>
          prev.some((c) => c.id === bundle.intelCard!.id) ? prev : [bundle.intelCard!, ...prev]
        );
      }
      pushStoryBeat(
        bundle.zeigarnikHook.speaker,
        bundle.zeigarnikHook.line,
        `Variable Drop: +₹${bundle.bonusCash.toLocaleString('en-IN')}${bundle.discountToken ? ` · -${bundle.discountToken.discountPct}% ${bundle.discountToken.targetTitle}` : ''}${bundle.intelCard ? ` · Intel: ${bundle.intelCard.title}` : ''}`,
        'hook'
      );
    },
    [pushStoryBeat]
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
        alignment,
        startingCreed,
        moralInjury,
        household,
        discountTokens,
        tacticalIntelCards,
        storyBacklog,
        moralChoices,
        prologueCompleted,
        substationChoice:
          substationChoice === 'clinic_power'
            ? 'clinic'
            : substationChoice === 'pump_blackout'
              ? 'blackout'
              : null,
        serverTerminalChoice,
        campaignState,
      });
      setLastSavedAt(saved.savedAt);
      if (showBanner) {
        pushNotification('RONA-OS', 'Campaign Saved', 'Progress, alignment, relationships, and ledger saved locally.', 'emerald');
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
      alignment,
      startingCreed,
      moralInjury,
      household,
      discountTokens,
      tacticalIntelCards,
      storyBacklog,
      moralChoices,
      prologueCompleted,
      substationChoice,
      serverTerminalChoice,
      campaignState,
      pushNotification,
    ]
  );

  useEffect(() => {
    worldRef.current?.updateBlueprintBoard(fundedPlanNodes);
    const timer = window.setTimeout(() => {
      performSave(false);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [fundedPlanNodes, campaignState, performSave]);

  useEffect(() => {
    worldRef.current?.syncCampaignWorldVisuals(campaignState);
  }, [campaignState]);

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

  // Apply wardrobe & Grey Alignment theme to 3D RONA world
  useEffect(() => {
    worldRef.current?.applyWardrobe(wardrobe);
  }, [wardrobe]);

  useEffect(() => {
    worldRef.current?.setAlignmentTheme(alignment);
  }, [alignment]);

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
      const nextM = nextIdx < MISSIONS.length ? MISSIONS[nextIdx] : null;
      const toastPayload: MissionToastPayload = {
        id: `mtoast_${Date.now()}`,
        completedCode: m.code,
        completedTitle: m.title,
        rewardSummary: `+₹${m.rewardCash.toLocaleString('en-IN')} · +${m.rewardRep} REP`,
        nextAction: nextM ? nextM.shortAction : 'Campaign Epilogue',
        nextLocation: nextM ? nextM.shortLocation : 'RONA Open World',
      };
      setMissionToast(toastPayload);
      window.setTimeout(() => {
        setMissionToast((curr) => (curr?.id === toastPayload.id ? null : curr));
      }, 3500);

      if (nextM) {
        setActiveMissionIdx(nextIdx);
        if (nextM.id === 'M06') {
          setCampaignState((prev) => ({ ...prev, vaultCodeRevealed: true }));
          pushSmartphoneMessage(
            'bhai_saab',
            'Bhai Saab',
            'Floor 14 server ledger decrypted a physical bearer-bond vault at Shady Ward Warehouse #04 (188, 184). Physical Keypad Code is #RN-4009 (NOT #RN-400). Watch your back.'
          );
          pushNotification(
            'ACT III · VAULT #04',
            'M06: Shady Ward Vault #04',
            'Drive to Warehouse #04 (188, 184) and enter physical passcode #RN-4009.',
            'amber'
          );
        } else if (nextM.id === 'M07') {
          pushSmartphoneMessage(
            'dr_kavya',
            'Dr. Kavya Nair',
            'Raka, Old Rona clinic generators are failing and floodwater is inside the ward. Ride here (-132, 158) and see what Shenoy’s stolen ₹400 crore really cost.'
          );
          pushNotification(
            'DR. KAVYA · OLD RONA',
            'M07: What the Water Left Behind',
            'Ride your Getaway Motorcycle to Dr. Kavya’s Clinic (-132, 158).',
            'emerald'
          );
        } else if (nextM.id === 'M09') {
          pushSmartphoneMessage(
            'amma',
            'Amma (Mother)',
            'Raka! Someone claiming to be a Magistrate called saying I am under "Digital Arrest"! Please come home to Old Rona (-145, 138) right now!'
          );
          pushNotification(
            'URGENT · AMMA',
            'M09: The Mirror — Old Rona',
            'Rival crew is targeting Mother’s House with a forged Digital Arrest call! Race to Old Rona!',
            'rose'
          );
        } else if (nextM.id === 'M10') {
          pushSmartphoneMessage(
            'bhai_saab',
            'Bhai Saab',
            'Meet me on Apex Tower Helipad (145, -133). Extraction chopper is spooling up—time to finish what we started in Old Rona.'
          );
          pushNotification(
            'ACT V · FINALE',
            'M10: The Roof of Rona',
            'Travel to Apex Tower (145, -133) [E] to confront Bhai Saab on the Helipad.',
            'cyan'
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
  const onVehicleDamageRef = useRef<(amount: number) => void>(() => {});
  const onRowdyAmbushClearedRef = useRef<() => void>(() => {});

  useEffect(() => {
    onReachBeaconRef.current = () => {
      const m = activeMission;
      if (m.type === 'VAN_SALVAGE') {
        soundEngine.playUiClick();
        setVanModalOpen(true);
      } else if (m.type === 'BREACH_AND_CALL' || m.type === 'FUND_PLAN') {
        setPhoneInitialTab(m.type === 'FUND_PLAN' ? 'plan' : 'breach');
        setPhoneOpen(true);
      } else if (m.type === 'SNATCH_MAYOR') {
        if (!mayorCaptured) {
          worldRef.current?.enterInterior('PUMP_HOUSE');
          setLastCheckpoint({
            label: 'Pump House Infiltration',
            interiorId: 'PUMP_HOUSE',
            mayorCaptured: false,
            stfEscapeActive: false,
          });
          pushStoryBeat(
            'RAKA',
            'Mayor Shenoy is inside East Canal Pump House. Three clear ways in—Blackout Breaker, Spoofed Audit Lure, or EMP Intercept.',
            'Watch green guard vision cones on floor & radar. Press [G] for Flash-Canister or [E] for Shock-Baton takedown.',
            'stealth'
          );
          showToast('Entered East Canal Pump House! Pick Route 1 (Breaker), Route 2 (Audit Lure), or Route 3 (EMP).');
        } else {
          setMayorCaptured(false);
          worldRef.current?.setHeat(0);
          completeMission(m);
          worldRef.current?.enterInterior('APEX_FLOOR14');
          setLastCheckpoint({
            label: 'Apex Tower Floor 14',
            interiorId: 'APEX_FLOOR14',
            mayorCaptured: false,
            stfEscapeActive: false,
          });
          pushStoryBeat(
            'RAKA',
            'Shenoy is zip-tied on Floor 14. Coerce him for Emergency Relief Auth #RN-400, then dial Municipal Treasury.',
            'Approach Mayor Shenoy [E] to choose your coercion lever and launch the 3-tranche ₹400-Crore call.',
            'mission'
          );
          setShenoyCoercionOpen(true);
        }
      } else if (m.type === 'RANSOM_BACKSNATCH') {
        if (!stfEscapeActive) {
          worldRef.current?.enterInterior('APEX_FLOOR14');
          startCutscene('B');
        } else {
          setStfEscapeActive(false);
          worldRef.current?.setHeat(0);
          setCampaignState((prev) => ({
            ...prev,
            treasuryAuthUnlocked: true,
            vaultCodeRevealed: true,
          }));
          completeMission(m);
        }
      } else if (m.type === 'SHADY_VAULT') {
        if (!campaignState.vaultOpened) {
          soundEngine.playUiClick();
          setShadyVaultOpen(true);
        } else if (telemetry.rowdiesRemaining > 0) {
          showToast(`Defeat the remaining ${telemetry.rowdiesRemaining} Shady Ward rowdies with [Left-Click] / [J]!`);
        } else {
          completeMission(m);
        }
      } else if (m.type === 'MORAL_CROSSROADS') {
        soundEngine.playUiClick();
        setClinicCrossroadsOpen(true);
      } else if (m.type === 'BRANCH_ACT4') {
        soundEngine.playUiClick();
        if (campaignState.moralBranch === 'thief') {
          setIronThroneOpen(true);
        } else {
          setRobinHoodReliefOpen(true);
        }
      } else if (m.type === 'MIRROR_MISSION') {
        worldRef.current?.enterInterior('MOTHERS_HOUSE');
        showToast('Inside Mother’s House in Old Rona — step beside Amma and press [E] to expose the forged warrant!');
      } else if (m.type === 'HELIPAD_FINALE') {
        soundEngine.playUiClick();
        setHelipadFinaleOpen(true);
      } else if (
        m.type === 'CROSSROADS_PATROL' ||
        m.type === 'BRANCH_DOMINION' ||
        m.type === 'DAM_RIDE_OR_MARKET' ||
        m.type === 'SHELTERS_OR_SHADOW' ||
        m.type === 'SPILLWAY_OR_ACCOUNTS' ||
        m.type === 'GRAND_EPILOGUE'
      ) {
        soundEngine.playMissionChime();
        const isThief = campaignState.moralBranch === 'thief';
        if (m.type === 'SPILLWAY_OR_ACCOUNTS' && !isThief) {
          setCampaignState((prev) => ({ ...prev, damOpened: true }));
          setFloodOn(false);
          setFloodStage(5);
          worldRef.current?.setFlood(false);
          worldRef.current?.setFloodStage(5);
        }
        if (m.type === 'GRAND_EPILOGUE') {
          setCampaignState((prev) => ({
            ...prev,
            damOpened: isThief ? prev.damOpened : true,
            endingVariant: isThief ? 'empty_towers' : 'morning_redemption',
          }));
          if (!isThief) {
            handleToggleDayNight('day');
            setFloodOn(false);
            setFloodStage(0);
            worldRef.current?.setFlood(false);
          }
          completeMission(m);
          pushStoryBeat(
            isThief ? 'RAKA · KING OF RONA' : 'RAKA · THE FLOOD PHANTOM',
            isThief
              ? 'Every vault in RONA answers to our signal now — the Throne of Ashes is ours, and the streets stay open.'
              : 'The spillways are wide open, sunlight is breaking over Old Rona, and the people have their city back.',
            '16-Mission Campaign Complete! Post-Campaign Free Roam unlocked across RONA & Karnataka Countryside.',
            'mission'
          );
          showToast(
            isThief
              ? 'ENDING UNLOCKED: THRONE OF ASHES — Full Post-Campaign Free Roam Active!'
              : 'ENDING UNLOCKED: SUN OVER RONA (ROBIN HOOD) — Full Post-Campaign Free Roam Active!'
          );
        } else {
          completeMission(m);
          pushStoryBeat(
            isThief ? 'SYNDICATE COMMS' : 'DR. KAVYA · OLD RONA',
            isThief
              ? `${m.title.split('/')[1]?.trim() || m.title} locked down. Moving to the next Koramangala takeover sector.`
              : `${m.title.split('/')[0]?.trim() || m.title} secured! Old Rona families are breathing easier tonight.`,
            `Completed ${m.id} (+₹${m.rewardCash.toLocaleString('en-IN')}). Follow the next objective beacon.`,
            'mission'
          );
        }
      }
    };

    onRowdyAmbushClearedRef.current = () => {
      setCampaignState((prev) => ({
        ...prev,
        rowdiesDefeated: true,
        getawayBikeUnlocked: true,
        relationships: {
          ...prev.relationships,
          mani: clampRel(prev.relationships.mani + 6),
        },
      }));
      worldRef.current?.spawnRequestedVehicle('bike');
      const m6 = MISSIONS.find((x) => x.id === 'M06');
      if (m6 && !completedMissions.includes('M06')) {
        if (vaultFirstTryRef.current) {
          setCash((c) => c + 12000);
          setRep((r) => r + 20);
        }
        completeMission(m6);
        pushStoryBeat(
          'RAKA',
          'All four Shady Ward rowdies are down and the crimson Getaway Motorcycle is parked outside!',
          'M07 Active: Ride south-west to Dr. Kavya’s flooded Old Rona clinic (-132, 158) to see what the flood left behind.',
          'mission'
        );
      }
    };

    onInterceptDroneRef.current = () => {
      setCash((c) => c + 25000);
      pushNotification('DRONE HIJACKED', 'Encrypted Ledger Secured', 'Recovered ₹400 Cr flood-drain slush ledger (+₹25,000 bonus).', 'emerald');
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
        setHouseholdCycleReason('Old Rona — Check on Amma, allocate monsoon relief, or inspect the forged Digital Arrest warrant.');
        setHouseholdTriageOpen(true);
      } else if (hotspotId === 'PUMP_TRANSFORMER') {
        soundEngine.playUiClick();
        setSubstationModalOpen(true);
      } else if (hotspotId === 'PUMP_LURE') {
        worldRef.current?.triggerPumpAuditLure();
        pushStoryBeat(
          'MAYOR SHENOY',
          'A Vigilance Inspector is at the east bay?! Guards, watch the turbines—I will handle this quietly!',
          'Route 2 (Spoofed Audit Lure) succeeded! Mayor Shenoy is isolated at the East Loading Dock—approach [E] to secure him.',
          'stealth'
        );
      } else if (hotspotId === 'PUMP_ABDUCT') {
        soundEngine.playStampThud();
        setMayorCaptured(true);
        setLastCheckpoint({
          label: 'Mayor Shenoy Secured — Haul to Apex Floor 14',
          interiorId: 'EXTERIOR',
          mayorCaptured: true,
          stfEscapeActive: false,
        });
        worldRef.current?.exitInterior();
        worldRef.current?.setHeat(3);
        pushStoryBeat(
          'RAKA',
          'EMP popped! Shenoy is in the back of the Flood-Rig—heading north to Apex Tower Floor 14!',
          'Micro-checkpoint saved. Drive Mayor Shenoy to Apex Tower in Koramangala-9 while evading 3-Star STF units.',
          'mission'
        );
        showToast('EMP triggered! Convoy guards stunned & Mayor Shenoy secured — haul him to Apex Tower Floor 14 in Koramangala-9!');
        pushNotification('HEIST PHASE 2', 'Mayor Shenoy Captured', 'Evade 3-Star STF interceptors and drive to Apex Tower Floor 14.', 'amber');
      } else if (hotspotId === 'APEX_TREASURY') {
        if (!rn400Unlocked) {
          setShenoyCoercionOpen(true);
        } else {
          setPhoneInitialTab('line');
          setPhoneOpen(true);
        }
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
        if (activeMission.id === 'M10' || completedMissions.includes('M09')) {
          setHelipadFinaleOpen(true);
        } else if (!mayorDossierUsedRef.current) {
          mayorDossierUsedRef.current = true;
          setCash((c) => c + 8000);
          setRep((r) => r + 15);
          soundEngine.playCashChime();
          pushNotification(
            'CIVIC PLAZA INTEL',
            'Flood Drain Dossier Photographed',
            'Found Mayor Shenoy’s dummy contractor list (+₹8,000 · +15 REP).',
            'amber'
          );
        } else {
          showToast('Mayor Shenoy’s Desk: Complete M09 (The Mirror) to trigger the Act V Apex Helipad Finale.');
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
      }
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
    campaignState.moralBranch,
    campaignState.vaultOpened,
    cash,
    completedMissions,
    completeMission,
    evidenceChips,
    finalizeRepeatableJob,
    handleToggleDayNight,
    mayorCaptured,
    pushNotification,
    pushStoryBeat,
    showToast,
    startCutscene,
    stfEscapeActive,
    telemetry.heat,
    telemetry.rowdiesRemaining,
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
      onVehicleDamage: (amt) => onVehicleDamageRef.current(amt),
      onRowdyAmbushCleared: () => onRowdyAmbushClearedRef.current(),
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
    world.setDrivingSettings(drivingSettings);
    world.syncCampaignWorldVisuals(campaignState);
    if (fundedPlanNodes.includes('rig')) {
      world.unlockFloodRig();
    }
    setRetroStatus(world.getRetroStatus());
    return () => {
      world.dispose();
      worldRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showToast]);

  // Live refresh of retro developer diagnostics only when settings/panel/dev badge is open
  useEffect(() => {
    if (!retroPanelOpen && !unifiedSettingsOpen && !retroConfig.showDevDiagnostics) return;
    setRetroStatus(worldRef.current?.getRetroStatus() ?? null);
    const iv = window.setInterval(() => {
      const next = worldRef.current?.getRetroStatus() ?? null;
      if (next) setRetroStatus(next);
    }, 500);
    return () => window.clearInterval(iv);
  }, [retroPanelOpen, unifiedSettingsOpen, retroConfig.showDevDiagnostics]);

  // Sync mission beacon, campaign world transformations, and dynamic flood state
  useEffect(() => {
    const world = worldRef.current;
    if (!world) return;

    world.setDroneMissionActive(false);

    if (activeMission.flooded && !floodOn && !campaignState.damOpened) {
      setFloodOn(true);
      setRainOn(true);
      world.setFlood(true);
      world.setRain(true);
    }

    if (activeMission.type === 'VAN_SALVAGE') {
      world.setMissionBeacon(CAMPAIGN_COORDS.STALLED_VAN, 'Inspect Stalled Logistics Van [E]', false);
    } else if (activeMission.type === 'SNATCH_MAYOR') {
      if (mayorCaptured) {
        world.setMissionBeacon({ x: 145, z: -133 }, 'Deliver Mayor Shenoy to Apex Tower Floor 14', false);
      } else {
        world.setMissionBeacon({ x: 148, z: 134 }, 'Enter East Canal Pump House & Snatch Mayor Shenoy', false);
      }
    } else if (activeMission.type === 'RANSOM_BACKSNATCH') {
      if (stfEscapeActive) {
        world.setMissionBeacon({ x: -18, z: -18 }, 'Escape STF to Silk Grid Safehouse!', false);
      } else {
        world.setMissionBeacon({ x: 145, z: -133 }, 'Enter Apex Tower Floor 14', false);
      }
    } else if (activeMission.type === 'SHADY_VAULT') {
      world.setMissionBeacon(
        CAMPAIGN_COORDS.SHADY_VAULT_04,
        campaignState.vaultOpened ? 'Defeat Shady Ward Rowdy Ambush!' : 'Crack Shady Ward Vault #04 (#RN-4009) [E]',
        false
      );
    } else if (activeMission.type === 'MORAL_CROSSROADS') {
      world.setMissionBeacon(CAMPAIGN_COORDS.DR_KAVYA_CLINIC, 'Meet Dr. Kavya at Flooded Old Rona Clinic [E]', false);
    } else if (activeMission.type === 'BRANCH_ACT4') {
      if (campaignState.moralBranch === 'thief') {
        world.setMissionBeacon({ x: 145, z: -133 }, 'Iron Throne Syndicate Console (Koramangala-9) [E]', false);
      } else if (!campaignState.pharmaSuppliesPurchased) {
        world.setMissionBeacon(CAMPAIGN_COORDS.PHARMA_DEPOT, 'Buy Medical Crates at Wholesale Pharma Depot [E]', false);
      } else if (campaignState.clinicsRestored === 0) {
        world.setMissionBeacon(CAMPAIGN_COORDS.DR_KAVYA_CLINIC, 'Deliver Medicine to Clinic 1/3 (Dr. Kavya) [E]', false);
      } else if (campaignState.clinicsRestored === 1) {
        world.setMissionBeacon(CAMPAIGN_COORDS.CLINIC_2, 'Deliver Medicine to Clinic 2/3 (West Ward) [E]', false);
      } else if (campaignState.clinicsRestored === 2) {
        world.setMissionBeacon(CAMPAIGN_COORDS.CLINIC_3, 'Deliver Medicine to Clinic 3/3 (Canal Edge) [E]', false);
      } else if (!campaignState.sheltersRestored) {
        world.setMissionBeacon(CAMPAIGN_COORDS.DR_KAVYA_CLINIC, 'Fund Old Rona Relief Shelters & Generators [E]', false);
      } else {
        world.setMissionBeacon(CAMPAIGN_COORDS.FLOOD_DAM, 'Ride South & Open Karnataka Flood Control Dam [E]', false);
      }
    } else if (activeMission.type === 'MIRROR_MISSION') {
      world.setMissionBeacon({ x: -145, z: 138 }, 'Enter Mother’s House in Old Rona [E]', false);
    } else if (activeMission.type === 'HELIPAD_FINALE') {
      world.setMissionBeacon(CAMPAIGN_COORDS.APEX_HELIPAD_ENTRY, 'Confront Bhai Saab on Apex Tower Helipad [E]', false);
    } else {
      world.setMissionBeacon(activeMission.targetPos, activeMission.title, false);
    }
  }, [activeMission, completedMissions, mayorCaptured, stfEscapeActive, floodOn, campaignState]);

  const anyModalOpen =
    flowScreen !== 'GAME' ||
    prologueOpen ||
    householdTriageOpen ||
    substationModalOpen ||
    shenoyCoercionOpen ||
    serverTerminalOpen ||
    vanModalOpen ||
    shadyVaultOpen ||
    clinicCrossroadsOpen ||
    robinHoodReliefOpen ||
    ironThroneOpen ||
    helipadFinaleOpen ||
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
    levelSelectorOpen ||
    unifiedSettingsOpen ||
    weaponWheelOpen ||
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
    setHouseholdTriageOpen(false);
    setSubstationModalOpen(false);
    setShenoyCoercionOpen(false);
    setVanModalOpen(false);
    setShadyVaultOpen(false);
    setClinicCrossroadsOpen(false);
    setRobinHoodReliefOpen(false);
    setIronThroneOpen(false);
    setHelipadFinaleOpen(false);
    setLevelSelectorOpen(false);
    setUnifiedSettingsOpen(false);
    setWeaponWheelOpen(false);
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

      if (e.code === 'F8') {
        e.preventDefault();
        soundEngine.playUiClick();
        if (e.shiftKey) {
          setRetroPanelOpen((v) => !v);
        } else {
          setRetroConfig((prev) => {
            const nextEnabled = !prev.enabled;
            const updated = worldRef.current?.setRetroConfig({ enabled: nextEnabled }) ?? {
              ...prev,
              enabled: nextEnabled,
            };
            setRetroStatus(worldRef.current?.getRetroStatus() ?? null);
            if (nextEnabled) setRetroPanelOpen(true);
            return updated;
          });
        }
      } else if (e.code === hudSettings.controlCenterKey) {
        e.preventDefault();
        soundEngine.playUiClick();
        setHudControlOpen((v) => !v);
      } else if (e.code === 'Escape') {
        closeAllNonBlockingModals();
        setRetroPanelOpen(false);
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
    return () => window.removeEventListener('keydown', onKey);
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

  const handleFundPlanNode = (
    node: RansomPlanNode,
    effectiveCost?: number,
    consumedTokenId?: string
  ) => {
    const costToPay = effectiveCost ?? node.cost;
    if (fundedPlanNodes.includes(node.id) || cash < costToPay) return;
    setCash((c) => c - costToPay);
    if (consumedTokenId) {
      setDiscountTokens((prev) =>
        prev.map((t) => (t.id === consumedTokenId ? { ...t, used: true } : t))
      );
    }
    const nextNodes = [...fundedPlanNodes, node.id];
    setFundedPlanNodes(nextNodes);
    logTelemetry({ event: 'PLAN_NODE_FUNDED', detail: `${node.id} cost=${costToPay}` });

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
      if (activeMission.id === 'M03' || activeMission.id === 'M02') {
        const m3 = MISSIONS.find((x) => x.id === 'M03');
        setCompletedMissions((prev) => Array.from(new Set([...prev, 'M02', 'M03'])));
        if (m3) {
          completeMission(m3);
        } else {
          setActiveMissionIdx(3);
        }
        pushStoryBeat(
          'BHAI SAAB',
          'All four heist assets are online and the cloudburst just hit Dockside. Move on East Canal Pump House.',
          'M04 Unlocked: Drive your Flood-Spec Rig to East Canal Pump House (148, 134) to intercept Mayor Shenoy.',
          'mission'
        );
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
    alignmentDelta?: number;
    moralInjuryDelta?: number;
    rewardBundle?: VariableRewardBundle;
  }) => {
    setLedger((prev) => [res.entry, ...prev]);
    setCash((c) => c + res.cashDelta);
    setRep((r) => r + res.repDelta);
    if (res.alignmentDelta) {
      recordMoralChoice(
        `The Line: ${res.entry.markName}`,
        res.entry.outcome === 'SPARED'
          ? 'Spared Sympathetic Civilian'
          : res.entry.moralCategory === 'corrupt'
            ? 'Drained Corrupt Profiteer'
            : 'Drained Sympathetic Civilian',
        res.alignmentDelta,
        activeMission.code
      );
    }
    if (res.moralInjuryDelta) {
      setMoralInjury((m) => Math.max(0, Math.min(100, m + res.moralInjuryDelta!)));
    }
    if (res.rewardBundle) {
      applyVariableReward(res.rewardBundle);
    }
    if (res.heatDelta > 0) {
      worldRef.current?.setHeat(telemetry.heat + res.heatDelta);
    }

    const nextTrace = Math.min(100, trace + res.traceDelta);
    setTrace(nextTrace);

    if (activeMission.id === 'M02') {
      completeMission(activeMission);
      setHouseholdCycleReason('End of Act I — Old Rona floodwaters are rising at Amma’s flat.');
      setHouseholdTriageOpen(true);
    } else if (nextTrace >= 100) {
      setPhoneOpen(false);
      setFreezeOpen(true);
    }
  };

  const handleHouseholdAllocate = (choice: 'meds' | 'tarps' | 'gear' | 'skip') => {
    if (choice === 'meds') {
      if (cash < 8000) return;
      setCash((c) => c - 8000);
      setHousehold((h) => ({
        ...h,
        ammaHealth: Math.min(100, h.ammaHealth + 25),
        ammaTrust: Math.min(100, h.ammaTrust + 15),
        cyclesNeglected: 0,
      }));
      recordMoralChoice('Old Rona Household Triage', 'Bought Amma’s Asthma Inhalers (₹8,000)', +10, 'Amma Health +25% & Trust +15%');
      pushStoryBeat(
        'AMMA',
        'Thank you, Raka beta. My breathing is steady again—just promise me you are not hurting ordinary families.',
        'Amma’s Health +25% & Trust +15% (+10 Robin Hood). Keeping Amma safe steadies your composure.',
        'triage'
      );
      soundEngine.playCashChime();
    } else if (choice === 'tarps') {
      if (cash < 12000) return;
      setCash((c) => c - 12000);
      setHousehold((h) => ({
        ...h,
        oldRonaRelief: Math.min(100, h.oldRonaRelief + 25),
        ammaTrust: Math.min(100, h.ammaTrust + 12),
        cyclesNeglected: 0,
      }));
      setDistrictTrust((t) => Math.min(100, t + 12));
      recordMoralChoice('Old Rona Household Triage', 'Installed Waterproof Tarps & Pump Fuel (₹12,000)', +14, 'Old Rona Relief +25%');
      pushStoryBeat(
        'AMMA',
        'The neighbors helped lash the tarps before the next squall. Everyone in Old Rona remembers who showed up.',
        'Old Rona Relief +25% & Ward Trust +12% (+14 Robin Hood). Street Solidarity grows across Old Rona.',
        'triage'
      );
      soundEngine.playCashChime();
    } else if (choice === 'gear') {
      if (cash < 15000) return;
      setCash((c) => c - 15000);
      setRep((r) => r + 15);
      setHousehold((h) => ({
        ...h,
        ammaHealth: Math.max(15, h.ammaHealth - 12),
        ammaTrust: Math.max(10, h.ammaTrust - 14),
        oldRonaRelief: Math.max(10, h.oldRonaRelief - 8),
        heistGearTier: Math.min(3, h.heistGearTier + 1),
        cyclesNeglected: h.cyclesNeglected + 1,
      }));
      recordMoralChoice('Old Rona Household Triage', 'Upgraded Personal Heist Gear Instead (₹15,000)', -8, 'Heist Gear upgraded; Amma neglected');
      pushStoryBeat(
        'AMMA',
        'I heard the roof leak again while you were out buying hardware... we are still waiting on the clinic.',
        'Personal Heist Gear upgraded (+15 Rep, -8 Selfish Thief), but Amma’s Health and Old Rona Relief declined.',
        'morality'
      );
      soundEngine.playAlarm();
    } else {
      setHousehold((h) => ({
        ...h,
        ammaHealth: Math.max(20, h.ammaHealth - 10),
        ammaTrust: Math.max(15, h.ammaTrust - 8),
        oldRonaRelief: Math.max(10, h.oldRonaRelief - 6),
        cyclesNeglected: h.cyclesNeglected + 1,
      }));
      recordMoralChoice('Old Rona Household Triage', 'Held All Cash for Operations', -8, 'Household neglected this monsoon cycle');
      pushStoryBeat(
        'RAKA',
        'Not tonight, Amma. I need every rupee liquid until the ₹400-Crore vault cracks open.',
        'Neglecting household triage degrades Amma’s health and Old Rona relief across monsoon cycles (-8 Selfish Thief).',
        'triage'
      );
    }
    setHouseholdTriageOpen(false);
  };

  const handlePrologueComplete = (payload: PrologueCompletionPayload) => {
    setPrologueCompleted(true);
    setIntroPlayed(true);
    setPrologueOpen(false);
    setStartingCreed(payload.creed);
    setAlignment((prev) => clampAlignment(prev + payload.alignmentDelta));
    if (payload.cashDelta !== 0) setCash((c) => Math.max(0, c + payload.cashDelta));
    if (payload.traceDelta !== 0) setTrace((t) => Math.max(0, Math.min(100, t + payload.traceDelta)));
    if (payload.choices.length > 0) {
      setMoralChoices((prev) => [...payload.choices, ...prev].slice(0, 30));
    }
    worldRef.current?.enterInterior('SAFEHOUSE');
    pushStoryBeat(
      'RAKA',
      payload.creed === 'flood_rebel'
        ? 'The Flood Rebel vow is set. Drain the corrupt profiteers, keep Old Rona breathing, and break Shenoy’s vault.'
        : 'The Apex Hustler vow is set. Every rupee is leverage—nobody climbs out of flooded RONA on charity.',
      'Prologue complete! Use your Safehouse Desk [E] or press [Tab] for your Burner Cyber-Deck.',
      'morality'
    );
    showToast(
      payload.creed === 'flood_rebel'
        ? 'Creed Locked: THE FLOOD REBEL (Robin Hood Path) · Press [Tab] for Burner!'
        : 'Creed Locked: THE APEX HUSTLER (Selfish Thief Path) · Press [Tab] for Burner!'
    );
  };

  const handleBribeStf = useCallback(() => {
    if (cash < 10000 || telemetry.heat <= 0) return;
    setCash((c) => c - 10000);
    worldRef.current?.setHeat(0);
    soundEngine.playCashChime();
    recordMoralChoice('Black-Market Overclock', 'Paid ₹10,000 Instant STF Dispatcher Bribe', -5, 'Street');
    pushStoryBeat(
      'STF DISPATCHER',
      'Transfer confirmed, Ghost. Pulling interceptors off your sector grid right now.',
      'Selfish Thief Perk used: ₹10,000 cleared all STF Wanted stars immediately.',
      'morality'
    );
    showToast('STF Dispatcher bribed (₹10,000) — Wanted Level cleared instantly!');
  }, [cash, pushStoryBeat, recordMoralChoice, showToast, telemetry.heat]);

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
    setAlignment(INITIAL_ALIGNMENT);
    setStartingCreed(null);
    setMoralInjury(0);
    setHousehold(INITIAL_HOUSEHOLD_STATE);
    setDiscountTokens([]);
    setTacticalIntelCards([]);
    setStoryBacklog([]);
    setMoralChoices([]);
    setPrologueCompleted(false);
    setSubstationChoice(null);
    setServerTerminalChoice(null);
    setRn400Unlocked(false);
    setCampaignState({
      ...INITIAL_CAMPAIGN_STATE,
      relationships: { ...INITIAL_CAMPAIGN_STATE.relationships },
    });
    setLastCheckpoint(null);
    worldRef.current?.setHeat(0);
    worldRef.current?.setCustomWaypoint(null);
    worldRef.current?.setJobMarker(null);
    worldRef.current?.setFloodStage(0);
    worldRef.current?.setAlignmentTheme(INITIAL_ALIGNMENT);
    worldRef.current?.syncCampaignWorldVisuals(INITIAL_CAMPAIGN_STATE);
    worldRef.current?.applyVehicleMods(DEFAULT_VEHICLE_MODS);
    worldRef.current?.enterInterior('SAFEHOUSE');
    setPrologueOpen(true);
    showToast('Campaign reset to Day 1 — launching 2D Flood Crisis Prologue.');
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
      campaignBranch: campaignState.moralBranch,
      endingVariant: campaignState.endingVariant,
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

  const selectMissionAndJump = (idx: number, branchOverride?: 'robin_hood' | 'thief') => {
    const safeIdx = Math.max(0, Math.min(MISSIONS.length - 1, idx));
    const m = MISSIONS[safeIdx];
    closeAllNonBlockingModals();
    setActiveCutscene(null);
    setPrologueOpen(false);
    setActiveMissionIdx(safeIdx);
    worldRef.current?.setCustomWaypoint(null);

    if (m.flooded && !campaignState.damOpened) {
      setFloodOn(true);
      setRainOn(true);
      worldRef.current?.setFlood(true);
      worldRef.current?.setRain(true);
    }

    if (m.id === 'M01') {
      worldRef.current?.teleportNear(CAMPAIGN_COORDS.STALLED_VAN.x + 8, CAMPAIGN_COORDS.STALLED_VAN.z - 8);
      showToast('M01: Approach the stalled Logistics Van in Old Rona and press [E].');
    } else if (m.id === 'M02') {
      worldRef.current?.enterInterior('SAFEHOUSE');
      setPhoneInitialTab('breach');
      setPhoneOpen(true);
    } else if (m.id === 'M03') {
      setCash((c) => Math.max(c, 225000));
      worldRef.current?.enterInterior('SAFEHOUSE');
      setPhoneInitialTab('plan');
      setPhoneOpen(true);
      showToast('M03: Fund the Ransom Blueprint & Flood Rig in the Plan tab (playtest funds topped up).');
    } else if (m.id === 'M04') {
      setMayorCaptured(false);
      worldRef.current?.unlockFloodRig();
      setFundedPlanNodes(RANSOM_PLAN_NODES.map((n) => n.id));
      worldRef.current?.teleportNear(-12, -8);
      showToast('M04: Flood-Spec Heavy Rig parked beside you [F]! Drive to East Canal Pump House (148, 134).');
    } else if (m.id === 'M05') {
      setFundedPlanNodes(RANSOM_PLAN_NODES.map((n) => n.id));
      setStfEscapeActive(false);
      worldRef.current?.enterInterior('APEX_FLOOR14');
      startCutscene('B');
    } else if (m.id === 'M06') {
      setCampaignState((prev) => ({
        ...prev,
        vaultCodeRevealed: true,
        vaultOpened: false,
      }));
      worldRef.current?.teleportNear(CAMPAIGN_COORDS.SHADY_VAULT_04.x - 10, CAMPAIGN_COORDS.SHADY_VAULT_04.z - 10);
      showToast('M06: Approach Shady Ward Warehouse #04 [E] and enter physical passcode #RN-4009!');
    } else if (m.id === 'M07') {
      worldRef.current?.teleportNear(CAMPAIGN_COORDS.DR_KAVYA_CLINIC.x + 8, CAMPAIGN_COORDS.DR_KAVYA_CLINIC.z - 10);
      showToast('M07: Step up to Dr. Kavya’s Flooded Clinic [E] to make your defining Act III choice.');
    } else if (m.id === 'M08') {
      const targetBranch = branchOverride ?? (campaignState.moralBranch === 'thief' ? 'thief' : 'robin_hood');
      setCash((c) => Math.max(c, 160000));
      if (targetBranch === 'thief') {
        setCampaignState((prev) => ({ ...prev, moralBranch: 'thief' }));
        worldRef.current?.teleportNear(140, -124);
        setIronThroneOpen(true);
      } else {
        setCampaignState((prev) => ({ ...prev, moralBranch: 'robin_hood' }));
        worldRef.current?.teleportNear(CAMPAIGN_COORDS.PHARMA_DEPOT.x - 10, CAMPAIGN_COORDS.PHARMA_DEPOT.z - 8);
        setRobinHoodReliefOpen(true);
      }
    } else if (m.id === 'M09') {
      worldRef.current?.enterInterior('MOTHERS_HOUSE');
      showToast('M09 The Mirror: Step beside Amma [E] inside Mother’s House to expose the forged Digital Arrest warrant!');
    } else if (m.id === 'M10') {
      worldRef.current?.teleportNear(CAMPAIGN_COORDS.APEX_HELIPAD_ENTRY.x - 8, CAMPAIGN_COORDS.APEX_HELIPAD_ENTRY.z + 10);
      setHelipadFinaleOpen(true);
    } else {
      worldRef.current?.teleportNear(m.targetPos.x - 10, m.targetPos.z - 10);
      showToast(`${m.id} · ${m.title}: Approach the mission beacon and press [E].`);
    }
  };

  const handleSkipCurrentLevel = () => {
    soundEngine.playUiClick();
    const current = MISSIONS[Math.min(activeMissionIdx, MISSIONS.length - 1)];

    // Satisfy progression prerequisites cleanly before moving forward
    if (current.id === 'M01') {
      setCampaignState((prev) => ({
        ...prev,
        vanBatteryChoice: prev.vanBatteryChoice ?? 'needed_only',
      }));
    } else if (current.id === 'M03') {
      setFundedPlanNodes(RANSOM_PLAN_NODES.map((n) => n.id));
      worldRef.current?.unlockFloodRig();
    } else if (current.id === 'M05') {
      setRn400Unlocked(true);
      setCampaignState((prev) => ({
        ...prev,
        treasuryAuthUnlocked: true,
        vaultCodeRevealed: true,
      }));
    } else if (current.id === 'M06') {
      setCampaignState((prev) => ({
        ...prev,
        vaultCodeRevealed: true,
        vaultOpened: true,
        physicalAssetsCollected: true,
        rowdiesDefeated: true,
        getawayBikeUnlocked: true,
      }));
    } else if (current.id === 'M07') {
      setCampaignState((prev) => ({
        ...prev,
        moralBranch: prev.moralBranch === 'undecided' ? 'robin_hood' : prev.moralBranch,
      }));
    }

    if (!completedMissions.includes(current.id)) {
      completeMission(current);
    }

    if (activeMissionIdx >= MISSIONS.length - 1) {
      selectMissionAndJump(MISSIONS.length - 1);
      return;
    }

    const nextIdx = activeMissionIdx + 1;
    selectMissionAndJump(nextIdx);
  };

  const handleJumpToDamDemo = () => {
    soundEngine.playUiClick();
    closeAllNonBlockingModals();
    setActiveCutscene(null);
    setActiveMissionIdx(7); // M08
    setCampaignState((prev) => ({
      ...prev,
      moralBranch: 'robin_hood',
      pharmaSuppliesPurchased: true,
      clinicsRestored: 3,
      sheltersRestored: true,
      damOpened: false,
    }));
    setFloodOn(true);
    setRainOn(true);
    worldRef.current?.setFlood(true);
    worldRef.current?.setRain(true);
    worldRef.current?.teleportNear(CAMPAIGN_COORDS.FLOOD_DAM.x + 12, CAMPAIGN_COORDS.FLOOD_DAM.z - 22);
    showToast('Karnataka Countryside — Flood Control Dam ahead! Walk up and press [E] to pull the emergency sluice lever.');
  };

  const handleUpdateRetroConfig = useCallback((patch: Partial<RetroPixelConfig>) => {
    const updated = worldRef.current?.setRetroConfig(patch) ?? { ...retroConfig, ...patch };
    setRetroConfig(updated);
    setRetroStatus(worldRef.current?.getRetroStatus() ?? null);
  }, [retroConfig]);

  const handleResetRetroConfig = useCallback(() => {
    const updated = worldRef.current?.setRetroConfig({
      ...DEFAULT_RETRO_CONFIG,
      enabled: retroConfig.enabled,
    }) ?? { ...DEFAULT_RETRO_CONFIG, enabled: retroConfig.enabled };
    setRetroConfig(updated);
    setRetroStatus(worldRef.current?.getRetroStatus() ?? null);
    showToast('Retro Fake-2D tuning reset to defaults (270p Isometric, cool violet shadows).');
  }, [retroConfig.enabled, showToast]);

  const handleUpdateDrivingSettings = useCallback((patch: Partial<DrivingAssistSettings>) => {
    setDrivingSettings((prev) => {
      const next = sanitizeDrivingSettings({ ...prev, ...patch });
      saveDrivingSettings(next);
      worldRef.current?.setDrivingSettings(next);
      return next;
    });
  }, []);

  const handleResetDrivingSettings = useCallback(() => {
    const next = sanitizeDrivingSettings(DEFAULT_DRIVING_SETTINGS);
    saveDrivingSettings(next);
    setDrivingSettings(next);
    worldRef.current?.setDrivingSettings(next);
    showToast('Driving assist & camera settings reset to defaults.');
  }, [showToast]);

  const enterGameFromSplash = () => {
    setFlowScreen('GAME');
    if (!prologueCompleted) {
      setPrologueOpen(true);
    } else if (!introPlayed) {
      startCutscene('INTRO');
    }
  };

  // Concise natural-language objective + persistent Top-Left NEXT directive with distance & compass bearing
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

    const bearing =
      telemetry.beaconPos && telemetry.interiorId === 'EXTERIOR'
        ? getCompassBearing(telemetry.beaconPos.x - telemetry.x, telemetry.beaconPos.z - telemetry.z)
        : '';

    const nextSuffix = distLabel ? ` (${distLabel}${bearing ? ` ${bearing}` : ''})` : '';

    if (activeJob) {
      return {
        eyebrow: `${activeJob.job.district} · Active Contract`,
        sentence:
          activeJob.phase === 'pickup'
            ? `Pick up cargo for ${activeJob.job.title}`
            : activeJob.job.objectivePrompt,
        nextLine: `NEXT: ${activeJob.phase === 'pickup' ? 'Pick up cargo' : activeJob.job.title} → ${activeJob.job.district}${nextSuffix}`,
        distance: distLabel,
        timerSec: Math.ceil(activeJob.timeRemainingSec),
        rewardCash: activeJob.job.rewardCash,
      };
    }

    if (telemetry.customWaypoint) {
      return {
        eyebrow: 'Pinned Route',
        sentence: `Head to ${telemetry.customWaypoint.label}`,
        nextLine: `NEXT: Follow Pin → ${telemetry.customWaypoint.label}${nextSuffix}`,
        distance: distLabel,
        timerSec: null as number | null,
        rewardCash: null as number | null,
      };
    }

    if (activeMission.id === 'M01') {
      return {
        eyebrow: activeMission.actTitle,
        sentence: 'Inspect the stalled Logistics Van in Old Rona flood alley [E]',
        nextLine: `NEXT: Salvage Medical Batteries → Old Rona Van${nextSuffix}`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M02') {
      return {
        eyebrow: activeMission.actTitle,
        sentence:
          unlockedMarkIds.length === 0
            ? 'Decrypt the RonaMed dark-web leak dossier on your Burner [Tab]'
            : 'Dial Rohan Kulkarni on The Line to log your first Ledger entry',
        nextLine: `NEXT: ${unlockedMarkIds.length === 0 ? 'Decrypt Breach' : 'Dial Rohan on The Line'} → Silk Grid Safehouse${nextSuffix}`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M03') {
      return {
        eyebrow: activeMission.actTitle,
        sentence: `Fund Monsoon Heist assets (${fundedPlanNodes.length}/4 ready)`,
        nextLine: `NEXT: Fund Heist Assets (${fundedPlanNodes.length}/4) → Safehouse Ops Board${nextSuffix}`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M04') {
      return {
        eyebrow: mayorCaptured ? 'Act II · Koramangala-9' : 'Act II · Dockside',
        sentence: mayorCaptured
          ? 'Deliver Mayor Shenoy to Apex Tower Floor 14'
          : 'Ambush Mayor Shenoy at East Canal Pump House',
        nextLine: mayorCaptured
          ? `NEXT: Haul Mayor Shenoy → Apex Tower Floor 14${nextSuffix}`
          : `NEXT: Ambush Convoy → East Canal Pump House${nextSuffix}`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M05') {
      return {
        eyebrow: stfEscapeActive ? 'Act II · STF Pursuit' : 'Act II · Apex Floor 14',
        sentence: stfEscapeActive
          ? 'Escape STF interceptors to Silk Grid Safehouse'
          : 'Coerce Shenoy (#RN-400) & run the ₹400-Cr Treasury Call',
        nextLine: stfEscapeActive
          ? `NEXT: Escape 5-Star STF → Silk Grid Safehouse${nextSuffix}`
          : `NEXT: Execute ₹400-Cr Call (#RN-400) → Apex Floor 14${nextSuffix}`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M06') {
      return {
        eyebrow: activeMission.actTitle,
        sentence:
          telemetry.rowdiesRemaining > 0
            ? `Defeat Shady Ward Rowdy Ambush (${telemetry.rowdiesRemaining} left) [Click / J]`
            : 'Crack Shady Ward Vault #04 keypad using code #RN-4009 [E]',
        nextLine:
          telemetry.rowdiesRemaining > 0
            ? `NEXT: Defeat ${telemetry.rowdiesRemaining} Rowdies → Shady Ward Courtyard`
            : `NEXT: Enter Vault Code #RN-4009 → Shady Ward Vault #04${nextSuffix}`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M07') {
      return {
        eyebrow: activeMission.actTitle,
        sentence: 'Ride to Dr. Kavya’s flooded Old Rona clinic & lock your moral path [E]',
        nextLine: `NEXT: Meet Dr. Kavya → Old Rona Clinic${nextSuffix}`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M08') {
      if (campaignState.moralBranch === 'thief') {
        return {
          eyebrow: 'Act IV · Iron Throne (Thief)',
          sentence: 'Acquire Penthouse, Armored Fleet & seize Rival Syndicate routes [E]',
          nextLine: `NEXT: Syndicate Takeover → Koramangala-9${nextSuffix}`,
          distance: distLabel,
          timerSec: null,
          rewardCash: activeMission.rewardCash,
        };
      }
      const action = !campaignState.pharmaSuppliesPurchased
        ? 'Buy Medicine Crates'
        : campaignState.clinicsRestored < 3
          ? `Restore Clinic ${campaignState.clinicsRestored + 1}/3`
          : !campaignState.sheltersRestored
            ? 'Fund Old Rona Shelters'
            : 'Open Flood Control Dam';
      const loc = !campaignState.pharmaSuppliesPurchased
        ? 'Wholesale Pharma Depot'
        : campaignState.clinicsRestored < 3
          ? 'Old Rona Clinics'
          : !campaignState.sheltersRestored
            ? 'Old Rona Relief Camp'
            : 'Karnataka Flood Dam';
      return {
        eyebrow: 'Act IV · The Flood Phantom (Robin Hood)',
        sentence: `${action} — ${loc}`,
        nextLine: `NEXT: ${action} → ${loc}${nextSuffix}`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    if (activeMission.id === 'M09') {
      return {
        eyebrow: activeMission.actTitle,
        sentence: 'Race to Mother’s House in Old Rona & break the Digital Arrest scam [E]',
        nextLine: `NEXT: Save Amma (1930 Protocol) → Mother’s House${nextSuffix}`,
        distance: distLabel,
        timerSec: null,
        rewardCash: activeMission.rewardCash,
      };
    }
    return {
      eyebrow: activeMission.actTitle,
      sentence: 'Confront Bhai Saab on Apex Tower Helipad & seal Rona’s fate [E]',
      nextLine: `NEXT: Confront Bhai Saab → Apex Tower Helipad${nextSuffix}`,
      distance: distLabel,
      timerSec: null,
      rewardCash: activeMission.rewardCash,
    };
  }, [
    activeJob,
    activeMission,
    campaignState.clinicsRestored,
    campaignState.moralBranch,
    campaignState.pharmaSuppliesPurchased,
    campaignState.sheltersRestored,
    fundedPlanNodes.length,
    mayorCaptured,
    stfEscapeActive,
    telemetry.beaconPos,
    telemetry.customWaypoint,
    telemetry.distanceToBeacon,
    telemetry.distanceToJob,
    telemetry.interiorId,
    telemetry.rowdiesRemaining,
    telemetry.x,
    telemetry.z,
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
    activeMission.id === 'M05' || fundedPlanNodes.includes('keys') || completedMissions.includes('M04');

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

  const alignmentTier = getAlignmentTier(alignment);
  const alignmentPerks = getAlignmentPerks(alignment);
  const showNormalHud = flowScreen === 'GAME' && !prologueOpen && !activeCutscene && !isArrested && !hudHidden;
  const anyPlayerChip =
    hudSettings.playerInfo.district ||
    hudSettings.playerInfo.cash ||
    hudSettings.playerInfo.wanted ||
    hudSettings.playerInfo.trace ||
    hudSettings.playerInfo.reputation ||
    hudSettings.playerInfo.alignment;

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
      style={{
        ...rootGlassStyle,
        ...(retroConfig.enabled && retroConfig.pixelateHud ? { imageRendering: 'pixelated' as const } : {}),
      }}
      className={`relative w-screen h-screen overflow-hidden bg-[#0b0816] text-white ${
        timeMode === 'day' ? 'hud-day-mode' : ''
      } hud-no-refract`}
    >
      {/* Isolated Three.js RONA WebGL Mount */}
      <div
        ref={canvasMountRef}
        style={retroConfig.enabled ? { imageRendering: 'pixelated' } : undefined}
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
                <div className="flex items-center gap-0.5 shrink-0" title={`Wanted level ${telemetry.heat}/6`}>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <Star
                      key={n}
                      className={`w-3.5 h-3.5 transition-all ${
                        n <= telemetry.heat
                          ? n >= 5
                            ? 'fill-[#ff3b5c] text-[#ff3b5c]'
                            : 'fill-[#ffd23f] text-[#ffd23f]'
                          : 'text-white/25'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            {/* Active Weapon & Ammo Chip — Hidden while driving to keep road HUD uncluttered */}
            {!telemetry.inVehicle && (
              <>
                <span className="w-px h-3.5 bg-white/20 shrink-0" />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setWeaponWheelOpen(true);
                  }}
                  className="pointer-events-auto inline-flex items-center gap-1.5 border border-[#09070f] bg-[#241c42] hover:bg-[#ffd23f] hover:text-[#09070f] px-2 py-0.5 text-[11px] font-bold uppercase text-[#ffd23f] transition-none"
                  title="Open Weapon Wheel & Black-Market Arms Shop (1-6 switch · R reload)"
                >
                  <Crosshair className="w-3 h-3" />
                  <span>{WEAPON_BY_ID[telemetry.weaponInventory.activeId]?.shortName ?? 'BATON'}</span>
                  {WEAPON_BY_ID[telemetry.weaponInventory.activeId]?.category !== 'melee' && (
                    <span className="text-[10px] font-mono text-[#2ce8f5]">
                      {telemetry.weaponInventory.reloading
                        ? 'RLD'
                        : `${telemetry.weaponInventory.ammo[telemetry.weaponInventory.activeId]?.mag ?? 0}/${
                            telemetry.weaponInventory.ammo[telemetry.weaponInventory.activeId]?.reserve ?? 0
                          }`}
                    </span>
                  )}
                </button>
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

            {/* Compact Grey Morality Alignment Indicator (Icon + Text Label, never color-only) */}
            {hudSettings.playerInfo.alignment && (
              <>
                <span className="w-px h-3.5 bg-white/20 shrink-0 hidden md:block" />
                <div
                  className="hidden md:flex items-center gap-1.5 text-[12px] font-medium tabular-nums"
                  title={`${alignmentPerks.label}: ${alignmentPerks.perkSummary}`}
                >
                  {alignmentTier === 'robin_hood' ? (
                    <Scale className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  ) : alignmentTier === 'thief' ? (
                    <Flame className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  )}
                  <span
                    className={
                      alignmentTier === 'robin_hood'
                        ? 'text-amber-200'
                        : alignmentTier === 'thief'
                          ? 'text-rose-200'
                          : 'text-cyan-100'
                    }
                  >
                    {alignmentTier === 'robin_hood'
                      ? `Robin Hood +${alignment}`
                      : alignmentTier === 'thief'
                        ? `Thief ${alignment}`
                        : `Survivor ${alignment >= 0 ? `+${alignment}` : alignment}`}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Minimal Health + Armor Bar Strip */}
          {hudSettings.playerInfo.health && (
            <div className="inline-flex items-center gap-2.5 border-2 border-[#09070f] bg-[#161129] px-2.5 py-1 shadow-[3px_3px_0_#09070f] text-[10px] font-bold uppercase text-[#f7f4ff]">
              <div className="flex items-center gap-1.5">
                <span className="text-[#ff3b5c]">HP</span>
                <div className="w-20 h-2 border border-[#09070f] bg-[#0b0816]">
                  <div
                    className="h-full bg-[#ff3b5c]"
                    style={{ width: `${Math.max(0, Math.min(100, telemetry.playerHealth))}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#2ce8f5]">ARM</span>
                <div className="w-16 h-2 border border-[#09070f] bg-[#0b0816]">
                  <div
                    className="h-full bg-[#2ce8f5]"
                    style={{ width: `${Math.max(0, Math.min(100, telemetry.weaponInventory.armor))}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Single Compact Top-Left Objective Strip (Consolidated — no duplicate floating card) */}
          {hudSettings.missionInfo.objective && (
            <div className="pointer-events-auto inline-flex items-center gap-2 border-2 border-[#09070f] bg-[#ffd23f]/95 px-2.5 py-1 text-[11px] font-bold text-[#09070f] shadow-[3px_3px_0_#09070f] max-w-[min(480px,calc(100vw-48px))]">
              <span className="truncate uppercase tracking-wide">{floatingObjective.nextLine}</span>
              {hudSettings.missionInfo.timer && floatingObjective.timerSec !== null && (
                <span className="shrink-0 border border-[#09070f] bg-[#161129] px-1.5 py-0.5 text-[10px] font-mono text-[#ffd23f] tabular-nums">
                  {floatingObjective.timerSec}s
                </span>
              )}
              {activeMission.id === 'M08' && (
                <button
                  type="button"
                  onClick={() =>
                    campaignState.moralBranch === 'thief'
                      ? setIronThroneOpen(true)
                      : setRobinHoodReliefOpen(true)
                  }
                  className="shrink-0 border-2 border-[#09070f] bg-[#2ce8f5] px-2 py-0.5 text-[10px] font-bold text-[#09070f] hover:bg-[#7bf3fb]"
                >
                  OPEN OPS
                </button>
              )}
              {telemetry.rowdiesRemaining > 0 && (
                <span className="shrink-0 border-2 border-[#09070f] bg-[#ff3b5c] px-2 py-0.5 text-[10px] font-bold text-white">
                  {telemetry.rowdiesRemaining} HOSTILES
                </span>
              )}
            </div>
          )}

          {hudSettings.notifications.emergencyWarnings && telemetry.floodStage >= 2 && (
            <div className="inline-flex items-center gap-1.5 border-2 border-[#09070f] bg-[#161129] px-2.5 py-1 text-[10.5px] font-bold text-[#2ce8f5] shadow-[3px_3px_0_#09070f]">
              <Waves className="w-3.5 h-3.5" />
              <span>
                FLOOD STG {telemetry.floodStage}: {telemetry.floodStageLabel}
              </span>
              {telemetry.floodDepthM > 0.1 && (
                <span className="text-[#ffd23f] tabular-nums">({telemetry.floodDepthM.toFixed(1)}m)</span>
              )}
            </div>
          )}

          {hudSettings.notifications.policeScanner && telemetry.heat > 0 && (
            <div className="inline-flex items-center gap-2 border-2 border-[#09070f] bg-[#2c0d1f] px-2.5 py-1 text-[10.5px] font-bold text-[#ffd23f] shadow-[3px_3px_0_#09070f]">
              <Shield className="w-3.5 h-3.5 text-[#ff3b5c]" />
              <span>
                STF {telemetry.heat}★: {telemetry.policeEvading ? `EVADING ${telemetry.evadeTimerSec}s` : `${Math.round(telemetry.closestPoliceDist)}m`}
              </span>
            </div>
          )}
        </div>
      )}

      {/* 2. TOP-CENTER — Clean Consolidated Bar: 1-Click 2.5D/3D Toggle + ONE Unified Settings Button */}
      {showNormalHud && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
          {/* 1-Click 2.5D PIXEL <-> ORIGINAL 3D Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              const nextEnabled = !retroConfig.enabled;
              handleUpdateRetroConfig({ enabled: nextEnabled });
              showToast(
                nextEnabled
                  ? `2.5D RETRO PIXEL WORLD ON (${retroConfig.targetHeight}p)`
                  : 'ORIGINAL 3D RENDERING MODE ACTIVE'
              );
            }}
            className={`border-2 border-[#09070f] h-[36px] px-3 flex items-center gap-1.5 text-[11px] font-bold uppercase shadow-[4px_4px_0_#09070f] whitespace-nowrap transition-none ${
              retroConfig.enabled
                ? 'bg-[#ffd23f] text-[#09070f] hover:bg-[#ffe176]'
                : 'bg-[#2ce8f5] text-[#09070f] hover:bg-[#7bf3fb]'
            }`}
            title="Switch instantly between 2.5D Retro Pixel World and Original 3D (F8)"
            aria-label="Toggle 2.5D Retro Pixel and Original 3D"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>{retroConfig.enabled ? `2.5D ${retroConfig.targetHeight}p` : '3D MODE'}</span>
          </button>

          {/* ONE Consolidated Settings Button (Display, Visual, Map, HUD, Performance, Levels) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setUnifiedSettingsOpen((v) => !v);
            }}
            className={`border-2 border-[#09070f] h-[36px] px-3.5 flex items-center gap-1.5 text-[11px] font-bold uppercase shadow-[4px_4px_0_#09070f] whitespace-nowrap transition-none ${
              unifiedSettingsOpen
                ? 'bg-[#ff4fd8] text-[#09070f]'
                : 'bg-[#161129] text-[#f7f4ff] hover:bg-[#241c42]'
            }`}
            title="Open Unified Settings (Display, Visual, Map, HUD, Performance & Levels)"
            aria-label="Open Settings"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>SETTINGS</span>
          </button>
        </div>
      )}

      {/* Crisp Retro Hit-Marker Crosshair Pulse when Firearm Hits */}
      {showNormalHud && telemetry.hitMarkerActive && (
        <div className="fixed inset-0 z-30 pointer-events-none flex items-center justify-center">
          <div className="w-7 h-7 border-2 border-[#ff3b5c] rotate-45 shadow-[0_0_0_2px_#09070f]" />
        </div>
      )}

      {/* Optional Hidden-By-Default Developer Diagnostics Strip */}
      {retroConfig.showDevDiagnostics && retroStatus && (
        <div className="fixed top-16 right-4 z-30 pointer-events-none border-2 border-[#09070f] bg-[#120e24] px-2.5 py-1.5 shadow-[4px_4px_0_#09070f] text-[10px] font-bold text-[#f7f4ff] uppercase space-y-0.5">
          <div className="text-[#ffd23f]">{retroStatus.fps} FPS · {retroStatus.frameTimeMs.toFixed(1)}ms</div>
          <div className="text-[#2ce8f5]">
            {retroStatus.enabled ? `${retroStatus.lowResWidth}×${retroStatus.lowResHeight}` : 'NATIVE 3D'} · {retroConfig.qualityPreset}
          </div>
          <div className="text-[#d8d1ec]">
            CAM: {retroStatus.cameraMode === 'retro_ortho' ? 'ORTHO' : '3D'} · DC {retroStatus.drawCalls} · {(retroStatus.triangles / 1000).toFixed(1)}K TRI
          </div>
        </div>
      )}

      {/* 3. TOP-RIGHT — Compact Driving-Only Speed & Flood-Depth Telemetry (Hidden on Foot) */}
      {showNormalHud && hudSettings.vehicleHud.speed && drivingSettings.vehicleSpeedDisplay && (
        <div
          className={`fixed top-5 right-5 z-20 pointer-events-none transition-all duration-200 hud-adaptive-layer origin-top-right ${
            telemetry.inVehicle
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 -translate-y-1.5'
          }`}
          style={{ transform: `scale(${hudSettings.scale})` }}
          aria-hidden={!telemetry.inVehicle}
        >
          {telemetry.inVehicle && (
            <div className="border-2 border-[#09070f] bg-[#100d1f]/90 px-3 py-1.5 shadow-[3px_3px_0_#09070f] flex items-center gap-2 text-[12px] text-[#f7f4ff] whitespace-nowrap">
              <span className="font-bold text-[15px] tabular-nums tracking-tight text-[#ffd23f]">
                {telemetry.speedKmh} <span className="text-[10px] font-semibold uppercase text-[#b8b0d4]">km/h</span>
              </span>
              {hudSettings.vehicleHud.gear && (
                <>
                  <span className="w-px h-3.5 bg-white/15" />
                  <span className="text-[11px] font-bold font-mono tabular-nums text-[#2ce8f5]">
                    G{telemetry.currentGear}
                  </span>
                </>
              )}
              {hudSettings.vehicleHud.vehicleName && (
                <>
                  <span className="w-px h-3.5 bg-white/15 hidden md:block" />
                  <span className="hidden md:inline text-[11px] text-[#d8d1ec] font-medium max-w-[120px] truncate">
                    {telemetry.vehicleLabel}
                  </span>
                </>
              )}
              {hudSettings.vehicleHud.damage && (
                <>
                  <span className="w-px h-3.5 bg-white/15" />
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      telemetry.vehicleHealth < 35 ? 'text-[#ff3b5c] font-bold' : 'text-[#d8d1ec]'
                    }`}
                  >
                    {telemetry.vehicleHealth}%
                  </span>
                </>
              )}
              {hudSettings.vehicleHud.handbrake && telemetry.handbrakeActive && (
                <span className="text-[10px] font-bold bg-[#ffd23f] text-[#09070f] px-1.5 py-0.5">
                  HB
                </span>
              )}
              {telemetry.drifting && (
                <span className="text-[10px] font-bold bg-[#2ce8f5]/25 border border-[#2ce8f5]/60 text-[#2ce8f5] px-1.5 py-0.5 uppercase">
                  DRIFT
                </span>
              )}
              {telemetry.floodDepthTier !== 'dry' && !telemetry.engineStalled && (
                <span
                  className={`text-[10px] font-bold uppercase px-1.5 py-0.5 border ${
                    telemetry.floodDepthTier === 'deep'
                      ? 'bg-[#ff3b5c]/25 border-[#ff3b5c] text-[#ff93a6]'
                      : telemetry.floodDepthTier === 'moderate'
                        ? 'bg-[#ffd23f]/20 border-[#ffd23f] text-[#ffd23f]'
                        : 'bg-[#2ce8f5]/15 border-[#2ce8f5]/60 text-[#8fe9f5]'
                  }`}
                >
                  {telemetry.floodDepthTier === 'deep'
                    ? 'DEEP WATER'
                    : telemetry.floodDepthTier === 'moderate'
                      ? 'FLOOD'
                      : 'WET'}
                </span>
              )}
              {telemetry.engineStalled && (
                <span className="text-[10px] font-bold text-[#ffd23f] bg-[#ff3b5c]/30 border border-[#ff3b5c] px-1.5 py-0.5 flex items-center gap-1 uppercase">
                  <AlertTriangle className="w-3 h-3" /> STALLED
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

      {/* 4. COMPACT CIRCULAR RETRO MINIMAP (Configurable Corner, Size, Opacity & Road Guidance) */}
      {showNormalHud && (hudSettings.navigation.circularRadar || hudSettings.navigation.expandedMinimap) && (
        <div
          className={`fixed z-20 hidden sm:block hud-adaptive-layer ${
            hudSettings.minimapPosition === 'bottom-right'
              ? 'bottom-4 right-4 origin-bottom-right'
              : hudSettings.minimapPosition === 'top-right'
                ? 'top-16 right-4 origin-top-right'
                : 'bottom-4 left-4 origin-bottom-left'
          }`}
          style={{
            transform: `scale(${hudSettings.scale})`,
          }}
        >
          <MinimapCanvas
            telemetry={telemetry}
            zoomLevel={mapZoom}
            onChangeZoom={setMapZoom}
            onOpenFullMap={() => setFullMapOpen(true)}
            sizePx={hudSettings.navigation.expandedMinimap ? 176 : hudSettings.minimapSizePx ?? 144}
            opacity={hudSettings.minimapOpacity ?? 0.88}
            rotateWithHeading={Boolean(hudSettings.minimapRotate)}
            showPois={hudSettings.navigation.pois}
            roadGuidance={drivingSettings.roadGuidance && hudSettings.navigation.gpsRoute}
          />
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

      {/* PUMP HOUSE 3-APPROACH TACTICAL ROUTE HINTS & 6-SECOND INVESTIGATING GRACE BAR */}
      {showNormalHud && telemetry.interiorId === 'PUMP_HOUSE' && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-25 flex flex-col items-center gap-2 pointer-events-none max-w-[92vw]">
          {telemetry.pumpStealthState === 'investigating' && (
            <div className="px-4 py-2 rounded-full bg-amber-950/90 border border-amber-400 text-amber-100 text-xs font-mono font-bold flex items-center gap-3 shadow-xl">
              <Zap className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>GUARD INVESTIGATING ({telemetry.pumpInvestigateTimer.toFixed(1)}s GRACE)</span>
              <span className="text-cyan-200">[G] Flash-Canister · [E] Shock-Baton</span>
            </div>
          )}
          {(settings.missionHints ?? 'full') !== 'off' && (
            <div className="liquid-glass rounded-2xl px-4 py-2 text-[11.5px] text-white/90 flex flex-wrap items-center justify-center gap-3">
              <span className="font-mono text-amber-300 font-semibold">
                {telemetry.pumpBlackoutActive ? '✓ Blackout Active' : 'Route 1: Left Wall Breaker [E]'}
              </span>
              <span className="text-white/30">·</span>
              <span className="font-mono text-cyan-300 font-semibold">
                {telemetry.pumpAuditLured ? '✓ Shenoy Lured Solo' : 'Route 2: Right Dock Audit Lure [E]'}
              </span>
              {(settings.missionHints ?? 'full') === 'full' && (
                <>
                  <span className="text-white/30">·</span>
                  <span className="font-mono text-emerald-300 font-semibold">
                    Route 3: Center Console EMP [E] · [G] Flash-Canister
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* COMPACT AUTO-COLLAPSING STORY DIALOGUE STRIP (Auto-hides during fast driving) */}
      {showNormalHud && hudSettings.missionInfo.storyStrip && !toast && !telemetry.nearMissionAction && (
        <StoryDialogueStrip
          entry={activeStoryBeat}
          opacity={hudSettings.storyStripOpacity ?? settings.storyStripOpacity ?? 0.72}
          isDrivingFast={telemetry.inVehicle && telemetry.speedKmh >= 18}
          onOpenBacklog={() => {
            setPhoneInitialTab('story');
            setPhoneOpen(true);
          }}
        />
      )}

      {/* 6. BOTTOM-CENTER — Contextual Quick Dock (Slim Driving Bar while Driving, Full Dock on Foot) */}
      {showNormalHud &&
        (hudSettings.quickAccess.burner ||
          hudSettings.quickAccess.map ||
          hudSettings.quickAccess.jobBoard ||
          hudSettings.quickAccess.garage ||
          hudSettings.quickAccess.wardrobe ||
          hudSettings.quickAccess.evidence) && (
          <div
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 hud-adaptive-layer origin-bottom"
            style={{ transform: `translateX(-50%) scale(${hudSettings.scale})` }}
          >
            {telemetry.inVehicle ? (
              <nav
                className="border-2 border-[#09070f] bg-[#100d1f]/88 px-2.5 py-1 shadow-[3px_3px_0_#09070f] flex items-center gap-1.5 text-[11px] text-[#e6e0f8]"
                aria-label="Driving controls"
              >
                <span className="hidden md:inline-flex items-center gap-1.5 px-1.5 text-[10.5px] font-mono text-[#b8b0d4]">
                  <span className="text-[#ffd23f] font-bold">WASD</span> Drive
                  <span className="text-white/25">·</span>
                  <span className="text-[#ffd23f] font-bold">Space</span> Brake
                  <span className="text-white/25">·</span>
                  <span className="text-[#ffd23f] font-bold">F</span> Exit
                </span>
                {hudSettings.quickAccess.map && (
                  <button
                    onClick={() => {
                      soundEngine.playUiClick();
                      setFullMapOpen(true);
                    }}
                    className="px-2 py-0.5 hover:bg-white/15 text-[11px] font-semibold text-white flex items-center gap-1 whitespace-nowrap"
                  >
                    <MapIcon className="w-3 h-3 text-[#2ce8f5]" />
                    <span>Map</span>
                    <span className="text-[10px] font-mono text-white/60">[M]</span>
                  </button>
                )}
                {hudSettings.quickAccess.radio && (
                  <button
                    onClick={() => {
                      soundEngine.init();
                      setRadioState(soundEngine.nextRadioStation());
                    }}
                    className="px-2 py-0.5 hover:bg-white/15 text-[11px] font-semibold text-white flex items-center gap-1 whitespace-nowrap"
                    title="Switch RONA FM station (R)"
                  >
                    <Radio className="w-3 h-3 text-[#ffd23f]" />
                    <span className="text-[10px] font-mono text-white/60">[R]</span>
                  </button>
                )}
                <button
                  onClick={() => setHudHidden(true)}
                  className="px-2 py-0.5 hover:bg-white/15 text-[11px] font-medium text-white/80 hover:text-white flex items-center gap-1 whitespace-nowrap"
                  title="Hide HUD (H)"
                >
                  <EyeOff className="w-3 h-3" />
                  <span className="text-[10px] font-mono text-white/60">[H]</span>
                </button>
              </nav>
            ) : (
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

                <button
                  onClick={() => setHudHidden(true)}
                  className="px-3.5 py-1.5 rounded-full hover:bg-white/15 active:bg-white/22 text-[13px] font-medium text-white/85 hover:text-white flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <EyeOff className="w-3.5 h-3.5 text-white/85" />
                  <span>Hide HUD</span>
                  <span className="liquid-glass-keycap">H</span>
                </button>
              </nav>
            )}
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
            <div className="flex flex-col sm:flex-row gap-2">
              {lastCheckpoint && (
                <button
                  onClick={() => {
                    worldRef.current?.completeArrestRespawn();
                    setMayorCaptured(lastCheckpoint.mayorCaptured);
                    setStfEscapeActive(lastCheckpoint.stfEscapeActive);
                    if (lastCheckpoint.interiorId !== 'EXTERIOR') {
                      worldRef.current?.enterInterior(lastCheckpoint.interiorId);
                    }
                    showToast(`Reloaded Checkpoint: ${lastCheckpoint.label}`);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-cyan-400 hover:bg-cyan-300 text-zinc-950 font-semibold text-xs transition-colors"
                >
                  Reload: {lastCheckpoint.label}
                </button>
              )}
              <button
                onClick={() => worldRef.current?.completeArrestRespawn()}
                className="flex-1 py-2.5 rounded-full bg-white hover:bg-white/90 text-zinc-950 font-semibold text-sm transition-colors"
              >
                Release to Safehouse
              </button>
            </div>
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
        alignment={alignment}
        heat={telemetry.heat}
        canBribeStf={alignmentPerks.hasPoliceBribe || startingCreed === 'apex_hustler'}
        onBribeStf={handleBribeStf}
        ammaHealth={household.ammaHealth}
        onOpenHouseholdTriage={() => {
          setBurnerOpen(false);
          setHouseholdCycleReason('Old Rona — Check on Amma and allocate flood relief credits.');
          setHouseholdTriageOpen(true);
        }}
      />

      {/* Full Cyber-Deck Modal (Breach / The Line / Ransom Plan / Story & Recap) */}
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
          setServerTerminalOpen(true);
        }}
        onCallComplete={handleCallComplete}
        onLogTelemetry={logTelemetry}
        alignment={alignment}
        moralInjury={moralInjury}
        household={household}
        discountTokens={discountTokens}
        tacticalIntelCards={tacticalIntelCards}
        storyBacklog={storyBacklog}
        moralChoices={moralChoices}
        rn400Unlocked={rn400Unlocked}
        campaignState={campaignState}
        onGrantVariableReward={applyVariableReward}
        onOpenHouseholdTriage={() => {
          setHouseholdCycleReason('Old Rona — Manage Amma’s asthma meds and flood tarps.');
          setHouseholdTriageOpen(true);
        }}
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
        onUpdateSettings={(next) => {
          setSettings(next);
          if (typeof next.storyStripOpacity === 'number') {
            updateHudSettings({ ...hudSettings, storyStripOpacity: next.storyStripOpacity });
          }
        }}
        onManualSave={() => performSave(true)}
        onResetCampaign={handleResetCampaign}
        onReplayPrologue={() => setPrologueOpen(true)}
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
          setCampaignState((prev) => ({
            ...prev,
            relationships: {
              ...prev.relationships,
              amma: clampRel(prev.relationships.amma + 15),
            },
          }));
          const m9 = MISSIONS.find((m) => m.id === 'M09');
          if (m9 && !completedMissions.includes('M09')) {
            completeMission(m9);
          } else {
            setCompletedMissions((prev) => (prev.includes('M09') ? prev : [...prev, 'M09']));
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
        territoryCount={Math.min(5, Math.floor(completedMissions.length / 2) + 1)}
        alignment={alignment}
      />

      {/* 2D MOTION-COMIC FLOOD CRISIS TEASER & ORIGIN PROLOGUE */}
      <IntroComicPrologue
        open={prologueOpen}
        onComplete={handlePrologueComplete}
        onSkip={() => {
          setPrologueCompleted(true);
          setIntroPlayed(true);
          setPrologueOpen(false);
          worldRef.current?.enterInterior('SAFEHOUSE');
          pushStoryBeat(
            'BHAI SAAB',
            'Prologue skipped—welcome to Silk Grid Safehouse. Follow GPS to Old Rona for M01 or open your Burner [Tab].',
            'Replay the 2D Motion-Comic Flood Prologue anytime from Settings.',
            'mission'
          );
        }}
      />

      {/* OLD RONA HOUSEHOLD TRIAGE (AMMA'S FLAT) */}
      <HouseholdTriageModal
        open={householdTriageOpen}
        onClose={() => setHouseholdTriageOpen(false)}
        cash={cash}
        alignment={alignment}
        household={household}
        cycleReason={householdCycleReason}
        onAllocate={handleHouseholdAllocate}
        canStartMirror={activeMission.id === 'M09' || completedMissions.includes('M08') || telemetry.interiorId === 'MOTHERS_HOUSE'}
        onOpenMirror={() => {
          setHouseholdTriageOpen(false);
          setMirrorOpen(true);
        }}
      />

      {/* DOCKSIDE SUBSTATION INFRASTRUCTURE TRIAGE (PUMP HOUSE ROUTE 1) */}
      <SubstationTriageModal
        isOpen={substationModalOpen}
        onClose={() => setSubstationModalOpen(false)}
        currentChoice={substationChoice}
        onChooseClinic={() => {
          setSubstationChoice('clinic_power');
          setSubstationModalOpen(false);
          worldRef.current?.setPumpBlackout(false);
          recordMoralChoice('Dockside Substation Triage', 'Rerouted Power to Old Rona Maternity Clinic', +25, 'M04');
          pushStoryBeat(
            'RAKA',
            'Breaker locked to Old Rona Maternity Clinic. Incubators stay online—I will take Shenoy in the light.',
            'Robin Hood +25! Use Route 2 (Spoofed Audit Lure on right wall) or [G] Flash-Canister to clear the guards.',
            'morality'
          );
        }}
        onChooseBlackout={() => {
          setSubstationChoice('pump_blackout');
          setSubstationModalOpen(false);
          worldRef.current?.setPumpBlackout(true);
          recordMoralChoice('Dockside Substation Triage', 'Cut Clinic Power to Blackout Pump House', -25, 'M04');
          pushStoryBeat(
            'RAKA',
            'Pump House floodlights killed. Vision cones dropped in half—moving on Shenoy now.',
            'Selfish Thief -25! Guard vision cones shrunk by 50% for clean stealth extraction.',
            'stealth'
          );
        }}
      />

      {/* APEX FLOOR 14 STEP 1 — COERCE SHENOY FOR #RN-400 */}
      <ShenoyCoercionModal
        isOpen={shenoyCoercionOpen}
        onClose={() => setShenoyCoercionOpen(false)}
        onUnlockAuth={(method) => {
          setRn400Unlocked(true);
          setCampaignState((prev) => ({ ...prev, treasuryAuthUnlocked: true }));
          setShenoyCoercionOpen(false);
          recordMoralChoice(
            'Apex Floor 14 Coercion',
            method === 'live_flood_footage' ? 'Streamed Live Old Rona Floodcams' : 'Threatened Offshore Shell Leak',
            method === 'live_flood_footage' ? +10 : -10,
            'M05'
          );
          pushStoryBeat(
            'MAYOR SHENOY',
            'Stop the feed! Fine—Emergency Relief Auth #RN-400 is unlocked! Just don’t broadcast that ledger!',
            'Auth #RN-400 unlocked! Press [1]→[2]→[3]→[4] on The Line to clear all three ₹400-Crore tranches.',
            'mission'
          );
          setPhoneInitialTab('line');
          setPhoneOpen(true);
        }}
      />

      {/* APEX FLOOR 14 STEP 3 — 10-SECOND SERVER TERMINAL BACK-SNATCH SPLIT */}
      <ServerTerminalModal
        isOpen={serverTerminalOpen}
        onChooseBroadcastDivert={() => {
          setServerTerminalOpen(false);
          setServerTerminalChoice('broadcast_divert');
          setCampaignState((prev) => ({
            ...prev,
            treasuryAuthUnlocked: true,
            vaultCodeRevealed: true,
            relationships: {
              ...prev.relationships,
              drKavya: clampRel(prev.relationships.drKavya + 10),
              bhaiSaab: clampRel(prev.relationships.bhaiSaab - 12),
            },
          }));
          setCash((c) => c + 100000);
          setStfEscapeActive(true);
          setFloodOn(true);
          setRainOn(true);
          worldRef.current?.setFlood(true);
          worldRef.current?.setRain(true);
          worldRef.current?.unlockFloodRig();
          recordMoralChoice('Apex Floor 14 Server Split', 'BROADCAST & DIVERT (₹300 Cr Relief + Confession Leak)', +35, 'M05');
          setLastCheckpoint({
            label: 'Escape Floor 14 — Robin Hood Breakout',
            interiorId: 'APEX_FLOOR14',
            mayorCaptured: false,
            stfEscapeActive: true,
          });
          worldRef.current?.setHeat(3);
          pushStoryBeat(
            'RAKA',
            '₹300 Crore routed to Old Rona Flood Relief Escrow! Server slip also decrypted Shady Ward Vault Code #RN-4009!',
            'Robin Hood +35 · +₹1,00,000 operational cut · Sprint to the RED EXIT STAIRWELL [E] and escape to Silk Grid Safehouse!',
            'twist'
          );
          showToast('BROADCAST & DIVERT! Vault Code #RN-4009 decrypted — sprint to the RED EXIT STAIRWELL [E]!');
        }}
        onChooseSiphonBurn={() => {
          setServerTerminalOpen(false);
          setServerTerminalChoice('siphon_burn');
          setCampaignState((prev) => ({
            ...prev,
            treasuryAuthUnlocked: true,
            vaultCodeRevealed: true,
            relationships: {
              ...prev.relationships,
              bhaiSaab: clampRel(prev.relationships.bhaiSaab + 10),
              acpRaghavSuspicion: clampRel(prev.relationships.acpRaghavSuspicion + 18),
            },
          }));
          setCash((c) => c + 400000);
          setStfEscapeActive(true);
          setFloodOn(true);
          setRainOn(true);
          worldRef.current?.setFlood(true);
          worldRef.current?.setRain(true);
          worldRef.current?.unlockFloodRig();
          recordMoralChoice('Apex Floor 14 Server Split', 'SIPHON & BURN (₹400 Cr Private Mule Cache)', -35, 'M05');
          setLastCheckpoint({
            label: 'Escape Floor 14 — 5-Star Lockdown',
            interiorId: 'APEX_FLOOR14',
            mayorCaptured: false,
            stfEscapeActive: true,
          });
          worldRef.current?.setHeat(5);
          pushStoryBeat(
            'RAKA',
            'All ₹400 Crore siphoned and server blade fried! Pulled Shady Ward Vault Code #RN-4009 before it wiped!',
            'Selfish Thief -35 · +₹4,00,000 credits · 5-Star STF Lockdown active. Sprint to the RED EXIT STAIRWELL [E]!',
            'twist'
          );
          showToast('SIPHON & BURN! Vault Code #RN-4009 decrypted — sprint to the RED EXIT STAIRWELL [E]!');
        }}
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
          showToast(`Cyber-Deck IMEI scrambled! Trace dropped to 32% (₹${frozenLoss.toLocaleString('en-IN')} frozen).`);
        }}
      />

      {/* 3.5s LIQUID GLASS MISSION COMPLETION TOAST */}
      <MissionCompleteToast toast={missionToast} />

      {/* ACT I M01: DEAD BATTERIES & WET ASPHALT */}
      {vanModalOpen && (
        <StalledVanModal
          onClose={() => setVanModalOpen(false)}
          onChoose={(choice) => {
            setVanModalOpen(false);
            const neededOnly = choice === 'needed_only';
            setCampaignState((prev) => ({
              ...prev,
              vanBatteryChoice: choice,
              relationships: {
                ...prev.relationships,
                amma: clampRel(prev.relationships.amma + (neededOnly ? 10 : -8)),
                drKavya: clampRel(prev.relationships.drKavya + (neededOnly ? 12 : -10)),
                bhaiSaab: clampRel(prev.relationships.bhaiSaab + (neededOnly ? -4 : 10)),
                acpRaghavSuspicion: clampRel(prev.relationships.acpRaghavSuspicion + (neededOnly ? 0 : 12)),
              },
            }));
            if (neededOnly) {
              setCash((c) => c + 4000);
              recordMoralChoice('Old Rona Stalled Van', 'Took Only Medical Batteries', +12, 'M01');
            } else {
              setCash((c) => c + 20000);
              recordMoralChoice('Old Rona Stalled Van', 'Stripped Entire Cargo Van', -10, 'M01');
            }
            const m1 = MISSIONS.find((x) => x.id === 'M01');
            if (m1 && !completedMissions.includes('M01')) {
              completeMission(m1);
            }
            pushStoryBeat(
              'AMMA',
              neededOnly
                ? 'The clinic lights are back on in Old Rona, beta. Come home dry tonight.'
                : 'Someone stripped the delivery van in the flood alley, Raka. Promise me you are staying clean.',
              'M02 Unlocked: Head to Silk Grid Safehouse [E] or press [Tab] to run your first Breach & Burner call.',
              'morality'
            );
          }}
        />
      )}

      {/* ACT III M06: SHADY WARD VAULT #04 (#RN-4009 KEYPAD) */}
      {shadyVaultOpen && (
        <ShadyVaultKeypadModal
          vaultCodeRevealed={campaignState.vaultCodeRevealed}
          onClose={() => setShadyVaultOpen(false)}
          onUnlockAndSpawnAmbush={(firstTry) => {
            vaultFirstTryRef.current = firstTry;
            setShadyVaultOpen(false);
            setCampaignState((prev) => ({
              ...prev,
              vaultOpened: true,
              physicalAssetsCollected: true,
            }));
            worldRef.current?.spawnShadyWardRowdies();
            pushStoryBeat(
              'RAKA',
              'Vault #04 is cracked and Shenoy’s bearer-bonds are in the bag—watch out, Shady Ward rowdies just boxed us in!',
              'Fight all 4 Shady Ward rowdies using [Left-Click] / [J] melee strikes to unlock the Getaway Motorcycle!',
              'mission'
            );
            showToast('SHADY WARD AMBUSH! Defeat all 4 rowdies outside Warehouse #04 with [Click] / [J]!');
          }}
        />
      )}

      {/* ACT III M07: WHAT THE WATER LEFT BEHIND (PERMANENT MORAL CROSSROADS) */}
      {clinicCrossroadsOpen && (
        <ClinicMoralCrossroadsModal
          campaignState={campaignState}
          alignment={alignment}
          onClose={() => setClinicCrossroadsOpen(false)}
          onLockBranch={(branch) => {
            setClinicCrossroadsOpen(false);
            const isRobin = branch === 'robin_hood';
            setCampaignState((prev) => ({
              ...prev,
              moralBranch: branch,
              relationships: {
                ...prev.relationships,
                amma: clampRel(prev.relationships.amma + (isRobin ? 14 : -18)),
                drKavya: clampRel(prev.relationships.drKavya + (isRobin ? 20 : -24)),
                mani: clampRel(prev.relationships.mani + (isRobin ? 12 : -14)),
                bhaiSaab: clampRel(prev.relationships.bhaiSaab + (isRobin ? -22 : 16)),
                acpRaghavSuspicion: clampRel(prev.relationships.acpRaghavSuspicion + (isRobin ? -6 : 16)),
              },
            }));
            if (isRobin) {
              recordMoralChoice('Old Rona Clinic Crossroads', 'Locked Path: The Flood Phantom (Robin Hood)', +25, 'M07');
              pushStoryBeat(
                'DR. KAVYA',
                'You are really going to fight for Old Rona, Raka? Start at the Wholesale Pharma Depot (86, 96)—we need insulin and antibiotics first!',
                'Act IV Branch A Locked: Buy Pharma Crates → Restore 3 Clinics → Fund Shelters → Open Karnataka Flood Dam.',
                'morality'
              );
            } else {
              setCash((c) => c + 150000);
              recordMoralChoice('Old Rona Clinic Crossroads', 'Locked Path: The Apex Kingpin (Thief)', -25, 'M07');
              pushStoryBeat(
                'BHAI SAAB',
                'Smart boy. Leave the mud behind—meet my broker in Koramangala-9 to claim your Sky Penthouse and Armored Fleet.',
                'Act IV Branch B Locked (+₹1,50,000): Head to Koramangala-9 or open Act IV Ops to build the Iron Throne.',
                'morality'
              );
            }
            const m7 = MISSIONS.find((x) => x.id === 'M07');
            if (m7 && !completedMissions.includes('M07')) {
              completeMission(m7);
            }
          }}
        />
      )}

      {/* ACT IV M08A: THE PEOPLE'S SAVIOR (ROBIN HOOD RELIEF + FLOOD DAM) */}
      {robinHoodReliefOpen && (
        <RobinHoodReliefModal
          campaignState={campaignState}
          cash={cash}
          playerPos={{ x: telemetry.x, z: telemetry.z }}
          onClose={() => setRobinHoodReliefOpen(false)}
          onBuyPharma={() => {
            if (cash < 35000 || campaignState.pharmaSuppliesPurchased) return;
            setCash((c) => c - 35000);
            soundEngine.playCashChime();
            setCampaignState((prev) => ({
              ...prev,
              pharmaSuppliesPurchased: true,
              relationships: {
                ...prev.relationships,
                drKavya: clampRel(prev.relationships.drKavya + 8),
              },
            }));
            showToast('Medical crates loaded! Deliver them to all 3 flooded Old Rona Clinics.');
          }}
          onDeliverClinic={(clinicIndex) => {
            if (!campaignState.pharmaSuppliesPurchased || campaignState.clinicsRestored >= clinicIndex) return;
            soundEngine.playCashChime();
            setDistrictTrust((t) => Math.min(100, t + 10));
            setCampaignState((prev) => ({
              ...prev,
              clinicsRestored: clinicIndex,
              relationships: {
                ...prev.relationships,
                drKavya: clampRel(prev.relationships.drKavya + 6),
                amma: clampRel(prev.relationships.amma + 4),
              },
            }));
            pushStoryBeat(
              'DR. KAVYA',
              `Clinic ${clinicIndex}/3 is lit and stocked with cold-chain insulin! Old Rona can see the green roof beacons through the rain!`,
              `World Transformed: Clinic ${clinicIndex}/3 emergency lights & beacon active.`,
              'morality'
            );
          }}
          onRestoreShelters={() => {
            if (cash < 25000 || campaignState.clinicsRestored < 3 || campaignState.sheltersRestored) return;
            setCash((c) => c - 25000);
            soundEngine.playCashChime();
            setDistrictTrust((t) => Math.min(100, t + 15));
            setCampaignState((prev) => ({
              ...prev,
              sheltersRestored: true,
              relationships: {
                ...prev.relationships,
                amma: clampRel(prev.relationships.amma + 8),
                mani: clampRel(prev.relationships.mani + 8),
              },
            }));
            pushStoryBeat(
              'MANI',
              'Shelters, tarps, and solar generators are glowing across Old Rona! Now ride south through the green Karnataka paddy fields to the Flood Control Dam (-180, 368)!',
              'Scenic Countryside Route Unlocked → Open all 3 Flood Control Dam spillway valves to drain Old Rona!',
              'mission'
            );
          }}
          onOpenDam={() => {
            setRobinHoodReliefOpen(false);
            setCampaignState((prev) => ({
              ...prev,
              damOpened: true,
              relationships: {
                ...prev.relationships,
                amma: clampRel(prev.relationships.amma + 10),
                drKavya: clampRel(prev.relationships.drKavya + 10),
              },
            }));
            setFloodOn(false);
            setRainOn(false);
            setFloodStage(0);
            worldRef.current?.triggerDamOpeningCinematic();
            recordMoralChoice('Karnataka Flood Control Dam', 'Opened All 3 Spillway Valves & Drained Old Rona', +30, 'M08');
            const m8 = MISSIONS.find((x) => x.id === 'M08');
            if (m8 && !completedMissions.includes('M08')) {
              completeMission(m8);
            }
            pushStoryBeat(
              'RAKA',
              'All three spillway gates are roaring open! Floodwater is draining out of Old Rona—wait, Amma is calling on emergency override!',
              'M09 The Mirror Unlocked: Race to Mother’s House (-145, 138) to stop a Digital Arrest scammer targeting Amma!',
              'twist'
            );
          }}
          onSetGpsTarget={(x, z, label) => {
            worldRef.current?.setCustomWaypoint({ x, z, label });
            showToast(`GPS route pinned to ${label}`);
          }}
        />
      )}

      {/* ACT IV M08B: IRON THRONE (THIEF BRANCH) */}
      {ironThroneOpen && (
        <IronThroneEmpireModal
          campaignState={campaignState}
          cash={cash}
          onClose={() => setIronThroneOpen(false)}
          onBuyPenthouse={() => {
            if (cash < 60000 || campaignState.penthousePurchased) return;
            setCash((c) => c - 60000);
            soundEngine.playCashChime();
            setCampaignState((prev) => ({ ...prev, penthousePurchased: true }));
            showToast('Koramangala-9 Sky Penthouse acquired!');
          }}
          onUnlockArmoredFleet={() => {
            if (cash < 55000 || campaignState.armoredFleetUnlocked) return;
            setCash((c) => c - 55000);
            soundEngine.playCashChime();
            setCampaignState((prev) => ({ ...prev, armoredFleetUnlocked: true }));
            worldRef.current?.spawnRequestedVehicle('suv');
            showToast('Armored Syndicate SUV commissioned & delivered curbside!');
          }}
          onCrushRivalAndFreeze={() => {
            setIronThroneOpen(false);
            setCash((c) => Math.max(0, c - 80000));
            setTrace(88);
            setCampaignState((prev) => ({
              ...prev,
              rivalSyndicateDefeated: true,
              relationships: {
                ...prev.relationships,
                bhaiSaab: clampRel(prev.relationships.bhaiSaab + 8),
                acpRaghavSuspicion: clampRel(prev.relationships.acpRaghavSuspicion + 20),
              },
            }));
            recordMoralChoice('Iron Throne Takeover', 'Crushed Rival Syndicate & Suffered Cyber Cell Mule Freeze', -20, 'M08');
            const m8 = MISSIONS.find((x) => x.id === 'M08');
            if (m8 && !completedMissions.includes('M08')) {
              completeMission(m8);
            }
            pushStoryBeat(
              'AMMA',
              'Raka! An officer on video call says I am under "Digital Arrest" because of a RonaMed order! Please come to Old Rona!',
              'M09 The Mirror Unlocked: Race to Mother’s House (-145, 138) and save Amma with the 1930 Protocol!',
              'twist'
            );
          }}
        />
      )}

      {/* ACT V M10: THE ROOF OF RONA (BHAI SAAB HELIPAD CONFRONTATION & ENDINGS) */}
      {helipadFinaleOpen && (
        <ApexHelipadFinaleModal
          campaignState={campaignState}
          alignment={alignment}
          mirrorScore={mirrorStats ? Math.round((mirrorStats.anomaliesFound / 3) * 100) : 100}
          ledger={ledger}
          onClose={() => setHelipadFinaleOpen(false)}
          onFinishEnding={(variant, openPostTest) => {
            setHelipadFinaleOpen(false);
            setCampaignState((prev) => ({
              ...prev,
              bhaiSaabConfronted: true,
              endingVariant: variant,
            }));
            setEndingChoice(variant === 'empty_towers' ? 'THRONE' : 'BURN');
            const m10 = MISSIONS.find((x) => x.id === 'M10');
            if (m10 && !completedMissions.includes('M10')) {
              completeMission(m10);
            }
            if (variant !== 'empty_towers') {
              handleToggleDayNight('day');
            }
            logTelemetry({ event: 'FINALE_CHOICE', detail: variant });
            if (openPostTest) {
              setFlowScreen('POST_TEST');
            } else {
              showToast('Campaign Complete — Welcome to RONA Open-World Epilogue!');
            }
          }}
        />
      )}

      <LevelSelectorModal
        open={levelSelectorOpen}
        activeMissionIdx={activeMissionIdx}
        completedMissions={completedMissions}
        campaignState={campaignState}
        onClose={() => setLevelSelectorOpen(false)}
        onSelectMission={(idx) => selectMissionAndJump(idx)}
        onSkipCurrentLevel={handleSkipCurrentLevel}
        onSetBranch={(branch) => {
          setCampaignState((prev) => ({ ...prev, moralBranch: branch }));
          showToast(
            branch === 'robin_hood'
              ? 'Act IV/V Branch set to Branch A · Robin Hood (Relief & Flood Dam).'
              : 'Act IV/V Branch set to Branch B · Iron Throne (Penthouse & Fleet).'
          );
        }}
        onJumpToDamDemo={handleJumpToDamDemo}
        onReplayPrologue={() => {
          setLevelSelectorOpen(false);
          setPrologueOpen(true);
        }}
      />

      <RetroPixelPanel
        open={retroPanelOpen}
        config={retroConfig}
        status={retroStatus}
        onClose={() => setRetroPanelOpen(false)}
        onUpdate={handleUpdateRetroConfig}
        onReset={handleResetRetroConfig}
      />

      {/* ONE CONSOLIDATED SETTINGS PANEL (DISPLAY · DRIVE · VISUAL · MAP · HUD · PERF) */}
      <UnifiedSettingsPanel
        open={unifiedSettingsOpen}
        onClose={() => setUnifiedSettingsOpen(false)}
        retroConfig={retroConfig}
        retroStatus={retroStatus}
        onUpdateRetro={handleUpdateRetroConfig}
        onResetRetro={handleResetRetroConfig}
        drivingSettings={drivingSettings}
        onUpdateDriving={handleUpdateDrivingSettings}
        onResetDriving={handleResetDrivingSettings}
        hudSettings={hudSettings}
        onUpdateHud={updateHudSettings}
        mapZoom={mapZoom}
        onChangeMapZoom={setMapZoom}
        timeMode={timeMode}
        onToggleDayNight={handleToggleDayNight}
        masterVolume={settings.masterVolume}
        muted={muted}
        onChangeVolume={(vol) => {
          setSettings((prev) => ({ ...prev, masterVolume: vol }));
          soundEngine.setMasterVolume(vol);
        }}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          soundEngine.setMuted(next);
        }}
        onSaveCampaign={() => {
          performSave(true);
          setUnifiedSettingsOpen(false);
        }}
        onOpenLevels={() => {
          setUnifiedSettingsOpen(false);
          setLevelSelectorOpen(true);
        }}
        onSkipLevel={() => {
          setUnifiedSettingsOpen(false);
          handleSkipCurrentLevel();
        }}
      />

      {/* BRUTALIST RETRO WEAPON WHEEL & BLACK-MARKET ARMS SHOP */}
      <WeaponWheelModal
        open={weaponWheelOpen}
        inventory={telemetry.weaponInventory}
        cash={cash}
        onClose={() => setWeaponWheelOpen(false)}
        onSelectWeapon={(id: WeaponId) => {
          worldRef.current?.selectWeapon(id);
          setWeaponWheelOpen(false);
        }}
        onBuyWeapon={(weapon: WeaponDef) => {
          if (cash < weapon.priceCash) return;
          setCash((c) => c - weapon.priceCash);
          worldRef.current?.unlockWeapon(weapon.id);
          showToast(`Acquired ${weapon.name}!`);
        }}
        onBuyAmmo={(weapon: WeaponDef) => {
          if (cash < weapon.ammoPackPrice) return;
          setCash((c) => c - weapon.ammoPackPrice);
          worldRef.current?.addWeaponAmmo(weapon.id, weapon.ammoPackCount);
          showToast(`Loaded +${weapon.ammoPackCount} rounds for ${weapon.shortName}.`);
        }}
        onBuyArmor={() => {
          const armorCost = 8000;
          if (cash < armorCost) return;
          setCash((c) => c - armorCost);
          worldRef.current?.refillArmor(100);
          showToast('Kevlar Body Armor refilled to 100%!');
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
            const m10 = MISSIONS.find((m) => m.id === 'M10');
            if (m10 && !completedMissions.includes('M10')) {
              setCompletedMissions((prev) => [...prev, 'M10']);
              setCash((c) => c + m10.rewardCash);
              setRep((r) => r + m10.rewardRep);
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
