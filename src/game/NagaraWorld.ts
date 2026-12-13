import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  buildApexFloor14Interior,
  buildMothersHouseInterior,
  buildPumpHouseInterior,
  buildSafehouseInterior,
  createProceduralTextures,
  ProceduralTextures,
  SafehouseInteriorRig,
  SimpleInteriorRig,
  VehicleRig,
} from './proceduralAssets';
import {
  AnimatedHuman,
  CC0AssetBank,
  cloneCyberpunkBuilding,
  cloneCyberpunkFoliage,
  cloneCyberpunkRoadProp,
  cloneStaticGLB,
  createCyberpunkMotorcycleRig,
  createGLBVehicleRig,
  createStreetVendorStall,
  CyberpunkBuildingStyle,
  HumanActionState,
  loadCC0AssetBank,
} from './cc0AssetLoader';
import {
  createCharacterRig,
  createRakaDetectiveRig,
  ExtendedHuman,
  JumpPhase,
  RAKA_WARDROBE_PRESETS,
  WardrobeConfig,
} from './characterFactory';
import { createHeroRakaGLBRig } from './rakaHeroRig';
import {
  buildExtraInteriorRoom,
  createDaytimeClouds,
  DaytimeCloudsRig,
  EXTRA_INTERIOR_CONFIGS,
  ExtraInteriorId,
  getInfiniteDistrictInfo,
  getInfiniteGroundHeightAt,
  isExtraInteriorId,
  WorldChunkManager,
} from './worldChunkManager';
import { CutsceneBeat, GraphicsQuality, InteriorId } from '../data/gameData';
import { soundEngine, VehicleAudioCategory } from '../audio/soundEngine';
import { computeGpsRoute, GpsRoute } from './gpsRouter';
import { DEFAULT_VEHICLE_MODS, VehicleModConfig } from './jobSystem';
import {
  computePoliceDetectionRadius,
  hasLineOfSight2D,
  PoliceAiState,
} from './policeAndWeatherMath';
import {
  loadRetroConfig,
  RetroPixelConfig,
  saveRetroConfig,
} from './retro/retroConfig';
import { RetroPipelineStatus, RetroPixelPipeline } from './retro/RetroPixelPipeline';
import { RetroVegetationSystem } from './retro/RetroVegetation';
import {
  BirdFlockRig,
  buildCampaignWorldLandmarks,
  CAMPAIGN_COORDS,
  CampaignLandmarksRig,
  createAnimatedBirdFlocks,
  createDynamicSkyDome,
  DynamicSkyRig,
} from './skyAndEnvironment';
import { CampaignBranchState } from './campaignState';
import {
  createInitialWeaponInventory,
  quantizeAimDirection16,
  WEAPON_BY_ID,
  WEAPON_CATALOG,
  WeaponId,
  WeaponInventoryState,
} from './weaponSystem';
import {
  classifyFloodDepthTier,
  computeCameraLookAheadOffset,
  computeFloodDepthAt,
  computeGentleRoadAssistYawDelta,
  computeSmoothedSteerInput,
  computeSpeedSensitiveSteerGain,
  DEFAULT_DRIVING_SETTINGS,
  DrivingAssistSettings,
  evaluateVehicleFloodPhysics,
  FloodDepthTier,
  loadDrivingSettings,
  resolveCameraShakeMultiplier,
  resolveCameraSmoothingFactor,
  sanitizeDrivingSettings,
} from './drivingAndFloodMath';

export type CutsceneShot = CutsceneBeat['cameraShot'] | null;
export type TimeOfDay = 'day' | 'dusk' | 'night';

export const FLOOD_STAGE_LABELS = [
  'Clear',
  'Heavy Rain',
  'Rising Water',
  'Severe Flooding',
  'Monsoon Crisis',
  'Recovery',
] as const;

export interface ArrestState {
  active: boolean;
  fine: number;
  charges: string;
}

export interface WorldTelemetry {
  x: number;
  z: number;
  heading: number;
  speedKmh: number;
  inVehicle: boolean;
  vehicleLabel: string;
  vehicleType: VehicleAudioCategory;
  drifting: boolean;
  inFloodwater: boolean;
  floodActive: boolean;
  floodStage: number;
  floodStageLabel: string;
  floodDepthM: number;
  floodDepthTier: FloodDepthTier;
  powerOutageActive: boolean;
  vehicleHealth: number;
  currentGear: number;
  handbrakeActive: boolean;
  engineStalled: boolean;
  jumpPhase: JumpPhase;
  interiorId: InteriorId;
  nearVehicleLabel: string | null;
  nearStealTraffic: boolean;
  nearMissionAction: string | null;
  nearJobPrompt: string | null;
  distanceToJob: number | null;
  nearNpcPrompt: string | null;
  npcDialog: { speaker: string; text: string } | null;
  zone: string;
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  gpuGeometries: number;
  gpuTextures: number;
  qualityProfile: GraphicsQuality;
  gpuRenderer: string;
  isSoftwareGl: boolean;
  heat: number;
  bustedProgress: number;
  closestPoliceDist: number;
  policeState: PoliceAiState;
  policeHasLos: boolean;
  policeEvading: boolean;
  evadeTimerSec: number;
  arrestState: ArrestState | null;
  playerHealth: number;
  playerMaxHealth: number;
  playerStamina: number;
  isBlocking: boolean;
  policePositions: { x: number; z: number }[];
  vehiclePositions: { x: number; z: number; type: string }[];
  npcPositions: { x: number; z: number; hostile: boolean }[];
  beaconPos: { x: number; z: number } | null;
  distanceToBeacon: number | null;
  gpsRoute: GpsRoute | null;
  cc0Loaded?: boolean;
  isCrouching: boolean;
  dayBlend: number;
  activeChunkCoords: { cx: number; cz: number; count: number; streamedCount?: number; builtTotal?: number; disposedTotal?: number };
  customWaypoint: { x: number; z: number; label: string } | null;
  nearDronePrompt: string | null;
  nearStealthTakedown: string | null;
  evidenceCollected: number;
  pumpStealthState: 'calm' | 'investigating' | 'stunned';
  pumpInvestigateTimer: number;
  pumpBlackoutActive: boolean;
  pumpAuditLured: boolean;
  guardCones: { x: number; z: number; yaw: number; range: number; state: 'calm' | 'investigating' | 'stunned' }[];
  rowdiesRemaining: number;
  weaponInventory: WeaponInventoryState;
  hitMarkerActive: boolean;
}

interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

interface DoorPortal {
  id: Exclude<InteriorId, 'EXTERIOR'>;
  label: string;
  exteriorPos: THREE.Vector3;
  exitPos: THREE.Vector3;
  ringMesh: THREE.Mesh;
}

interface DrivableVehicle {
  id: string;
  type: VehicleAudioCategory;
  label: string;
  rig: VehicleRig;
  x: number;
  z: number;
  yaw: number;
  vx: number;
  vz: number;
  steerAngle: number;
  maxSpeed: number;
  accel: number;
  brakeForce: number;
  turnRate: number;
  pitch: number;
  roll: number;
  bounceY: number;
  bounceVel: number;
  wheelSpin: number;
  radius: number;
  stolen?: boolean;
}

interface TrafficCar {
  id: string;
  rig: VehicleRig;
  type: VehicleAudioCategory;
  label: string;
  modelKey: string;
  axis: 'x' | 'z';
  lanePos: number;
  coord: number;
  dir: 1 | -1;
  baseSpeed: number;
  currentSpeed: number;
  wheelSpin: number;
  stunTimer: number;
}

type NpcPersonality = 'timid' | 'runner' | 'brave' | 'snitch';
type NpcBehavior = 'walk' | 'stand' | 'cross' | 'flee' | 'fight' | 'cower' | 'call_police' | 'ko';

interface Pedestrian {
  id: string;
  name: string;
  human: AnimatedHuman;
  x: number;
  z: number;
  vx: number;
  vz: number;
  yaw: number;
  homeX: number;
  homeZ: number;
  hp: number;
  maxHp: number;
  cash: number;
  robbed: boolean;
  personality: NpcPersonality;
  state: NpcBehavior;
  stateTimer: number;
  actionState: HumanActionState;
  actionTimer: number;
  attackCooldown: number;
  walkSpeed: number;
  lodTick: number;
  line: string;
}

interface PoliceUnit {
  id: number;
  rig: VehicleRig;
  x: number;
  z: number;
  yaw: number;
  vx: number;
  vz: number;
  speed: number;
  patrolAngle: number;
  wheelSpin: number;
  role: 'chase' | 'intercept';
  ramCooldown: number;
}

export interface WorldCallbacks {
  onTelemetry: (data: WorldTelemetry) => void;
  onReachBeacon: () => void;
  onInteractHotspot: (hotspotId: string) => void;
  onInteriorChange: (interiorId: InteriorId) => void;
  onBusted: () => void;
  onArrested?: (fine: number, charges: string) => void;
  onCashDelta?: (delta: number, reason: string) => void;
  onHeatChange: (heat: number) => void;
  onToast: (msg: string) => void;
  onCollectEvidence?: (count: number) => void;
  onInterceptDrone?: () => void;
  onJobMarkerInteract?: () => void;
  onVehicleDamage?: (amount: number) => void;
  onRowdyAmbushCleared?: () => void;
}

const ROAD_COORDS = [-180, -120, -60, 0, 60, 120, 180];
const _dayNightColorA = new THREE.Color();
const _dayNightColorB = new THREE.Color();
const _dayNightMix = new THREE.Color();

const SAFEHOUSE_ORIGIN = new THREE.Vector3(-18, 22, -18);
const MOTHERS_ORIGIN = new THREE.Vector3(-145, 48, 145);
const PUMP_ORIGIN = new THREE.Vector3(148, 48, 145);
const APEX_ORIGIN = new THREE.Vector3(145, 62, -145);

const CITIZEN_NAMES = [
  'Kiran', 'Meera', 'Rohan', 'Ananya', 'Dev', 'Priya', 'Siddharth', 'Nisha',
  'Arjun', 'Kavya', 'Vikram', 'Deepa', 'Nikhil', 'Sana', 'Tarun', 'Riya',
  'Manoj', 'Lakshmi', 'Harish', 'Shreya', 'Varun', 'Asha', 'Kunal', 'Divya',
];

const CITIZEN_STREET_LINES = [
  '“Monsoon drains in Old Rona are backed up again. City Hall pockets the relief funds.”',
  '“STF checkpoints doubled near Koramangala-9 tonight. Keep your head down.”',
  '“Best filter coffee on Silk Grid is right at the corner stall before midnight.”',
  '“Word is Mayor Shenoy’s convoy heads toward Dockside Pump House after dark.”',
  '“Careful crossing the avenues—night cabs barely slow down on wet asphalt.”',
  '“Lost half my savings to a fake cyber-bank call last week. Watch your phone.”',
  '“Power flickered twice along the viaduct. Storm surge must be rising.”',
  '“If you’re looking for quick rides, half the bikes near the plaza are unlocked.”',
];

const _camTargetPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _activePlayerPos = new THREE.Vector3();
const _roadDummy = new THREE.Object3D();

export class NagaraWorld {
  private container: HTMLElement;
  private callbacks: WorldCallbacks;
  private renderer: THREE.WebGLRenderer;
  private composer!: EffectComposer;
  private bloomPass!: UnrealBloomPass;
  private retroPipeline!: RetroPixelPipeline;
  private retroVegetation!: RetroVegetationSystem;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextures;
  private assetBank: CC0AssetBank | null = null;
  private cc0Loaded = false;

  private isSoftwareGl = false;
  private gpuRenderer = 'WebGL2';
  private graphicsQuality: GraphicsQuality = 'high';
  private bloomEnabled = true;
  private lowFpsDurationSec = 0;
  private lastFrameTimeMs = 16.6;
  private policeState: PoliceAiState = 'idle';
  private policeHasLos = false;
  private policeLastKnownPos = new THREE.Vector2(0, 0);
  private policeSearchAngle = 0;
  private policeLosLostSec = 0;
  private disposed = false;
  private paused = false;

  // Atmosphere & Lighting (Smooth 0.8s Cyber Night <-> Daytime Vivid Transition)
  private skyDome!: THREE.Mesh;
  private skyMat!: THREE.MeshBasicMaterial;
  private dynamicSky!: DynamicSkyRig;
  private birdFlocks!: BirdFlockRig;
  private campaignLandmarks!: CampaignLandmarksRig;
  private daytimeClouds!: DaytimeCloudsRig;
  private hitStopTimer = 0;
  private rowdyAmbushIds = new Set<string>();
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private playerNightLight!: THREE.PointLight;
  private vehicleHeadlight!: THREE.SpotLight;
  private headlightBeamMesh!: THREE.Mesh;
  private roadDetailMeshes: THREE.InstancedMesh[] = [];
  private neonPools: { light: THREE.PointLight; baseIntensity: number }[] = [];
  private fog!: THREE.FogExp2;
  private timeOfDay: TimeOfDay = 'night';
  private dayBlend = 0;
  private targetDayBlend = 0;

  // Driving Assistance, Steering Smoothing & Camera Stabilization
  private drivingSettings: DrivingAssistSettings = loadDrivingSettings();
  private steerInputSmoothed = 0;
  private chaseLookAheadX = 0;
  private chaseLookAheadZ = 0;
  private chaseObstructionScale = 1.0;

  // Infinite 5x5 Procedural City Streaming
  private chunkManager!: WorldChunkManager;
  private coreRoadMat!: THREE.MeshStandardMaterial;

  // Rain & Expanded 5-Stage Flood Crisis
  private rainEnabled = true;
  private floodEnabled = false;
  private floodStage = 0; // 0 Clear, 1 Heavy Rain, 2 Rising, 3 Severe, 4 Crisis, 5 Recovery
  private powerRestored = false;
  private rainPoints!: THREE.Points;
  private floodMesh!: THREE.Mesh;
  private floodDebris: { mesh: THREE.Mesh; phase: number; driftX: number; driftZ: number }[] = [];
  private waterSprayPoints: THREE.Points | null = null;
  private floodY = -1.2;

  // Player (Articulated Detective Raka Rig + Signature Cloth Cape Physics)
  private playerRoot = new THREE.Group();
  private playerHuman: ExtendedHuman | null = null;
  private wardrobeConfig: WardrobeConfig = {
    outfitId: 'classic',
    coatHex: '#181A20',
    capeStyle: 'full',
    accessory: 'glasses',
  };
  private playerOutfitIdx = 0;
  private playerPos = new THREE.Vector3();
  private playerVelX = 0;
  private playerVelY = 0;
  private playerVelZ = 0;
  private playerYaw = 0;
  private prevPlayerYaw = 0;
  private grounded = true;
  private isCrouching = false;
  private crouchToggled = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private jumpPhase: JumpPhase = 'grounded';
  private landingRecoveryTimer = 0;
  private peakAirVelY = 0;
  private jumpKeyCode = 'Space';
  private mouseSensitivity = 1.0;

  // Vehicle Telemetry, Health, Mods & Active Repeatable Job Marker
  private vehicleHealth = 100;
  private currentGear = 1;
  private handbrakeActive = false;
  private engineStalled = false;
  private vehicleMods: VehicleModConfig = { ...DEFAULT_VEHICLE_MODS };
  private jobBeaconGroup: THREE.Group | null = null;
  private jobMarker: { x: number; z: number; label: string; colorHex?: number } | null = null;

  // Player Health, Stamina, Combat & Smooth Vehicle Entry Transition
  private playerHealth = 100;
  private playerMaxHealth = 100;
  private playerStamina = 100;
  private lastDamageTime = -10;
  private combatAction: HumanActionState = 'normal';
  private combatTimer = 0;
  private combatDuration = 0.34;
  private comboStep = 0;
  private comboResetTimer = 0;
  private dodgeDirX = 0;
  private dodgeDirZ = 0;
  private invulnTimer = 0;
  private isBlocking = false;
  private rightMouseDown = false;
  private mouseDownX = 0;
  private mouseDownY = 0;
  private mouseMovedDist = 0;

  // 6-Weapon Arsenal, Armor, Pixel Bullet Tracers & Vehicle Smoke/Fire FX
  private weaponInventory: WeaponInventoryState = createInitialWeaponInventory();
  private muzzleFlashLight: THREE.PointLight | null = null;
  private muzzleFlashTimer = 0;
  private fireCooldown = 0;
  private reloadTimer = 0;
  private hitMarkerTimer = 0;
  private bulletTracers: { mesh: THREE.Mesh; life: number; maxLife: number }[] = [];
  private smokePuffs: { mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number; maxLife: number }[] = [];
  private smokeSpawnAccum = 0;

  private vehicleEnterTimer = 0;
  private pendingEnterVehicle: DrivableVehicle | null = null;

  // Animated Interior NPCs (Mother, Shenoy, ACP Raghav, STF Guards)
  private interiorNpcs: AnimatedHuman[] = [];
  private apexShenoyNpc: AnimatedHuman | null = null;
  private safehouseFanMesh: THREE.Object3D | null = null;

  // Spring-arm Third-Person Camera
  private camYaw = Math.PI;
  private camPitch = 0.22;
  private camDist = 5.6;
  private camCurrentPos = new THREE.Vector3(-18, 25, -12);
  private draggingMouse = false;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private camShake = 0;

  // World entities
  private colliders: BuildingCollider[] = [];
  private vehicles: DrivableVehicle[] = [];
  private activeVehicle: DrivableVehicle | null = null;
  private floodRigUnlocked = false;
  private traffic: TrafficCar[] = [];
  private pedestrians: Pedestrian[] = [];
  private policeUnits: PoliceUnit[] = [];

  // 11 Enterable Interiors & Door Portals
  private currentInterior: InteriorId = 'SAFEHOUSE';
  private safehouse!: SafehouseInteriorRig;
  private mothersHouse!: SimpleInteriorRig;
  private pumpHouse!: SimpleInteriorRig;
  private apexFloor14!: SimpleInteriorRig;
  private extraInteriors: Partial<Record<ExtraInteriorId, SimpleInteriorRig>> = {};
  private doorPortals: DoorPortal[] = [];
  private nearPortal: DoorPortal | null = null;
  private nearHotspotId: string | null = null;
  private nearHotspotLabel: string | null = null;
  private nearNpc: Pedestrian | null = null;
  private nearStealthTarget: Pedestrian | null = null;
  private npcDialog: { speaker: string; text: string; until: number } | null = null;

  // Mission Beacon, Custom Waypoint, M07 Rogue Courier Drone & Open-World Evidence Chips
  private beaconGroup!: THREE.Group;
  private beaconPos: { x: number; z: number } | null = null;
  private beaconLabel = '';
  private customWaypoint: { x: number; z: number; label: string } | null = null;
  private droneGroup: THREE.Group | null = null;
  private droneRotors: THREE.Object3D[] = [];
  private droneActive = false;
  private droneIntercepted = false;
  private droneAngle = 0;
  private dronePos = new THREE.Vector3(96, 5.2, -88);
  private evidenceChips: { mesh: THREE.Mesh; x: number; z: number; collected: boolean }[] = [];
  private evidenceCollected = 0;

  // Heat, Wanted, Pursuit & Arrest Sequence
  private heat = 0;
  private bustedProgress = 0;
  private closestPoliceDist = 999;
  private evadeTimer = 0;
  private lastCrimeCharges = 'Disturbing the Peace';
  private arrestState: ArrestState | null = null;
  private arrestCameraAngle = 0;

  // Grey Morality Theme & Pump House Stealth Systems
  private alignmentScore = -15;
  private alignmentEvadeMultiplier = 1.0;
  private pumpStealthState: 'calm' | 'investigating' | 'stunned' = 'calm';
  private pumpInvestigateTimer = 0;
  private pumpStunTimer = 0;
  private pumpBlackoutActive = false;
  private pumpAuditLured = false;
  private pumpGuardStates: { baseX: number; baseZ: number; baseYaw: number; yaw: number; stunned: boolean; stunTimer: number }[] = [
    { baseX: -2.6, baseZ: -1.4, baseYaw: 0.25, yaw: 0.25, stunned: false, stunTimer: 0 },
    { baseX: 3.4, baseZ: -1.2, baseYaw: -0.35, yaw: -0.35, stunned: false, stunTimer: 0 },
  ];
  private noiseRings: { mesh: THREE.Mesh; age: number; duration: number; maxRadius: number }[] = [];
  private noiseRingGeo = new THREE.RingGeometry(0.75, 1.0, 28);
  private sprintNoiseCooldown = 0;

  // Cutscene Director
  private cutsceneShot: CutsceneShot = null;
  private cutsceneTime = 0;

  // Input state
  private keys: Record<string, boolean> = {};

  // Loop & FPS Telemetry
  private lastTime = performance.now();
  private frameCounter = 0;
  private fpsAccum = 0;
  private measuredFps = 60;
  private telemetryTimer = 0;
  private animId = 0;
  private elapsedTotal = 0;
  private stolenSeq = 0;

  constructor(container: HTMLElement, callbacks: WorldCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    const gl = this.renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const r = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      this.gpuRenderer = r || 'WebGL2';
      this.isSoftwareGl = /swiftshader|llvmpipe|software|mesa offscreen/i.test(r);
    }

    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#080c16');
    this.fog = new THREE.FogExp2('#0b101d', 0.0048);
    this.scene.fog = this.fog;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.scene.environmentIntensity = 0.26;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.15, 1400);

    // Subtle, grounded post-processing bloom (only high-threshold headlights, traffic lights & signs glow softly)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    const bloomRes = this.isSoftwareGl
      ? new THREE.Vector2(Math.max(256, Math.floor(w / 2)), Math.max(256, Math.floor(h / 2)))
      : new THREE.Vector2(w, h);
    this.bloomPass = new UnrealBloomPass(bloomRes, 0.26, 0.38, 1.05);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // Modular, non-destructive Fake-2D Retro Pixel-Art Pipeline (dormant until toggled)
    this.retroPipeline = new RetroPixelPipeline(this.renderer, w, h, loadRetroConfig());

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.chunkManager = new WorldChunkManager(this.scene, this.textures);
    this.playerRoot.userData.retroRole = 'player';
    this.scene.add(this.playerRoot);

    // Spawn Raka immediately with articulated detective rig & cloth cape physics (zero delay!)
    const rakaRig = createRakaDetectiveRig(this.textures.fabricBump, this.wardrobeConfig);
    this.playerHuman = rakaRig;
    this.playerRoot.add(rakaRig.root);

    this.setupSkyAndLighting();
    this.buildBaseTerrainAndRoads();
    this.buildEnterableInteriorShells();
    this.buildWeatherAndFlood();
    this.buildMissionBeacon();
    this.buildRogueDroneAndEvidence();
    if (this.skyDome) this.skyDome.userData.retroSkipMaterial = true;
    if (this.floodMesh) this.floodMesh.userData.retroSkipMaterial = true;
    this.retroVegetation = new RetroVegetationSystem(this.scene, (x, z) => getInfiniteGroundHeightAt(x, z));
    this.retroVegetation.setEnabled(
      this.retroPipeline.isEnabled() && this.retroPipeline.getConfig().vegetationSpriteMode
    );

    this.enterInterior('SAFEHOUSE', true);
    this.applyDayBlendVisuals(0);
    this.setTimeMode('night');

    // Load all local open-source CC0 .glb packs and assemble grounded infinite RONA megacity
    loadCC0AssetBank().then((bank) => {
      if (this.disposed) return;
      this.assetBank = bank;
      this.cc0Loaded = true;
      this.chunkManager.setAssetBank(bank);
      this.chunkManager.update(this.playerPos.x, this.playerPos.z, true);
      this.populateCC0CityAndFlyovers(bank);
      this.populateCC0InteriorsAndActors(bank);
      this.spawnCC0PlayerAndFleet(bank);
      this.spawnCC0PedestriansAndPolice(bank);
      if (this.floodRigUnlocked) {
        this.spawnFloodRigMesh(bank);
      }
      if (this.cutsceneShot) {
        this.setCutsceneShot(this.cutsceneShot);
      }
      if (this.retroPipeline.isEnabled()) {
        this.retroPipeline.applyRetroMaterials(this.scene, this.playerRoot);
      }
    });

    this.bindEvents();
    this.lastTime = performance.now();
    this.scheduleNextFrame();
  }

  /* ==========================================================================
   * 1. CINEMATIC GROUNDED LIGHTING, NIGHT SKY & TIME OF DAY
   * ======================================================================== */

  private setupSkyAndLighting() {
    this.dynamicSky = createDynamicSkyDome(this.scene);
    this.skyDome = this.dynamicSky.dome;
    this.skyMat = new THREE.MeshBasicMaterial({ map: this.textures.skyNight, side: THREE.BackSide, fog: false });
    this.daytimeClouds = createDaytimeClouds(this.scene);
    this.birdFlocks = createAnimatedBirdFlocks(this.scene);
    this.campaignLandmarks = buildCampaignWorldLandmarks(this.scene);

    // Cool night sky bounce -> bright vivid daylight hemisphere bounce
    this.hemiLight = new THREE.HemisphereLight(0x3a4d78, 0x0e131e, 0.62);
    this.scene.add(this.hemiLight);

    // Directional moon/sun light with crisp real-time shadows following player across infinite chunks
    this.sunLight = new THREE.DirectionalLight(0x9ec5f0, 0.85);
    this.sunLight.position.set(-110, 175, -85);
    this.sunLight.castShadow = true;
    const mapSize = this.isSoftwareGl ? 512 : 2048;
    this.sunLight.shadow.mapSize.set(mapSize, mapSize);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 650;
    const d = 190;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Protagonist Nighttime Soft Warm Environmental Visibility Glow Light (follows Raka smoothly)
    this.playerNightLight = new THREE.PointLight(0xffdfb0, 12, 24, 1.5);
    this.playerNightLight.position.set(0, 3.2, 0);
    this.scene.add(this.playerNightLight);

    // Single Shared Vehicle Headlight Rig (illuminates the road ahead at night/dusk/storm with zero light spam)
    this.vehicleHeadlight = new THREE.SpotLight(0xfff1d6, 0, 42, Math.PI / 4.2, 0.65, 1.4);
    this.vehicleHeadlight.position.set(0, 1.2, 0);
    this.vehicleHeadlight.target.position.set(0, 0.2, 16);
    this.vehicleHeadlight.castShadow = false;
    this.scene.add(this.vehicleHeadlight);
    this.scene.add(this.vehicleHeadlight.target);

    // Subtle soft road-cone ground pool projected ahead of the active vehicle (retro + 3D readable)
    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 128;
    beamCanvas.height = 128;
    const bctx = beamCanvas.getContext('2d');
    if (bctx) {
      const grad = bctx.createRadialGradient(64, 120, 4, 64, 72, 92);
      grad.addColorStop(0, 'rgba(255, 244, 214, 0.52)');
      grad.addColorStop(0.45, 'rgba(255, 232, 186, 0.22)');
      grad.addColorStop(1, 'rgba(255, 224, 170, 0.0)');
      bctx.fillStyle = grad;
      bctx.beginPath();
      bctx.moveTo(46, 126);
      bctx.lineTo(82, 126);
      bctx.lineTo(122, 8);
      bctx.lineTo(6, 8);
      bctx.closePath();
      bctx.fill();
    }
    const beamTex = new THREE.CanvasTexture(beamCanvas);
    beamTex.colorSpace = THREE.SRGBColorSpace;
    const beamGeo = new THREE.PlaneGeometry(7.2, 18.5);
    beamGeo.rotateX(-Math.PI / 2);
    beamGeo.translate(0, 0, 9.6);
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    beamMat.userData.retroSkipMaterial = true;
    this.headlightBeamMesh = new THREE.Mesh(beamGeo, beamMat);
    this.headlightBeamMesh.visible = false;
    this.headlightBeamMesh.userData.retroSkipMaterial = true;
    this.scene.add(this.headlightBeamMesh);

    // Muzzle flash / explosion dynamic burst light
    this.muzzleFlashLight = new THREE.PointLight(0xffb444, 0, 14, 1.6);
    this.scene.add(this.muzzleFlashLight);

    // Balanced realistic streetlamp pools (warm sodium amber + subtle street accents)
    const poolDefs: [number, number, number, number, number, number][] = [
      [-16, 7.8, -16, 0xffd29d, 18, 32],
      [0, 9.2, 0, 0xffb35c, 22, 36],
      [-60, 9.0, -60, 0x7dd3fc, 16, 34],
      [60, 9.0, -60, 0xffc078, 18, 34],
      [0, 9.0, -60, 0xffb35c, 18, 34],
      [0, 9.0, 60, 0xfda4af, 15, 32],
      [-60, 9.0, 0, 0xffb35c, 18, 32],
      [60, 9.0, 0, 0x93c5fd, 16, 32],
      [145, 10.0, -130, 0xf472b6, 20, 38],
      [120, 9.0, -120, 0x67e8f9, 18, 34],
      [-145, 9.5, -130, 0xffc078, 18, 36],
      [148, 9.0, 130, 0xffb35c, 18, 34],
      [-145, 8.5, 134, 0xc4b5fd, 16, 34],
    ];
    poolDefs.forEach(([x, y, z, col, intensity, dist]) => {
      const pt = new THREE.PointLight(col, intensity, dist, 1.85);
      pt.position.set(x, y, z);
      this.scene.add(pt);
      this.neonPools.push({ light: pt, baseIntensity: intensity });
    });
  }

  private applyDayBlendVisuals(blend: number) {
    const t = THREE.MathUtils.clamp(blend, 0, 1);

    // Sky background & fog: Night (0) -> Warm Amber Sunset (0.45) -> Vivid Bengaluru Day (1.0)
    const sunsetWeight = Math.max(0, 1 - Math.abs(t - 0.45) / 0.38);
    _dayNightColorA.setHex(0x080c16);
    _dayNightColorB.setHex(0x68acec);
    _dayNightMix.copy(_dayNightColorA).lerp(_dayNightColorB, t);
    if (sunsetWeight > 0.05) {
      _dayNightColorA.setHex(0xd96b38);
      _dayNightMix.lerp(_dayNightColorA, sunsetWeight * 0.42);
    }
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(_dayNightMix);
    } else {
      this.scene.background = _dayNightMix.clone();
    }

    // Fog: moody indigo night <-> warm dusk amber <-> crisp sunlit horizon haze
    _dayNightColorA.setHex(0x0b101d);
    _dayNightColorB.setHex(0x95ccf5);
    this.fog.color.copy(_dayNightColorA).lerp(_dayNightColorB, t);
    if (sunsetWeight > 0.05) {
      _dayNightColorA.setHex(0xc96f3b);
      this.fog.color.lerp(_dayNightColorA, sunsetWeight * 0.48);
    }
    this.fog.density = THREE.MathUtils.lerp(0.0044, 0.0013, t);

    // Directional Sun/Moon color & intensity
    _dayNightColorA.setHex(0x9ec5f0);
    _dayNightColorB.setHex(0xfff6e2);
    this.sunLight.color.copy(_dayNightColorA).lerp(_dayNightColorB, t);
    if (sunsetWeight > 0.05) {
      _dayNightColorA.setHex(0xff9c52);
      this.sunLight.color.lerp(_dayNightColorA, sunsetWeight * 0.65);
    }
    this.sunLight.intensity = THREE.MathUtils.lerp(0.88, 2.55, t);

    // Hemisphere bounce + subtle Grey Alignment world lighting tint
    _dayNightColorA.setHex(0x3a4d78);
    _dayNightColorB.setHex(0xbae0ff);
    this.hemiLight.color.copy(_dayNightColorA).lerp(_dayNightColorB, t);
    if (this.alignmentScore > 25) {
      // Robin Hood: subtle golden-amber solidarity bounce
      _dayNightColorA.setHex(0xf59e0b);
      this.hemiLight.color.lerp(_dayNightColorA, 0.16);
    } else if (this.alignmentScore < -25) {
      // Selfish Thief: subtle crimson neon paranoia tint
      _dayNightColorA.setHex(0xf43f5e);
      this.hemiLight.color.lerp(_dayNightColorA, 0.16);
    }
    _dayNightColorA.setHex(0x0e131e);
    _dayNightColorB.setHex(0x3f4c5e);
    this.hemiLight.groundColor.copy(_dayNightColorA).lerp(_dayNightColorB, t);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.62, 1.05, t);

    // Exposure & Bloom: 1.08 / 0.28 at Night <-> 1.25 / 0.06 in Daytime Vivid
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(1.08, 1.25, t);
    this.scene.environmentIntensity = THREE.MathUtils.lerp(0.28, 0.78, t);
    this.bloomPass.strength = THREE.MathUtils.lerp(0.28, 0.06, t);

    // Streetlamp point pools dim cleanly in daytime
    const poolScale = Math.max(0, 1 - t * 1.35);
    for (let i = 0; i < this.neonPools.length; i++) {
      const p = this.neonPools[i];
      p.light.visible = poolScale > 0.02;
      p.light.intensity = p.baseIntensity * poolScale;
    }

    if (this.coreRoadMat) {
      this.coreRoadMat.emissiveIntensity = THREE.MathUtils.lerp(0.22, 0.04, t);
    }
    this.chunkManager?.setDaytimeBlend(t);
    soundEngine.setDaytimeAmbience(t);
  }

  public setTimeMode(mode: TimeOfDay) {
    this.timeOfDay = mode;
    this.targetDayBlend = mode === 'day' ? 1 : mode === 'dusk' ? 0.45 : 0;
  }

  public setTimeOfDay(isNight: boolean) {
    this.setTimeMode(isNight ? 'night' : 'day');
  }

  public cycleTimeOfDay(): TimeOfDay {
    const next: TimeOfDay =
      this.timeOfDay === 'night' ? 'dusk' : this.timeOfDay === 'dusk' ? 'day' : 'night';
    this.setTimeMode(next);
    return next;
  }

  public syncCampaignWorldVisuals(state: CampaignBranchState) {
    this.campaignLandmarks?.setClinicsRestored(state.clinicsRestored);
    this.campaignLandmarks?.setSheltersRestored(state.sheltersRestored);
    this.campaignLandmarks?.setDamOpened(state.damOpened);
    if (state.damOpened) {
      this.setFloodStage(0);
      this.setFlood(false);
      this.setRain(false);
    }
  }

  public triggerDamOpeningCinematic() {
    this.campaignLandmarks?.setDamOpened(true);
    this.setFloodStage(0);
    this.setFlood(false);
    this.setRain(false);
    this.setTimeMode('day');
    this.callbacks.onToast('SPILLWAY CANALS OPENED! Floodwaters are receding across Old Rona!');
  }

  public spawnShadyWardRowdies() {
    this.rowdyAmbushIds.clear();
    const base = CAMPAIGN_COORDS.SHADY_VAULT_04;
    const offsets: [number, number, string][] = [
      [-6.5, -10.5, 'Shady Ward Enforcer'],
      [6.5, -10.5, 'Syndicate Brawler'],
      [-4.2, -14.0, 'Vault Bruiser'],
      [4.5, -13.5, 'Alley Lookout'],
    ];
    offsets.forEach(([ox, oz, label], idx) => {
      const id = `rowdy_ambush_${idx}`;
      this.rowdyAmbushIds.add(id);
      const existing = this.pedestrians.find((p) => p.id === id);
      if (existing) {
        existing.x = base.x + ox;
        existing.z = base.z + oz;
        existing.hp = 68;
        existing.maxHp = 68;
        existing.state = 'fight';
        existing.stateTimer = 90;
        existing.robbed = false;
        existing.human.root.position.set(existing.x, 0, existing.z);
        return;
      }
      const human = createCharacterRig('civilian');
      human.root.position.set(base.x + ox, 0, base.z + oz);
      this.scene.add(human.root);
      this.pedestrians.push({
        id,
        name: label,
        human,
        x: base.x + ox,
        z: base.z + oz,
        vx: 0,
        vz: 0,
        yaw: 0,
        homeX: base.x + ox,
        homeZ: base.z + oz,
        hp: 68,
        maxHp: 68,
        cash: 11250,
        robbed: false,
        personality: 'brave',
        state: 'fight',
        stateTimer: 90,
        actionState: 'normal',
        actionTimer: 0,
        attackCooldown: 0.9 + idx * 0.35,
        walkSpeed: 4.1,
        lodTick: 0,
        line: '“Hand over the bearer-bonds from Vault #04!”',
      });
    });
    this.callbacks.onToast('ROWDY AMBUSH! Subdue all 4 Shady Ward enforcers [LMB/J Punch · Space/L Dodge · RMB/K Block]!');
  }

  /* ==========================================================================
   * 2. WET ASPHALT AVENUES, SIDEWALKS, EASTERN CANAL & PORTALS
   * ======================================================================== */

  private buildBaseTerrainAndRoads() {
    // Exact 360x360 core ground ([-180..180]) tiles seamlessly with infinite 120m outer chunks!
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 360),
      new THREE.MeshStandardMaterial({
        map: this.textures.sidewalk,
        roughness: 0.86,
        metalness: 0.08,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Rain-slicked dark asphalt with clear markings and restrained emissive (zero neon track glare)
    const roadMat = new THREE.MeshStandardMaterial({
      map: this.textures.asphalt,
      roughnessMap: this.textures.asphaltRoughness,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: this.textures.asphaltEmissive,
      emissiveIntensity: 0.14,
      roughness: 0.88,
      metalness: 0.18,
    });
    this.coreRoadMat = roadMat;
    ROAD_COORDS.forEach((c) => {
      const roadZ = new THREE.Mesh(new THREE.PlaneGeometry(14, 374), roadMat);
      roadZ.rotation.x = -Math.PI / 2;
      roadZ.position.set(c, 0.03, 0);
      roadZ.receiveShadow = true;
      this.scene.add(roadZ);

      const roadX = new THREE.Mesh(new THREE.PlaneGeometry(374, 14), roadMat);
      roadX.rotation.x = -Math.PI / 2;
      roadX.position.set(0, 0.035, c);
      roadX.receiveShadow = true;
      this.scene.add(roadX);
    });

    // Instanced Road Readability Props (1 draw call each): Cat's-eye shoulder reflectors, crosswalk bars & flood-zone warning bollards
    this.buildInstancedRoadNavigationCues();

    const addPortal = (
      id: Exclude<InteriorId, 'EXTERIOR'>,
      label: string,
      doorPos: THREE.Vector3,
      exitPos: THREE.Vector3,
      color: number
    ) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.35, 0.075, 10, 28),
        new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.85 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(doorPos.x, 0.12, doorPos.z);
      this.scene.add(ring);
      this.doorPortals.push({ id, label, exteriorPos: doorPos, exitPos, ringMesh: ring });
    };

    // 4 Hero Story Interiors + 7 Functional City Interiors = All 11 Enterable RONA Locations!
    addPortal('SAFEHOUSE', 'Enter Raka’s Safehouse Apartment', new THREE.Vector3(-18, 0, -18), new THREE.Vector3(-15, 0, -14), 0x38bdf8);
    addPortal('APEX_FLOOR14', 'Enter Apex Tower — Floor 14 Executive Suite', new THREE.Vector3(145, 0, -133), new THREE.Vector3(145, 0, -129), 0xf43f5e);
    addPortal('PUMP_HOUSE', 'Enter Rona Municipal Pump House', new THREE.Vector3(148, 0, 134), new THREE.Vector3(148, 0, 130), 0xf59e0b);
    addPortal('MOTHERS_HOUSE', 'Enter Raka’s Mother’s House', new THREE.Vector3(-145, 0, 138), new THREE.Vector3(-145, 0, 134), 0xa855f7);

    EXTRA_INTERIOR_CONFIGS.forEach((cfg) => {
      addPortal(cfg.id, cfg.doorLabel, cfg.doorPos.clone(), cfg.exitPos.clone(), cfg.ringColor);
    });
  }

  private buildInstancedRoadNavigationCues() {
    // 1. Subtle roadside cat's-eye curb reflectors along all 60m avenues (keeps road boundaries crisp in flood & night)
    const reflectorPositions: [number, number][] = [];
    for (const roadCoord of ROAD_COORDS) {
      for (let d = -168; d <= 168; d += 12) {
        if (ROAD_COORDS.some((cross) => Math.abs(d - cross) < 9.5)) continue;
        reflectorPositions.push([roadCoord - 6.85, d], [roadCoord + 6.85, d]);
        reflectorPositions.push([d, roadCoord - 6.85], [d, roadCoord + 6.85]);
      }
    }
    const reflGeo = new THREE.BoxGeometry(0.28, 0.14, 0.42);
    const reflMat = new THREE.MeshStandardMaterial({
      color: 0xe2b646,
      emissive: 0xd99b26,
      emissiveIntensity: 0.55,
      roughness: 0.35,
    });
    const reflInst = new THREE.InstancedMesh(reflGeo, reflMat, reflectorPositions.length);
    reflInst.userData.retroNoFade = true;
    for (let i = 0; i < reflectorPositions.length; i++) {
      _roadDummy.position.set(reflectorPositions[i][0], 0.09, reflectorPositions[i][1]);
      _roadDummy.rotation.set(0, 0, 0);
      _roadDummy.scale.set(1, 1, 1);
      _roadDummy.updateMatrix();
      reflInst.setMatrixAt(i, _roadDummy.matrix);
    }
    reflInst.instanceMatrix.needsUpdate = true;
    reflInst.computeBoundingSphere();
    this.scene.add(reflInst);
    this.roadDetailMeshes.push(reflInst);

    // 2. Crisp Junction Crosswalk Bars at core intersections (4 sides x 4 stripes per junction)
    const cwTransforms: { x: number; z: number; rotY: number }[] = [];
    for (const rx of [-120, -60, 0, 60, 120]) {
      for (const rz of [-120, -60, 0, 60, 120]) {
        for (const offset of [-4.2, -1.6, 1.6, 4.2]) {
          cwTransforms.push({ x: rx + offset, z: rz - 8.6, rotY: 0 });
          cwTransforms.push({ x: rx + offset, z: rz + 8.6, rotY: 0 });
          cwTransforms.push({ x: rx - 8.6, z: rz + offset, rotY: Math.PI / 2 });
          cwTransforms.push({ x: rx + 8.6, z: rz + offset, rotY: Math.PI / 2 });
        }
      }
    }
    const cwGeo = new THREE.PlaneGeometry(1.15, 2.5);
    cwGeo.rotateX(-Math.PI / 2);
    const cwMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      emissive: 0x334155,
      emissiveIntensity: 0.16,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const cwInst = new THREE.InstancedMesh(cwGeo, cwMat, cwTransforms.length);
    cwInst.userData.retroNoFade = true;
    for (let i = 0; i < cwTransforms.length; i++) {
      const t = cwTransforms[i];
      _roadDummy.position.set(t.x, 0.052, t.z);
      _roadDummy.rotation.set(0, t.rotY, 0);
      _roadDummy.scale.set(1, 1, 1);
      _roadDummy.updateMatrix();
      cwInst.setMatrixAt(i, _roadDummy.matrix);
    }
    cwInst.instanceMatrix.needsUpdate = true;
    cwInst.computeBoundingSphere();
    this.scene.add(cwInst);
    this.roadDetailMeshes.push(cwInst);

    // 3. Flood-Zone Warning Bollards along the northern boundary of low-lying Old Rona / Dockside basins (z ≈ 22)
    const bollardCoords: [number, number][] = [];
    for (const rx of ROAD_COORDS) {
      bollardCoords.push([rx - 7.8, 22], [rx + 7.8, 22], [rx - 7.8, 82], [rx + 7.8, 82]);
    }
    const bolGeo = new THREE.CylinderGeometry(0.16, 0.2, 1.05, 6);
    const bolMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      emissive: 0xa16207,
      emissiveIntensity: 0.42,
      roughness: 0.5,
    });
    const bolInst = new THREE.InstancedMesh(bolGeo, bolMat, bollardCoords.length);
    bolInst.userData.retroNoFade = true;
    for (let i = 0; i < bollardCoords.length; i++) {
      _roadDummy.position.set(bollardCoords[i][0], 0.55, bollardCoords[i][1]);
      _roadDummy.rotation.set(0, 0, 0);
      _roadDummy.scale.set(1, 1, 1);
      _roadDummy.updateMatrix();
      bolInst.setMatrixAt(i, _roadDummy.matrix);
    }
    bolInst.instanceMatrix.needsUpdate = true;
    bolInst.computeBoundingSphere();
    this.scene.add(bolInst);
    this.roadDetailMeshes.push(bolInst);
  }

  /* ==========================================================================
   * 3. REAL CC0 3D CITY: BUILDINGS, FLYOVERS, STREETLAMPS, STALLS & TREES
   * ======================================================================== */

  private populateCC0CityAndFlyovers(bank: CC0AssetBank) {
    const skyscraperKeys = ['building-skyscraper-a', 'building-skyscraper-b', 'building-skyscraper-c', 'building-skyscraper-d', 'building-skyscraper-e'];
    const commercialKeys = ['building-a', 'building-b', 'building-c', 'building-d', 'building-e', 'building-f', 'building-g', 'building-h'];
    const suburbanKeys = ['building-type-a', 'building-type-b', 'building-type-c', 'building-type-d', 'building-type-e', 'building-type-f'];
    const industrialKeys = ['ind-building-a', 'ind-building-c', 'ind-building-e', 'ind-building-g'];
    const treeKeys = ['tree_detailed', 'tree_detailed_dark', 'tree_oak', 'tree_oak_dark'];
    const bushKeys = ['plant_bushDetailed', 'plant_bushLarge'];

    // Balanced readable neon signage (crisp architectural signs, not blinding bloom slabs)
    const horizBillboardMats = this.textures.billboards.map(
      (tex) =>
        new THREE.MeshStandardMaterial({
          map: tex,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: tex,
          emissiveIntensity: 1.08,
          roughness: 0.32,
          side: THREE.DoubleSide,
        })
    );
    const vertBillboardMats = this.textures.verticalBillboards.map(
      (tex) =>
        new THREE.MeshStandardMaterial({
          map: tex,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: tex,
          emissiveIntensity: 1.05,
          roughness: 0.32,
          side: THREE.DoubleSide,
        })
    );

    // A. ELEVATED DARK CONCRETE FLYOVER / HYPER-METRO VIADUCT
    const flyoverZ = -60;
    let pillarIdx = 0;
    for (let fx = -168; fx <= 168; fx += 14) {
      const seg = cloneCyberpunkRoadProp(bank.roads['road-bridge'], [14, 3.2, 12], 'flyover', this.textures, pillarIdx);
      if (seg) {
        seg.position.set(fx, 8.8, flyoverZ);
        seg.rotation.y = Math.PI / 2;
        this.scene.add(seg);
      }
      if (Math.abs(fx % 42) < 1 && !ROAD_COORDS.some((r) => Math.abs(r - fx) < 10)) {
        const pillar = cloneCyberpunkRoadProp(bank.roads['bridge-pillar-wide'], [14, 18.5, 14], 'pillar', this.textures, pillarIdx);
        if (pillar) {
          pillar.position.set(fx, 0, flyoverZ);
          pillar.rotation.y = Math.PI / 2;
          this.scene.add(pillar);
        }
        pillarIdx++;
      }
    }
    const rampW = cloneCyberpunkRoadProp(bank.roads['road-slant'], [14, 17, 24], 'flyover', this.textures, 0);
    if (rampW) {
      rampW.position.set(-188, 0, flyoverZ);
      rampW.rotation.y = -Math.PI / 2;
      this.scene.add(rampW);
    }
    const rampE = cloneCyberpunkRoadProp(bank.roads['road-slant'], [14, 17, 24], 'flyover', this.textures, 1);
    if (rampE) {
      rampE.position.set(188, 0, flyoverZ);
      rampE.rotation.y = Math.PI / 2;
      this.scene.add(rampE);
    }
    [-90, 30, 90].forEach((sx, idx) => {
      const sign = cloneCyberpunkRoadProp(bank.roads['sign-highway-wide'], 14, 'sign', this.textures, idx);
      if (sign) {
        sign.position.set(sx, 10.0, flyoverZ);
        sign.rotation.y = Math.PI / 2;
        this.scene.add(sign);
      }
      const gantrySign = new THREE.Mesh(
        new THREE.PlaneGeometry(11.0, 3.4),
        horizBillboardMats[idx % horizBillboardMats.length]
      );
      gantrySign.position.set(sx, 15.6, flyoverZ + 6.4);
      this.scene.add(gantrySign);
    });

    // B. GROUNDED CYBERPUNK BUILDINGS ACROSS ALL 5 DISTRICTS
    const blockCenters = [-150, -90, -30, 30, 90, 150];

    blockCenters.forEach((bx, ix) => {
      blockCenters.forEach((bz, iz) => {
        const isHeroPlot =
          (Math.abs(bx + 30) < 2 && Math.abs(bz + 30) < 2) ||
          (Math.abs(bx - 150) < 2 && Math.abs(bz + 150) < 2) ||
          (Math.abs(bx + 150) < 2 && Math.abs(bz + 150) < 2) ||
          (Math.abs(bx - 150) < 2 && Math.abs(bz - 150) < 2) ||
          (Math.abs(bx + 150) < 2 && Math.abs(bz - 150) < 2);
        if (isHeroPlot) return;

        const district = this.getDistrictAt(bx, bz);
        const seed = (ix * 13 + iz * 29 + 7) % 23;
        const rot = ((seed % 4) * Math.PI) / 2;

        let modelKey = commercialKeys[seed % commercialKeys.length];
        let style: CyberpunkBuildingStyle = 'silk';
        let scale: number | [number, number, number] = 22;
        let halfFootprint = 12;
        let approxHeight = 26;

        if (district === 'Koramangala-9') {
          modelKey = skyscraperKeys[seed % skyscraperKeys.length];
          style = 'tech';
          const s = 17 + (seed % 4) * 3.2;
          scale = [s, s * 1.15, s];
          halfFootprint = s * 0.68;
          approxHeight = s * 3.1;
        } else if (district === 'Civic Plaza') {
          modelKey = commercialKeys[(seed + 2) % commercialKeys.length];
          style = 'civic';
          scale = [25, 20 + (seed % 3) * 4, 25];
          halfFootprint = 13.5;
          approxHeight = 26;
        } else if (district === 'Dockside') {
          modelKey = industrialKeys[seed % industrialKeys.length];
          style = 'industrial';
          scale = 12.5;
          halfFootprint = 13.5;
          approxHeight = 16;
        } else if (district === 'Old Rona') {
          modelKey = suburbanKeys[seed % suburbanKeys.length];
          style = 'old_rona';
          scale = 14.5;
          halfFootprint = 10;
          approxHeight = 12;
        } else {
          const useSky = seed % 3 === 0;
          modelKey = useSky ? skyscraperKeys[seed % skyscraperKeys.length] : commercialKeys[seed % commercialKeys.length];
          style = useSky ? 'tech' : 'silk';
          scale = useSky ? [15, 16, 15] : [22, 20 + (seed % 4) * 3, 22];
          halfFootprint = 12;
          approxHeight = useSky ? 42 : 25;
        }

        const building = cloneCyberpunkBuilding(bank.buildings[modelKey], scale, style, this.textures, seed, false);
        if (building) {
          building.position.set(bx, 0, bz);
          building.rotation.y = rot;
          this.scene.add(building);

          this.colliders.push({
            minX: bx - halfFootprint,
            maxX: bx + halfFootprint,
            minZ: bz - halfFootprint,
            maxZ: bz + halfFootprint,
            height: approxHeight,
          });

          if (district === 'Silk Grid' || district === 'Koramangala-9') {
            if (seed % 3 === 0) {
              const sign = new THREE.Mesh(
                new THREE.PlaneGeometry(11.6, 5.4),
                horizBillboardMats[seed % horizBillboardMats.length]
              );
              sign.position.set(bx, Math.min(approxHeight - 5, 16), bz + halfFootprint + 0.7);
              this.scene.add(sign);
            }
            if (approxHeight > 22 && seed % 2 === 1) {
              const vSign = new THREE.Mesh(
                new THREE.PlaneGeometry(3.0, 11.5),
                vertBillboardMats[(seed + ix) % vertBillboardMats.length]
              );
              vSign.position.set(bx + halfFootprint + 0.8, Math.min(approxHeight * 0.56, 15), bz + halfFootprint * 0.45);
              vSign.rotation.y = Math.PI / 2;
              this.scene.add(vSign);
            }
          }
        }

        if (district === 'Dockside' && seed % 2 === 0) {
          const cont = cloneCyberpunkBuilding(
            bank.buildings[seed % 4 === 0 ? 'shipping-container-a' : 'shipping-container-b'],
            9.5,
            'industrial',
            this.textures,
            seed,
            false
          );
          if (cont) {
            cont.position.set(bx + 15, 0, bz - 8);
            cont.rotation.y = Math.PI / 2;
            this.scene.add(cont);
          }
        }
      });
    });

    // C. 5 HERO LANDMARK BUILDINGS
    const shBuilding = cloneCyberpunkBuilding(bank.buildings['building-skyscraper-b'], [16, 12.5, 16], 'silk', this.textures, 0, false);
    if (shBuilding) {
      shBuilding.position.set(-30, 0, -30);
      this.scene.add(shBuilding);
      this.colliders.push({ minX: -41, maxX: -19, minZ: -41, maxZ: -19, height: 34 });
      const shSign = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 5.2), horizBillboardMats[0]);
      shSign.position.set(-30, 14.5, -18.2);
      this.scene.add(shSign);
    }

    const apexBuilding = cloneCyberpunkBuilding(bank.buildings['building-skyscraper-a'], [22, 26, 22], 'tech', this.textures, 3, false);
    if (apexBuilding) {
      apexBuilding.position.set(150, 0, -150);
      this.scene.add(apexBuilding);
      this.colliders.push({ minX: 135, maxX: 165, minZ: -165, maxZ: -135, height: 74 });
      const apexSign = new THREE.Mesh(new THREE.PlaneGeometry(15.5, 7.2), horizBillboardMats[3]);
      apexSign.position.set(150, 32, -134.2);
      this.scene.add(apexSign);
    }

    const civicBuilding = cloneCyberpunkBuilding(bank.buildings['building-e'], [32, 24, 28], 'civic', this.textures, 5, false);
    if (civicBuilding) {
      civicBuilding.position.set(-150, 0, -150);
      this.scene.add(civicBuilding);
      this.colliders.push({ minX: -168, maxX: -132, minZ: -164, maxZ: -136, height: 28 });
    }

    const pumpBuilding = cloneCyberpunkBuilding(bank.buildings['ind-building-e'], [15, 14, 15], 'industrial', this.textures, 2, false);
    if (pumpBuilding) {
      pumpBuilding.position.set(150, 0, 150);
      this.scene.add(pumpBuilding);
      this.colliders.push({ minX: 135, maxX: 165, minZ: 137, maxZ: 163, height: 18 });
    }
    const tank = cloneCyberpunkBuilding(bank.buildings['detail-tank-large'], 12, 'industrial', this.textures, 4, false);
    if (tank) {
      tank.position.set(170, 0, 152);
      this.scene.add(tank);
    }

    const momBuilding = cloneCyberpunkBuilding(bank.buildings['building-type-b'], [15, 14, 15], 'old_rona', this.textures, 1, false);
    if (momBuilding) {
      momBuilding.position.set(-150, 0, 150);
      this.scene.add(momBuilding);
      this.colliders.push({ minX: -160, maxX: -140, minZ: 140, maxZ: 160, height: 12 });
    }

    // D. STREETLAMPS, TRAFFIC SIGNALS, NATURAL TREES & STREET VENDOR KIOSKS
    let propIdx = 0;
    for (let x = -180; x <= 180; x += 60) {
      for (let z = -180; z <= 180; z += 60) {
        const tl = cloneCyberpunkRoadProp(bank.roads['traffic-light'], 11, 'traffic_light', this.textures, propIdx);
        if (tl) {
          tl.position.set(x + 8.4, 0, z + 8.4);
          this.scene.add(tl);
        }

        const lamp = cloneCyberpunkRoadProp(bank.roads['light-curved'], 11, 'lamp', this.textures, propIdx);
        if (lamp) {
          lamp.position.set(x - 8.4, 0, z + 28);
          lamp.rotation.y = Math.PI / 2;
          this.scene.add(lamp);
        }

        const tKey = treeKeys[propIdx % treeKeys.length];
        const tree = cloneCyberpunkFoliage(bank.nature[tKey], 5.6 + (propIdx % 3) * 1.1, this.textures, false, propIdx);
        if (tree) {
          tree.position.set(x + 10.5, 0, z - 24);
          tree.rotation.y = propIdx * 1.1;
          this.scene.add(tree);
        }

        const bush = cloneCyberpunkFoliage(bank.nature[bushKeys[propIdx % bushKeys.length]], 3.0, this.textures, true, propIdx);
        if (bush) {
          bush.position.set(x - 10.2, 0, z - 18);
          this.scene.add(bush);
        }

        propIdx++;
      }
    }

    // 14 Realistic Street Food / Cyber-Kiosk Stalls lining Silk Grid, Old Rona & Plaza sidewalks
    const stallSpots: [number, number, number][] = [
      [-11.5, -28, Math.PI / 2],
      [11.5, -18, -Math.PI / 2],
      [-48.5, -16, Math.PI / 2],
      [11.5, 22, -Math.PI / 2],
      [-11.5, 36, Math.PI / 2],
      [48.5, -24, -Math.PI / 2],
      [71.5, -18, Math.PI / 2],
      [-71.5, 24, -Math.PI / 2],
      [-131.5, 118, Math.PI / 2],
      [108.5, -108, -Math.PI / 2],
      [131.5, -82, Math.PI / 2],
      [-108.5, -86, -Math.PI / 2],
      [26, 11.5, Math.PI],
      [-26, -11.5, 0],
    ];
    stallSpots.forEach(([sx, sz, rot], idx) => {
      const stall = createStreetVendorStall(idx);
      stall.position.set(sx, 0, sz);
      stall.rotation.y = rot;
      this.scene.add(stall);
      this.colliders.push({
        minX: sx - 1.6,
        maxX: sx + 1.6,
        minZ: sz - 1.6,
        maxZ: sz + 1.6,
        height: 2.6,
      });
    });

    // Natural urban park trees across Old Rona & Civic Plaza
    for (let i = 0; i < 32; i++) {
      const inOldRona = i < 18;
      const tx = inOldRona ? -195 + ((i * 23) % 140) : -195 + ((i * 29) % 140);
      const tz = inOldRona ? 45 + ((i * 31) % 140) : -195 + ((i * 37) % 140);
      if (ROAD_COORDS.some((r) => Math.abs(r - tx) < 11 || Math.abs(r - tz) < 11)) continue;
      if (this.hitsBuilding(tx, tz, 2.5)) continue;
      const t = cloneCyberpunkFoliage(bank.nature[treeKeys[i % treeKeys.length]], 6.0 + (i % 3) * 0.85, this.textures, false, i);
      if (t) {
        t.position.set(tx, 0, tz);
        t.rotation.y = i * 0.9;
        this.scene.add(t);
      }
    }

    // Infinite procedural 5x5 chunks seamlessly replace any fixed distant skyline wall!
  }

  /* ==========================================================================
   * 4. FOUR ENTERABLE INTERIORS FURNISHED WITH REAL KENNEY FURNITURE KIT GLBs
   * ======================================================================== */

  private buildEnterableInteriorShells() {
    this.safehouse = buildSafehouseInterior(this.textures, SAFEHOUSE_ORIGIN);
    this.mothersHouse = buildMothersHouseInterior(this.textures, MOTHERS_ORIGIN);
    this.pumpHouse = buildPumpHouseInterior(this.textures, PUMP_ORIGIN);
    this.apexFloor14 = buildApexFloor14Interior(this.textures, APEX_ORIGIN);

    this.scene.add(
      this.safehouse.group,
      this.mothersHouse.group,
      this.pumpHouse.group,
      this.apexFloor14.group
    );

    EXTRA_INTERIOR_CONFIGS.forEach((cfg) => {
      const rig = buildExtraInteriorRoom(cfg, null);
      this.extraInteriors[cfg.id] = rig;
      this.scene.add(rig.group);
    });
  }

  private populateCC0InteriorsAndActors(bank: CC0AssetBank) {
    const placeProp = (
      parent: THREE.Group,
      key: string,
      x: number,
      y: number,
      z: number,
      scale: number,
      rotY = 0
    ) => {
      const m = cloneStaticGLB(bank.interior[key], scale, true, true);
      if (!m) return null;
      m.position.set(x, y, z);
      m.rotation.y = rotY;
      parent.add(m);
      return m;
    };

    // 1. SAFEHOUSE APARTMENT
    this.safehouse.placeholderProps.visible = false;
    placeProp(this.safehouse.group, 'desk', -4.6, 0, -4.5, 2.2, 0);
    placeProp(this.safehouse.group, 'computerScreen', -5.0, 0.88, -4.6, 2.2, 0.2);
    placeProp(this.safehouse.group, 'computerScreen', -4.15, 0.88, -4.6, 2.2, -0.2);
    placeProp(this.safehouse.group, 'computerKeyboard', -4.6, 0.88, -4.2, 2.2, 0);
    placeProp(this.safehouse.group, 'chairDesk', -4.6, 0, -3.55, 2.1, Math.PI);
    placeProp(this.safehouse.group, 'loungeSofaLong', -2.1, 0, 1.45, 2.2, Math.PI);
    placeProp(this.safehouse.group, 'tableCoffeeGlass', -1.9, 0, -0.1, 2.1, 0);
    placeProp(this.safehouse.group, 'lampRoundFloor', -6.8, 0, 1.8, 2.2, 0);
    placeProp(this.safehouse.group, 'pottedPlant', -6.5, 0, 5.1, 2.6, 0);
    placeProp(this.safehouse.group, 'pottedPlant', 6.5, 0, 5.1, 2.6, 0);
    placeProp(this.safehouse.group, 'bedDouble', 5.4, 0, -4.1, 1.45, 0);
    placeProp(this.safehouse.group, 'bookcaseClosedDoors', 7.1, 0, -1.2, 2.1, -Math.PI / 2);
    placeProp(this.safehouse.group, 'kitchenCabinet', 5.2, 0, 1.9, 2.0, Math.PI);
    placeProp(this.safehouse.group, 'kitchenFridgeLarge', 7.0, 0, 1.9, 2.1, Math.PI);
    placeProp(this.safehouse.group, 'kitchenCoffeeMachine', 5.2, 0.96, 1.9, 2.0, Math.PI);
    const fanGlb = placeProp(this.safehouse.group, 'ceilingFan', -2.2, 3.65, -0.8, 2.8, 0);
    if (fanGlb) {
      this.safehouse.ceilingFan.visible = false;
      this.safehouseFanMesh = fanGlb;
    }

    // 2. MOTHER'S HOUSE
    if (this.mothersHouse.placeholderProps) this.mothersHouse.placeholderProps.visible = false;
    placeProp(this.mothersHouse.group, 'loungeSofaLong', -3.2, 0, -4.5, 2.2, 0);
    placeProp(this.mothersHouse.group, 'sideTable', -0.9, 0, -4.5, 2.1, 0);
    placeProp(this.mothersHouse.group, 'laptop', -0.9, 0.78, -4.5, 2.0, 0.25);
    placeProp(this.mothersHouse.group, 'table', 3.2, 0, -1.0, 2.1, 0);
    placeProp(this.mothersHouse.group, 'chairCushion', 3.2, 0, -2.1, 2.0, 0);
    placeProp(this.mothersHouse.group, 'chairCushion', 3.2, 0, 0.1, 2.0, Math.PI);
    placeProp(this.mothersHouse.group, 'televisionModern', 0.5, 0, -5.2, 2.2, 0);
    placeProp(this.mothersHouse.group, 'pottedPlant', -5.8, 0, 4.5, 2.4, 0);
    placeProp(this.mothersHouse.group, 'lampRoundFloor', 5.8, 0, 4.2, 2.2, 0);

    if (this.mothersHouse.mother) this.mothersHouse.mother.root.visible = false;
    const motherNpc = createCharacterRig('mother', 0, this.textures.fabricBump);
    motherNpc.root.position.set(-2.2, 0, -3.1);
    motherNpc.root.rotation.y = 0.45;
    this.mothersHouse.group.add(motherNpc.root);
    this.interiorNpcs.push(motherNpc);

    // 3. RONA PUMP HOUSE
    if (this.pumpHouse.shenoy) this.pumpHouse.shenoy.root.visible = false;
    this.pumpHouse.stfGuards?.forEach((g) => (g.root.visible = false));
    placeProp(this.pumpHouse.group, 'desk', 0, 0, -1.1, 2.2, 0);
    placeProp(this.pumpHouse.group, 'computerScreen', 0, 0.88, -1.1, 2.2, 0);

    const pumpShenoy = createCharacterRig('shenoy', 1, this.textures.fabricBump);
    pumpShenoy.root.position.set(1.8, 0, -2.0);
    pumpShenoy.root.rotation.y = -0.35;
    this.pumpHouse.group.add(pumpShenoy.root);
    this.interiorNpcs.push(pumpShenoy);

    [-2.2, 3.4].forEach((gx, i) => {
      const guard = createCharacterRig('stf', i, this.textures.fabricBump);
      guard.root.position.set(gx, 0, -1.6);
      guard.root.rotation.y = i === 0 ? 0.35 : -0.45;
      this.pumpHouse.group.add(guard.root);
      this.interiorNpcs.push(guard);
    });

    // 4. APEX TOWER FLOOR 14
    if (this.apexFloor14.shenoy) this.apexFloor14.shenoy.root.visible = false;
    if (this.apexFloor14.raghav) this.apexFloor14.raghav.root.visible = false;
    this.apexFloor14.stfGuards?.forEach((g) => (g.root.visible = false));
    placeProp(this.apexFloor14.group, 'chairDesk', 0, 0, 1.2, 2.2, Math.PI);
    placeProp(this.apexFloor14.group, 'pottedPlant', 7.4, 0, 5.6, 2.5, 0);
    placeProp(this.apexFloor14.group, 'lampRoundFloor', -5.4, 0, 5.6, 2.3, 0);

    const apexShenoy = createCharacterRig('shenoy', 2, this.textures.fabricBump);
    apexShenoy.root.position.set(0, 0, 1.0);
    apexShenoy.root.rotation.y = Math.PI;
    this.apexFloor14.group.add(apexShenoy.root);
    this.interiorNpcs.push(apexShenoy);
    this.apexShenoyNpc = apexShenoy;

    const raghav = createCharacterRig('commander', 0, this.textures.fabricBump);
    raghav.root.position.set(0, 0, -5.2);
    this.apexFloor14.group.add(raghav.root);
    this.interiorNpcs.push(raghav);

    [-2.0, 2.0].forEach((sx, i) => {
      const stf = createCharacterRig('stf', i + 2, this.textures.fabricBump);
      stf.root.position.set(sx, 0, -5.0);
      this.apexFloor14.group.add(stf.root);
      this.interiorNpcs.push(stf);
    });

    // 5. Furnish & staff the 7 extra functional city interiors with articulated NPCs
    EXTRA_INTERIOR_CONFIGS.forEach((cfg, idx) => {
      const rig = this.extraInteriors[cfg.id];
      if (!rig) return;
      placeProp(rig.group, 'chairDesk', 0, 0, -3.4, 2.0, 0);
      placeProp(rig.group, 'pottedPlant', -4.5, 0, -3.7, 2.2, 0);
      const role =
        cfg.id === 'POLICE_HQ'
          ? 'commander'
          : cfg.id === 'MAYORS_OFFICE'
            ? 'shenoy'
            : 'civilian';
      const attendant = createCharacterRig(role, 20 + idx, this.textures.fabricBump);
      attendant.root.position.set(0, 0, -3.15);
      rig.group.add(attendant.root);
      this.interiorNpcs.push(attendant);
    });
  }

  /* ==========================================================================
   * 5. REALISTIC PLAYER, MULTI-CLASS FLEET, TRAFFIC, LIVING NPCs & STF UNITS
   * ======================================================================== */

  private spawnCC0PlayerAndFleet(bank: CC0AssetBank) {
    // Upgrade Raka seamlessly to the real Mixamo rigged SkinnedMesh humanoid with sculpted trench, sunglasses & left-shoulder cloth cape!
    const heroGlb = createHeroRakaGLBRig(bank, this.textures.fabricBump, this.wardrobeConfig);
    if (heroGlb) {
      if (this.playerHuman) {
        this.playerRoot.remove(this.playerHuman.root);
      }
      this.playerHuman = heroGlb;
      this.playerRoot.add(heroGlb.root);
      heroGlb.applyWardrobe?.(this.wardrobeConfig);
    }

    const addVehicle = (
      id: string,
      type: VehicleAudioCategory,
      label: string,
      modelKey: string,
      scale: number,
      x: number,
      z: number,
      yaw: number,
      maxSpeed: number,
      accel: number,
      turnRate: number,
      opts?: { bodyTint?: number; isCyberCab?: boolean; isFloodRig?: boolean }
    ) => {
      const rig =
        type === 'moto'
          ? createCyberpunkMotorcycleRig(opts?.bodyTint ?? 0x991b1b)
          : createGLBVehicleRig(bank, modelKey, scale, opts);
      if (!rig) return;
      rig.root.position.set(x, 0, z);
      rig.root.rotation.y = yaw;
      this.scene.add(rig.root);
      this.vehicles.push({
        id,
        type,
        label,
        rig,
        x,
        z,
        yaw,
        vx: 0,
        vz: 0,
        steerAngle: 0,
        maxSpeed,
        accel,
        brakeForce: type === 'sport' ? 40 : type === 'moto' ? 38 : type === 'truck' ? 24 : 33,
        turnRate,
        pitch: 0,
        roll: 0,
        bounceY: 0,
        bounceVel: 0,
        wheelSpin: 0,
        radius: type === 'moto' ? 1.1 : type === 'truck' || type === 'rig' ? 2.25 : 1.85,
      });
    };

    // Flagship + Curbside Parked Fleet across all 5 districts (Sports Cars, Motorcycles, Taxis, Sedans, Vans, Trucks)
    addVehicle('sport_silk', 'sport', 'RONA GT-R Street Coupe', 'sedan-sports', 1.72, -7.2, -23, 0, 48, 28, 2.45, {
      bodyTint: 0x1b2434,
    });
    addVehicle('moto_silk', 'moto', 'Kuro-900 Street Bike', 'moto', 1.0, -7.5, -17.5, 0.25, 45, 31, 3.1, {
      bodyTint: 0x991b1b,
    });
    addVehicle('taxi_silk', 'auto', 'RONA City Cyber Cab', 'taxi', 1.66, -7.2, -11, 0, 33, 21, 2.75, {
      isCyberCab: true,
    });
    addVehicle('hatch_k9', 'car', 'Koramangala EV Hatchback', 'hatchback-sports', 1.68, 126, -124, Math.PI, 36, 22, 2.5, {
      bodyTint: 0x1e3a5f,
    });
    addVehicle('moto_k9', 'moto', 'Apex Carbon Superbike', 'moto', 1.0, 134, -126, -Math.PI / 2, 47, 33, 3.15, {
      bodyTint: 0x1e293b,
    });
    addVehicle('race_civic', 'sport', 'Civic Turbo GT', 'race', 1.75, -125, -122, 0, 50, 30, 2.4, {
      bodyTint: 0xb45309,
    });
    addVehicle('suv_old', 'car', 'Old Rona Urban SUV', 'suv', 1.7, -125, 125, 0, 34, 20, 2.35, {
      bodyTint: 0x2d3748,
    });
    addVehicle('van_silk', 'car', 'City Metro Shuttle Van', 'van', 1.74, 7.2, 22, Math.PI, 29, 17, 2.1, {
      bodyTint: 0x334155,
    });
    addVehicle('truck_dock', 'truck', 'Dockside Freight Rig', 'truck', 1.88, 127, 118, Math.PI / 2, 26, 14, 1.85, {
      bodyTint: 0x3f3f46,
    });

    // Additional parked curbside cars around the city for realistic density & theft opportunities
    const parkedDefs: [string, VehicleAudioCategory, string, string, number, number, number, number][] = [
      ['park_1', 'car', 'Midnight Sedan', 'sedan', 7.2, -36, Math.PI, 0x222938],
      ['park_2', 'sport', 'Valkyrie Sport Coupe', 'sedan-sports', 52.8, -18, 0, 0x7f1d1d],
      ['park_3', 'car', 'Delivery Cargo Van', 'delivery', -52.8, 18, Math.PI, 0x374151],
      ['park_4', 'auto', 'Silk Grid Night Taxi', 'taxi', 7.2, 42, Math.PI, 0xd97706],
      ['park_5', 'car', 'Executive SUV', 'suv-luxury', 67.2, -82, 0, 0x181c24],
      ['park_6', 'sport', 'Apex Track Racer', 'race', 112.8, -42, Math.PI, 0x1d4ed8],
      ['park_7', 'car', 'Compact Street Hatch', 'hatchback-sports', -67.2, -36, 0, 0x27352c],
      ['park_8', 'truck', 'Heavy Cargo Truck', 'truck', 67.2, 82, 0, 0x453528],
    ];
    parkedDefs.forEach(([id, type, label, key, x, z, yaw, tint]) => {
      addVehicle(
        id,
        type,
        label,
        key,
        key === 'truck' ? 1.86 : 1.66,
        x,
        z,
        yaw,
        type === 'sport' ? 46 : type === 'truck' ? 26 : 34,
        type === 'sport' ? 27 : type === 'truck' ? 14 : 20,
        type === 'sport' ? 2.45 : type === 'truck' ? 1.85 : 2.4,
        key === 'taxi' ? { isCyberCab: true } : { bodyTint: tint }
      );
    });

    // 32 Live City Traffic Vehicles (all stealable!) obeying traffic lights & road lanes
    const trafficSpec: { key: string; type: VehicleAudioCategory; label: string; scale: number; spd: number }[] = [
      { key: 'sedan', type: 'car', label: 'City Sedan', scale: 1.64, spd: 13.5 },
      { key: 'taxi', type: 'auto', label: 'RONA Night Cab', scale: 1.65, spd: 14.2 },
      { key: 'sedan-sports', type: 'sport', label: 'Turbo Street Coupe', scale: 1.7, spd: 16.5 },
      { key: 'suv', type: 'car', label: 'Metro SUV', scale: 1.68, spd: 12.8 },
      { key: 'van', type: 'car', label: 'Transit Van / Minibus', scale: 1.72, spd: 11.4 },
      { key: 'delivery', type: 'truck', label: 'Express Delivery Van', scale: 1.74, spd: 10.8 },
      { key: 'hatchback-sports', type: 'car', label: 'City EV Hatch', scale: 1.65, spd: 14.0 },
      { key: 'truck', type: 'truck', label: 'Heavy Freight Truck', scale: 1.86, spd: 9.6 },
    ];
    const trafficTints = [0x1f2937, 0x33222b, 0x1d2d44, 0x2d352e, 0x262936, 0x3b2c22, 0x1b263b, 0x451a1a];

    for (let i = 0; i < 32; i++) {
      const axis: 'x' | 'z' = i % 2 === 0 ? 'x' : 'z';
      const roadCoord = ROAD_COORDS[i % ROAD_COORDS.length];
      const dir: 1 | -1 = i % 4 < 2 ? 1 : -1;
      const laneOffset = dir === 1 ? 3.2 : -3.2;
      const coord = -195 + ((i * 29) % 390);
      const spec = trafficSpec[i % trafficSpec.length];
      const rig = createGLBVehicleRig(
        bank,
        spec.key,
        spec.scale,
        spec.key === 'taxi' ? { isCyberCab: true } : { bodyTint: trafficTints[i % trafficTints.length] }
      );
      if (!rig) continue;
      this.scene.add(rig.root);
      this.traffic.push({
        id: `traffic_${i}`,
        rig,
        type: spec.type,
        label: spec.label,
        modelKey: spec.key,
        axis,
        lanePos: roadCoord + laneOffset,
        coord,
        dir,
        baseSpeed: spec.spd + (i % 3) * 0.9,
        currentSpeed: spec.spd * 0.6,
        wheelSpin: 0,
        stunTimer: 0,
      });
    }
  }

  private spawnFloodRigMesh(bank: CC0AssetBank) {
    if (this.vehicles.some((v) => v.id === 'flood_rig')) return;
    const rig = createGLBVehicleRig(bank, 'suv-luxury', 1.95, { isFloodRig: true });
    if (!rig) return;
    rig.root.position.set(-7.2, 0, -4);
    this.scene.add(rig.root);
    this.vehicles.push({
      id: 'flood_rig',
      type: 'rig',
      label: 'Flood-Spec Heavy SUV/Rig',
      rig,
      x: -7.2,
      z: -4,
      yaw: 0,
      vx: 0,
      vz: 0,
      steerAngle: 0,
      maxSpeed: 39,
      accel: 23,
      brakeForce: 34,
      turnRate: 2.15,
      pitch: 0,
      roll: 0,
      bounceY: 0,
      bounceVel: 0,
      wheelSpin: 0,
      radius: 2.2,
    });
  }

  public unlockFloodRig() {
    this.floodRigUnlocked = true;
    if (this.assetBank) {
      this.spawnFloodRigMesh(this.assetBank);
    }
  }

  private spawnCC0PedestriansAndPolice(bank: CC0AssetBank) {
    // 56 Living Interactive City Pedestrians (walkers, sidewalk chatter pairs near stalls, street crossers)
    const personalities: NpcPersonality[] = ['timid', 'runner', 'brave', 'snitch'];
    const pedCount = 56;

    for (let i = 0; i < pedCount; i++) {
      // Zero robotic/swimming models — 10 authentic articulated RONA civilian archetypes!
      const human = createCharacterRig('civilian', i, this.textures.fabricBump);

      let x = 0;
      let z = 0;
      let vx = 0;
      let vz = 0;
      let state: NpcBehavior = 'walk';
      const walkSpeed = 1.45 + (i % 4) * 0.25;

      if (i < 16) {
        // Sidewalk cluster & stall patrons in central Silk Grid & nearby avenues so streets feel immediately alive!
        const spots: [number, number][] = [
          [-10.2, -25.5], [-10.0, -24.1], [10.0, -16.5], [10.1, -15.2],
          [-10.2, -8.0], [-10.0, 6.0], [10.0, 19.5], [10.2, 21.0],
          [-47.0, -14.5], [47.0, -22.5], [-24.0, -10.2], [24.0, 10.2],
          [-10.2, 34.0], [-10.0, 35.4], [10.2, -32.0], [-22.0, 10.2],
        ];
        [x, z] = spots[i];
        state = i % 3 === 0 ? 'walk' : 'stand';
        if (state === 'walk') {
          vz = (i % 2 === 0 ? 1 : -1) * walkSpeed;
        }
      } else {
        const road = ROAD_COORDS[i % ROAD_COORDS.length];
        const onZ = i % 2 === 0;
        const side = i % 4 < 2 ? 9.4 : -9.4;
        x = onZ ? road + side : -172 + ((i * 31) % 344);
        z = onZ ? -172 + ((i * 37) % 344) : road + side;
        const dir = i % 2 === 0 ? 1 : -1;
        state = i % 7 === 0 ? 'stand' : 'walk';
        vx = state === 'stand' ? 0 : onZ ? 0 : dir * walkSpeed;
        vz = state === 'stand' ? 0 : onZ ? dir * walkSpeed : 0;
      }

      const yaw = vx !== 0 || vz !== 0 ? Math.atan2(vx, vz) : (i % 2 === 0 ? 0.3 : Math.PI - 0.3);
      human.root.position.set(x, 0, z);
      human.root.rotation.y = yaw;
      this.scene.add(human.root);

      this.pedestrians.push({
        id: `ped_${i}`,
        name: CITIZEN_NAMES[i % CITIZEN_NAMES.length],
        human,
        x,
        z,
        vx,
        vz,
        yaw,
        homeX: x,
        homeZ: z,
        hp: 75,
        maxHp: 75,
        cash: 900 + (i % 7) * 550,
        robbed: false,
        personality: personalities[(i * 3 + 1) % personalities.length],
        state,
        stateTimer: 4 + (i % 6) * 2.2,
        actionState: 'normal',
        actionTimer: 0,
        attackCooldown: 0,
        walkSpeed,
        lodTick: i % 3,
        line: CITIZEN_STREET_LINES[i % CITIZEN_STREET_LINES.length],
      });
    }

    // 6 Smart STF Police Cruisers (4 primary pursuers + 2 roadblock interceptors)
    const startCoords: [number, number, 'chase' | 'intercept'][] = [
      [60, -60, 'chase'],
      [-60, 60, 'chase'],
      [120, 0, 'intercept'],
      [-120, -60, 'chase'],
      [0, -120, 'intercept'],
      [60, 120, 'chase'],
    ];
    startCoords.forEach(([px, pz, role], i) => {
      const rig = createGLBVehicleRig(bank, 'police', 1.78, { isPolice: true });
      if (!rig) return;
      rig.root.position.set(px, 0, pz);
      this.scene.add(rig.root);
      this.policeUnits.push({
        id: i,
        rig,
        x: px,
        z: pz,
        yaw: 0,
        vx: 0,
        vz: 0,
        speed: 0,
        patrolAngle: (i / startCoords.length) * Math.PI * 2,
        wheelSpin: 0,
        role,
        ramCooldown: 0,
      });
    });
  }

  /* ==========================================================================
   * 6. INTERIOR NAVIGATION, BLUEPRINT BOARD, RAIN, FLOOD & ARREST RESPAWN
   * ======================================================================== */

  public updateBlueprintBoard(fundedIds: string[]) {
    (['emp', 'rig', 'keys', 'saferoom'] as const).forEach((id) => {
      const mat = this.safehouse.blueprintLeds[id];
      const funded = fundedIds.includes(id);
      mat.color.setHex(funded ? 0x10b981 : 0xf43f5e);
      mat.emissive.setHex(funded ? 0x10b981 : 0xe11d48);
      mat.emissiveIntensity = funded ? 1.5 : 0.8;
    });
  }

  public cyclePlayerOutfit(): string {
    this.playerOutfitIdx = (this.playerOutfitIdx + 1) % RAKA_WARDROBE_PRESETS.length;
    const preset = RAKA_WARDROBE_PRESETS[this.playerOutfitIdx];
    this.applyWardrobe({
      ...this.wardrobeConfig,
      outfitId: preset.id,
      coatHex: preset.coatHex,
    });
    return preset.name;
  }

  public applyWardrobe(cfg: WardrobeConfig) {
    this.wardrobeConfig = { ...cfg };
    this.playerHuman?.applyWardrobe?.(cfg);
  }

  public setMouseSensitivity(s: number) {
    this.mouseSensitivity = Math.max(0.4, Math.min(2.2, s));
  }

  public setGraphicsQuality(quality: GraphicsQuality | 'balanced') {
    const normalized: GraphicsQuality = quality === 'balanced' ? 'medium' : quality;
    this.graphicsQuality = normalized;
    this.lowFpsDurationSec = 0;

    if (this.isSoftwareGl || normalized === 'low') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.bloomEnabled = false;
      this.camera.far = 260;
      this.chunkManager?.setChunkRadius(1);
    } else if (normalized === 'medium') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
      this.renderer.shadowMap.enabled = true;
      if (this.sunLight) {
        this.sunLight.shadow.mapSize.set(1024, 1024);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
      this.bloomEnabled = true;
      if (this.bloomPass) this.bloomPass.strength = 0.24;
      this.camera.far = 420;
      this.chunkManager?.setChunkRadius(2);
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      if (this.sunLight) {
        this.sunLight.shadow.mapSize.set(2048, 2048);
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
      this.bloomEnabled = true;
      if (this.bloomPass) this.bloomPass.strength = 0.34;
      this.camera.far = 620;
      this.chunkManager?.setChunkRadius(2);
    }
    this.camera.updateProjectionMatrix();
  }

  public setCustomWaypoint(wp: { x: number; z: number; label: string } | null) {
    this.customWaypoint = wp;
    if (wp) {
      this.beaconGroup.position.set(wp.x, 0, wp.z);
      this.beaconGroup.visible = true;
    } else if (this.beaconPos) {
      this.beaconGroup.position.set(this.beaconPos.x, 0, this.beaconPos.z);
      this.beaconGroup.visible = true;
    } else {
      this.beaconGroup.visible = false;
    }
  }

  public setDroneMissionActive(active: boolean) {
    this.droneActive = active;
    if (active) {
      this.droneIntercepted = false;
    }
    if (this.droneGroup) {
      this.droneGroup.visible = active && !this.droneIntercepted;
    }
  }

  public healPlayerFull() {
    this.playerHealth = this.playerMaxHealth;
    this.playerStamina = 100;
  }

  public spawnRequestedVehicle(kind: 'sport' | 'bike' | 'taxi' | 'suv' | 'flood_rig'): boolean {
    if (!this.assetBank) return false;
    if (this.currentInterior !== 'EXTERIOR') {
      this.exitInterior();
    }
    const basePx = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const basePz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
    const yaw = this.activeVehicle ? this.activeVehicle.yaw : this.playerYaw;

    // Pick a clear street spot ~8m ahead or on nearest 60m road coordinate
    let sx = basePx + Math.sin(yaw) * 8.5;
    let sz = basePz + Math.cos(yaw) * 8.5;
    if (this.hitsBuilding(sx, sz, 2.4)) {
      sx = Math.round(basePx / 60) * 60 + 3.2;
      sz = basePz + 6;
    }

    const specMap: Record<
      typeof kind,
      { type: VehicleAudioCategory; label: string; key: string; scale: number; maxSpd: number; accel: number; turn: number; opts?: { bodyTint?: number; isCyberCab?: boolean; isFloodRig?: boolean } }
    > = {
      sport: { type: 'sport', label: 'RONA Interceptor GT', key: 'sedan-sports', scale: 1.72, maxSpd: 48, accel: 29, turn: 2.5, opts: { bodyTint: 0x0f172a } },
      bike: { type: 'moto', label: 'Silk-9 Street Motorcycle', key: 'moto', scale: 1.0, maxSpd: 49, accel: 33, turn: 3.15, opts: { bodyTint: 0x991b1b } },
      taxi: { type: 'auto', label: 'Bengaluru Cyber-Cab', key: 'taxi', scale: 1.66, maxSpd: 36, accel: 22, turn: 2.7, opts: { isCyberCab: true } },
      suv: { type: 'car', label: 'Civic Armored SUV', key: 'suv-luxury', scale: 1.76, maxSpd: 39, accel: 22, turn: 2.35, opts: { bodyTint: 0x1e293b } },
      flood_rig: { type: 'rig', label: 'Flood-Spec Heavy Rig', key: 'suv-luxury', scale: 1.95, maxSpd: 42, accel: 25, turn: 2.2, opts: { isFloodRig: true } },
    };

    const s = specMap[kind];
    const rig =
      s.type === 'moto'
        ? createCyberpunkMotorcycleRig(s.opts?.bodyTint ?? 0x991b1b)
        : createGLBVehicleRig(this.assetBank, s.key, s.scale, s.opts);
    if (!rig) return false;

    rig.root.position.set(sx, 0, sz);
    rig.root.rotation.y = yaw;
    this.scene.add(rig.root);

    this.vehicles.push({
      id: `garage_${kind}_${Date.now()}`,
      type: s.type,
      label: s.label,
      rig,
      x: sx,
      z: sz,
      yaw,
      vx: 0,
      vz: 0,
      steerAngle: 0,
      maxSpeed: s.maxSpd,
      accel: s.accel,
      brakeForce: 36,
      turnRate: s.turn,
      pitch: 0,
      roll: 0,
      bounceY: 0,
      bounceVel: 0,
      wheelSpin: 0,
      radius: s.type === 'moto' ? 1.1 : s.type === 'rig' ? 2.2 : 1.85,
    });

    this.callbacks.onToast(`Garage Delivery: ${s.label} parked curbside nearby! Press [F] to drive.`);
    return true;
  }

  private detachPlayerFromVehicle(exitPos?: THREE.Vector3) {
    if (this.playerRoot.parent !== this.scene) {
      this.playerRoot.parent?.remove(this.playerRoot);
      this.scene.add(this.playerRoot);
    }
    this.playerRoot.scale.set(1, 1, 1);
    this.playerRoot.rotation.set(0, this.playerYaw, 0);
    if (exitPos) {
      this.playerPos.copy(exitPos);
      this.playerRoot.position.copy(exitPos);
    }
    this.playerRoot.visible = true;
    this.engineStalled = false;
    this.handbrakeActive = false;
  }

  public enterInterior(id: InteriorId, silent = false) {
    if (this.activeVehicle) {
      const prevType = this.activeVehicle.type;
      this.activeVehicle = null;
      this.detachPlayerFromVehicle();
      soundEngine.updateVehicleAudio(0, false, prevType, 0, 0);
      soundEngine.setRadioInVehicle(false);
    }
    this.pendingEnterVehicle = null;
    this.vehicleEnterTimer = 0;
    if (!silent) soundEngine.playDoorInteraction();

    this.currentInterior = id;
    if (id === 'EXTERIOR') {
      this.playerPos.set(-15, 0, -14);
      this.playerYaw = 0;
      this.camYaw = Math.PI;
    } else {
      const rig = this.getActiveInteriorRig(id)!;
      this.playerPos.copy(rig.origin).add(rig.spawnLocal);
      this.playerYaw = Math.PI;
      this.camYaw = 0;
      this.camCurrentPos.set(this.playerPos.x, this.playerPos.y + 2.5, this.playerPos.z + 4.4);
    }
    this.playerVelX = 0;
    this.playerVelY = 0;
    this.playerVelZ = 0;
    this.grounded = true;
    this.playerRoot.position.copy(this.playerPos);
    this.playerRoot.rotation.y = this.playerYaw;
    soundEngine.setRain(this.rainEnabled, id !== 'EXTERIOR');
    soundEngine.updateSpatialSiren(false, 999, 0);
    if (id === 'PUMP_HOUSE') {
      // Reset grace timers cleanly on entering Pump House
      this.pumpStealthState = 'calm';
      this.pumpInvestigateTimer = 0;
      this.pumpStunTimer = 0;
      this.pumpGuardStates.forEach((gs) => {
        gs.stunned = false;
        gs.stunTimer = 0;
      });
    }
    if (!silent) {
      this.callbacks.onInteriorChange(id);
    }
  }

  public setAlignmentTheme(alignment: number) {
    this.alignmentScore = Math.max(-100, Math.min(100, alignment));
    if (this.alignmentScore > 25) {
      this.alignmentEvadeMultiplier = 1.35;
    } else if (this.alignmentScore < -25) {
      this.alignmentEvadeMultiplier = 0.92;
    } else {
      this.alignmentEvadeMultiplier = 1.0;
    }
  }

  public setPumpBlackout(active: boolean) {
    this.pumpBlackoutActive = active;
    if (this.pumpHouse?.interiorLights) {
      this.pumpHouse.interiorLights.forEach((lt, idx) => {
        lt.intensity = active ? (idx === 0 ? 7 : 5) : (idx === 0 ? 42 : 38);
      });
    }
    if (this.pumpHouse?.guardCones) {
      const coneScale = active ? 0.5 : 1.0;
      this.pumpHouse.guardCones.forEach((cone) => {
        cone.scale.set(coneScale, 1, coneScale);
      });
    }
    if (active) {
      soundEngine.playTone(140, 0.35, 'sawtooth', 0.14);
      this.callbacks.onToast('Pump House plunged into blackout! Guard vision cones reduced by 50%.');
    } else {
      this.callbacks.onToast('Old Rona Maternity Clinic power stabilized. Pump House remains illuminated.');
    }
  }

  public triggerPumpAuditLure() {
    this.pumpAuditLured = true;
    this.pumpStealthState = 'calm';
    this.pumpInvestigateTimer = 0;
    if (this.pumpHouse?.shenoy) {
      this.pumpHouse.shenoy.root.position.set(4.8, 0, 1.8);
      this.pumpHouse.shenoy.root.rotation.y = 0.6;
    }
    // Turn guards away toward turbines so player has clear access
    this.pumpGuardStates.forEach((gs, idx) => {
      gs.baseYaw = idx === 0 ? Math.PI : Math.PI - 0.3;
      gs.yaw = gs.baseYaw;
    });
    if (this.pumpHouse?.hotspots) {
      const abductSpot = this.pumpHouse.hotspots.find((h) => h.id === 'PUMP_ABDUCT');
      if (abductSpot) {
        abductSpot.localPos.set(4.4, 0, 2.2);
        abductSpot.label = 'Lured Solo: Secure Mayor Shenoy at Loading Dock [E]';
      }
    }
    soundEngine.playPhoneRing();
    this.callbacks.onToast('Spoofed Vigilance Audit lure worked! Mayor Shenoy stepped solo toward the East Loading Dock.');
  }

  public throwFlashCanister() {
    if (this.currentInterior !== 'PUMP_HOUSE') return;
    soundEngine.playTone(980, 0.22, 'sine', 0.16);
    this.spawnNoiseRing(this.playerPos.x, this.playerPos.y + 0.12, this.playerPos.z, 9.5, 0xe0f2fe, 0.85);
    this.pumpStealthState = 'stunned';
    this.pumpInvestigateTimer = 0;
    this.pumpStunTimer = 8.0;
    this.pumpGuardStates.forEach((gs) => {
      gs.stunned = true;
      gs.stunTimer = 8.0;
    });
    this.callbacks.onToast('Flash-Canister deployed! Pump House STF guards stunned for 8s — alert cleared.');
  }

  public spawnNoiseRing(x: number, y: number, z: number, maxRadius = 6.0, colorHex = 0x38bdf8, duration = 0.72) {
    if (this.noiseRings.length >= 12) return;
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(this.noiseRingGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y + 0.08, z);
    mesh.scale.set(0.35, 0.35, 1);
    this.scene.add(mesh);
    this.noiseRings.push({ mesh, age: 0, duration, maxRadius });
  }

  private updateNoiseRings(dt: number) {
    for (let i = this.noiseRings.length - 1; i >= 0; i--) {
      const r = this.noiseRings[i];
      r.age += dt;
      const p = Math.min(1, r.age / r.duration);
      const rad = 0.35 + p * r.maxRadius;
      r.mesh.scale.set(rad, rad, 1);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.65;
      if (r.age >= r.duration) {
        this.scene.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.noiseRings.splice(i, 1);
      }
    }
  }

  private updatePumpHouseStealth(dt: number) {
    if (!this.pumpHouse?.stfGuards || !this.pumpHouse.guardCones) return;
    const origin = this.pumpHouse.origin;
    const localPx = this.playerPos.x - origin.x;
    const localPz = this.playerPos.z - origin.z;
    const playerSpeed = Math.hypot(this.playerVelX, this.playerVelZ);
    const isSprinting = playerSpeed > 5.4 && !this.isCrouching;

    if (isSprinting) {
      this.sprintNoiseCooldown -= dt;
      if (this.sprintNoiseCooldown <= 0) {
        this.sprintNoiseCooldown = 0.55;
        this.spawnNoiseRing(this.playerPos.x, this.playerPos.y, this.playerPos.z, 5.2, 0xf59e0b, 0.6);
      }
    }

    if (this.pumpStunTimer > 0) {
      this.pumpStunTimer = Math.max(0, this.pumpStunTimer - dt);
    }

    let spottedByAny = false;
    const effectiveRange = this.pumpBlackoutActive ? 2.8 : 5.4;

    this.pumpHouse.stfGuards.forEach((guard, idx) => {
      const gs = this.pumpGuardStates[idx];
      const cone = this.pumpHouse.guardCones?.[idx];
      if (!gs || !cone) return;

      if (gs.stunned) {
        gs.stunTimer = Math.max(0, gs.stunTimer - dt);
        guard.root.rotation.x = 0.32;
        if (gs.stunTimer <= 0) {
          gs.stunned = false;
          guard.root.rotation.x = 0;
        }
        (cone.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
        (cone.material as THREE.MeshBasicMaterial).opacity = 0.1;
        return;
      }

      guard.root.rotation.x = 0;
      const sweepOffset = this.pumpAuditLured ? 0.18 : 0.48;
      gs.yaw = gs.baseYaw + Math.sin(this.elapsedTotal * 0.85 + idx * 2.1) * sweepOffset;
      guard.root.rotation.y = gs.yaw;

      const gx = guard.root.position.x;
      const gz = guard.root.position.z;
      const dx = localPx - gx;
      const dz = localPz - gz;
      const dist = Math.hypot(dx, dz);

      const forwardX = Math.sin(gs.yaw);
      const forwardZ = Math.cos(gs.yaw);
      const dot = dist > 0.05 ? (dx * forwardX + dz * forwardZ) / dist : 1;

      const inVisionCone = dist < effectiveRange && dot > 0.72 && (!this.isCrouching || dist < effectiveRange * 0.72);
      const heardSprint = isSprinting && dist < 5.0;

      if (inVisionCone || heardSprint) {
        spottedByAny = true;
      }

      const coneMat = cone.material as THREE.MeshBasicMaterial;
      if (this.pumpStealthState === 'investigating') {
        coneMat.color.setHex(0xf59e0b);
        coneMat.opacity = 0.34;
      } else {
        coneMat.color.setHex(0x22c55e);
        coneMat.opacity = this.pumpBlackoutActive ? 0.18 : 0.24;
      }
    });

    const allStunned = this.pumpGuardStates.every((gs) => gs.stunned);
    if (allStunned) {
      this.pumpStealthState = 'stunned';
      this.pumpInvestigateTimer = 0;
      return;
    }

    if (spottedByAny) {
      if (this.pumpStealthState !== 'investigating') {
        this.pumpStealthState = 'investigating';
        this.pumpInvestigateTimer = 6.0;
        soundEngine.playTone(540, 0.18, 'triangle', 0.12);
        this.callbacks.onToast('STF Guard Investigating (6s grace window) — Press [G] Flash-Canister or [E] Shock-Baton!');
      } else {
        this.pumpInvestigateTimer = Math.max(0, this.pumpInvestigateTimer - dt);
        if (this.pumpInvestigateTimer <= 0) {
          // Soft stealth reset instead of bricking mission: add 1 star outside & stun-reset grace window
          this.pumpStealthState = 'calm';
          this.pumpInvestigateTimer = 0;
          this.setHeat(Math.max(this.heat, 2));
          soundEngine.playAlarm();
          this.callbacks.onToast('Pump House guard radioed dispatch (+2 Heat) — quickly stun or grab Shenoy!');
        }
      }
    } else if (this.pumpStealthState === 'investigating') {
      // Player slipped out of cone; cool down investigation cleanly
      this.pumpInvestigateTimer = Math.max(0, this.pumpInvestigateTimer - dt * 0.55);
      if (this.pumpInvestigateTimer <= 0) {
        this.pumpStealthState = 'calm';
      }
    } else {
      this.pumpStealthState = 'calm';
    }
  }

  public exitInterior() {
    if (this.currentInterior === 'EXTERIOR') return;
    const portal = this.doorPortals.find((p) => p.id === this.currentInterior);
    this.currentInterior = 'EXTERIOR';
    if (portal) {
      this.playerPos.copy(portal.exitPos);
    } else {
      this.playerPos.set(-15, 0, -14);
    }
    this.playerVelX = 0;
    this.playerVelY = 0;
    this.playerVelZ = 0;
    this.grounded = true;
    this.playerRoot.position.copy(this.playerPos);
    this.camCurrentPos.set(this.playerPos.x, this.playerPos.y + 3.2, this.playerPos.z + 6.0);
    soundEngine.setRain(this.rainEnabled, false);
    this.callbacks.onInteriorChange('EXTERIOR');
  }

  public completeArrestRespawn() {
    if (!this.arrestState) return;
    this.arrestState = null;
    this.bustedProgress = 0;
    this.heat = 0;
    this.evadeTimer = 0;
    this.playerHealth = this.playerMaxHealth;
    this.playerStamina = 100;
    this.combatAction = 'normal';
    this.combatTimer = 0;
    soundEngine.updateSpatialSiren(false, 999, 0);
    this.callbacks.onHeatChange(0);
    this.enterInterior('SAFEHOUSE', true);
    this.callbacks.onToast('Released from STF custody. Returned to Silk Grid Safehouse.');
  }

  private getActiveInteriorRig(id: InteriorId) {
    if (id === 'SAFEHOUSE') return this.safehouse;
    if (id === 'MOTHERS_HOUSE') return this.mothersHouse;
    if (id === 'PUMP_HOUSE') return this.pumpHouse;
    if (id === 'APEX_FLOOR14') return this.apexFloor14;
    if (isExtraInteriorId(id)) return this.extraInteriors[id] || null;
    return null;
  }

  private buildWeatherAndFlood() {
    const count = this.isSoftwareGl ? 600 : 1600;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 115;
      positions[i * 3 + 1] = Math.random() * 46;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 115;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xb8d4f0, size: 0.12, transparent: true, opacity: 0.45 });
    this.rainPoints = new THREE.Points(geo, mat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);

    this.floodMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(980, 980),
      new THREE.MeshStandardMaterial({
        color: 0x0a1c2e,
        transparent: true,
        opacity: 0.68,
        roughness: 0.18,
        metalness: 0.42,
        depthWrite: false,
      })
    );
    this.floodMesh.rotation.x = -Math.PI / 2;
    this.floodMesh.position.set(0, this.floodY, 80);
    this.scene.add(this.floodMesh);

    // Floating monsoon debris props visible during Flood Stages 2–4
    const crateGeo = new THREE.BoxGeometry(0.95, 0.34, 0.65);
    const barrelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.76, 8);
    barrelGeo.rotateZ(Math.PI / 2);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.85 });
    const drumMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45, metalness: 0.35 });
    for (let i = 0; i < 18; i++) {
      const mesh = new THREE.Mesh(i % 2 === 0 ? crateGeo : barrelGeo, i % 2 === 0 ? woodMat : drumMat);
      mesh.position.set((Math.random() - 0.5) * 260, -3, 28 + Math.random() * 190);
      mesh.visible = false;
      this.scene.add(mesh);
      this.floodDebris.push({
        mesh,
        phase: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.8,
        driftZ: 0.35 + Math.random() * 0.6,
      });
    }

    // Wheel water-spray particles when driving in floodwater
    const sprayCount = 44;
    const sprayPos = new Float32Array(sprayCount * 3);
    const sprayGeo = new THREE.BufferGeometry();
    sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
    const sprayMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.26,
      transparent: true,
      opacity: 0.65,
    });
    this.waterSprayPoints = new THREE.Points(sprayGeo, sprayMat);
    this.waterSprayPoints.visible = false;
    this.scene.add(this.waterSprayPoints);
  }

  public setRain(on: boolean) {
    this.rainEnabled = on;
    this.rainPoints.visible = on && this.currentInterior === 'EXTERIOR';
    soundEngine.setRain(on, this.currentInterior !== 'EXTERIOR');
    this.setTimeMode(this.timeOfDay);
  }

  public setFlood(on: boolean) {
    this.floodEnabled = on;
    this.floodStage = on ? Math.max(3, this.floodStage) : 0;
    if (on) this.powerRestored = false;
  }

  public setFloodStage(stage: number) {
    const clamped = Math.max(0, Math.min(5, Math.round(stage)));
    this.floodStage = clamped;
    this.floodEnabled = clamped >= 2;
    if (clamped >= 1 && clamped <= 4 && !this.rainEnabled) {
      this.setRain(true);
    } else if (clamped === 0 || clamped === 5) {
      this.powerRestored = true;
    }
    if (clamped >= 3 && clamped <= 4) {
      this.powerRestored = false;
    }
  }

  public restoreDistrictPower() {
    this.powerRestored = true;
    soundEngine.playMissionChime();
    this.callbacks.onToast('District power grid restored! Street lighting and traffic relays stabilized.');
  }

  public setJumpKey(code: string) {
    this.jumpKeyCode = code || 'Space';
  }

  public setDrivingSettings(next: Partial<DrivingAssistSettings>): DrivingAssistSettings {
    this.drivingSettings = sanitizeDrivingSettings({ ...this.drivingSettings, ...next });
    return { ...this.drivingSettings };
  }

  public getDrivingSettings(): DrivingAssistSettings {
    return { ...this.drivingSettings };
  }

  public applyVehicleMods(mods: VehicleModConfig) {
    this.vehicleMods = { ...mods };
    const paint = new THREE.Color(mods.paintHex || '#1e293b');
    const rim = new THREE.Color(mods.rimHex || '#d1d5db');
    const targetVehicles = this.activeVehicle ? [this.activeVehicle] : this.vehicles.slice(0, 4);
    for (const v of targetVehicles) {
      v.rig.bodyGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          const mat = m.material as THREE.MeshStandardMaterial | undefined;
          if (
            mat &&
            mat.color &&
            !v.rig.brakeLights.includes(mat) &&
            mat !== v.rig.redLight &&
            mat !== v.rig.blueLight &&
            mat.emissiveIntensity < 0.8 &&
            mat.roughness < 0.72
          ) {
            mat.color.copy(paint);
          }
        }
      });
      for (const w of v.rig.wheels) {
        w.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
            if (mat && mat.metalness > 0.5) {
              mat.color.copy(rim);
            }
          }
        });
      }
    }
  }

  public repairActiveVehicle() {
    this.vehicleHealth = 100;
    this.engineStalled = false;
    soundEngine.playMissionChime();
    this.callbacks.onToast('Vehicle repaired to 100% integrity & engine cleared.');
  }

  public setJobMarker(marker: { x: number; z: number; label: string; colorHex?: number } | null) {
    this.jobMarker = marker;
    if (!this.jobBeaconGroup) return;
    if (!marker) {
      this.jobBeaconGroup.visible = false;
      return;
    }
    this.jobBeaconGroup.position.set(marker.x, 0, marker.z);
    this.jobBeaconGroup.visible = true;
    const col = marker.colorHex ?? 0x38bdf8;
    this.jobBeaconGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mat = (obj as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (mat?.color) mat.color.setHex(col);
      }
    });
  }

  private getFloodTargetHeight(): number {
    switch (this.floodStage) {
      case 0:
        return -1.2;
      case 1:
        return -0.25; // heavy rain puddles only
      case 2:
        return 0.38; // rising water
      case 3:
        return 0.86; // severe flooding
      case 4:
        return 1.35; // crisis surge
      case 5:
        return 0.24; // recovery receding
      default:
        return this.floodEnabled ? 1.18 : -1.2;
    }
  }

  private getFloodDepthAt(x: number, z: number): number {
    if (this.currentInterior !== 'EXTERIOR' || this.floodY <= 0.04) return 0;
    const terrainY = getInfiniteGroundHeightAt(x, z);
    return computeFloodDepthAt(x, z, this.floodY, this.floodStage, terrainY);
  }

  private buildMissionBeacon() {
    this.beaconGroup = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.9, 36, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    beam.position.y = 18;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.11, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.2;
    this.beaconGroup.add(beam, ring);
    this.beaconGroup.visible = false;
    this.scene.add(this.beaconGroup);

    // Separate cyan/emerald beacon for repeatable side jobs & dynamic world events
    this.jobBeaconGroup = new THREE.Group();
    const jBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.78, 30, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
    );
    jBeam.position.y = 15;
    const jRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.12, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    jRing.rotation.x = Math.PI / 2;
    jRing.position.y = 0.24;
    this.jobBeaconGroup.add(jBeam, jRing);
    this.jobBeaconGroup.visible = false;
    this.scene.add(this.jobBeaconGroup);
  }

  private buildRogueDroneAndEvidence() {
    // M07 Hovering Black Corporate Courier Drone with cyan scan cone
    const drone = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.8, roughness: 0.25 });
    const glowMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x22d3ee, emissiveIntensity: 2.2 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.34, 1.45), hullMat);
    drone.add(body);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), glowMat);
    core.position.set(0, -0.14, 0.25);
    drone.add(core);

    const armOffsets: [number, number][] = [
      [-0.78, -0.72],
      [0.78, -0.72],
      [-0.78, 0.72],
      [0.78, 0.72],
    ];
    armOffsets.forEach(([ax, az]) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.9), hullMat);
      arm.position.set(ax * 0.5, 0.08, az * 0.5);
      arm.rotation.y = Math.atan2(ax, az);
      drone.add(arm);

      const rotor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.09), glowMat);
      rotor.position.set(ax, 0.16, az);
      drone.add(rotor);
      this.droneRotors.push(rotor);
    });

    const scanCone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 3.8, 5.2, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
    );
    scanCone.position.y = -2.6;
    drone.add(scanCone);

    drone.position.copy(this.dronePos);
    drone.visible = false;
    this.droneGroup = drone;
    this.scene.add(drone);

    // 6 Open-World Discoverable Evidence Data Chips across RONA districts
    const chipCoords: [number, number][] = [
      [26, -12],
      [-48, 28],
      [112, -108],
      [-112, -108],
      [114, 106],
      [-114, 106],
    ];
    const chipGeo = new THREE.OctahedronGeometry(0.42, 0);
    const chipMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.5,
      metalness: 0.65,
      roughness: 0.2,
    });
    chipCoords.forEach(([cx, cz]) => {
      const m = new THREE.Mesh(chipGeo, chipMat);
      m.position.set(cx, 1.05, cz);
      this.scene.add(m);
      this.evidenceChips.push({ mesh: m, x: cx, z: cz, collected: false });
    });
  }

  public setMissionBeacon(pos: { x: number; z: number } | null, label: string, _auto = false) {
    this.beaconPos = pos;
    this.beaconLabel = label;
    const activeTarget = this.customWaypoint || pos;
    if (activeTarget) {
      this.beaconGroup.position.set(activeTarget.x, 0, activeTarget.z);
      this.beaconGroup.visible = true;
    } else {
      this.beaconGroup.visible = false;
    }
  }

  public teleportNear(x: number, z: number) {
    if (this.currentInterior !== 'EXTERIOR') {
      this.currentInterior = 'EXTERIOR';
      soundEngine.setRain(this.rainEnabled, false);
      this.callbacks.onInteriorChange('EXTERIOR');
    }
    if (this.activeVehicle) {
      this.activeVehicle.x = x;
      this.activeVehicle.z = z;
      this.activeVehicle.vx = 0;
      this.activeVehicle.vz = 0;
      this.activeVehicle.rig.root.position.set(x, 0, z);
    } else {
      this.playerPos.set(x, 0, z);
      this.playerRoot.position.copy(this.playerPos);
    }
  }

  public setHeat(level: number, charges?: string) {
    const clamped = Math.max(0, Math.min(6, Math.round(level)));
    if (charges) this.lastCrimeCharges = charges;
    if (clamped > 0) this.evadeTimer = 0;
    if (clamped !== this.heat) {
      this.heat = clamped;
      this.callbacks.onHeatChange(clamped);
    }
  }

  public getWeaponInventory(): WeaponInventoryState {
    const ammoCopy = {} as WeaponInventoryState['ammo'];
    (Object.keys(this.weaponInventory.ammo) as WeaponId[]).forEach((k) => {
      ammoCopy[k] = { ...this.weaponInventory.ammo[k] };
    });
    return {
      ...this.weaponInventory,
      unlocked: [...this.weaponInventory.unlocked],
      ammo: ammoCopy,
      hitMarkerActive: this.hitMarkerTimer > 0,
    };
  }

  public selectWeapon(id: WeaponId): boolean {
    if (!this.weaponInventory.unlocked.includes(id)) return false;
    if (this.weaponInventory.activeId === id) return true;
    this.weaponInventory.activeId = id;
    this.reloadTimer = 0;
    this.weaponInventory.reloading = false;
    this.weaponInventory.reloadProgress = 0;
    soundEngine.playTone(540, 0.06, 'square', 0.08);
    this.callbacks.onToast(`Equipped ${WEAPON_BY_ID[id].name}`);
    return true;
  }

  public unlockWeapon(id: WeaponId): boolean {
    if (!this.weaponInventory.unlocked.includes(id)) {
      this.weaponInventory.unlocked.push(id);
    }
    const def = WEAPON_BY_ID[id];
    const slot = this.weaponInventory.ammo[id] ?? { mag: 0, reserve: 0 };
    this.weaponInventory.ammo[id] = {
      mag: def.magSize,
      reserve: Math.max(slot.reserve, def.ammoPackCount),
    };
    this.weaponInventory.activeId = id;
    soundEngine.playReload();
    return true;
  }

  public addWeaponAmmo(id: WeaponId, amount: number) {
    const def = WEAPON_BY_ID[id];
    if (!def || def.category === 'melee') return;
    const slot = this.weaponInventory.ammo[id] ?? { mag: def.magSize, reserve: 0 };
    this.weaponInventory.ammo[id] = {
      ...slot,
      reserve: Math.min(def.maxReserve, slot.reserve + amount),
    };
    soundEngine.playReload();
  }

  public refillArmor(amount = 100) {
    this.weaponInventory.armor = Math.min(
      this.weaponInventory.maxArmor,
      this.weaponInventory.armor + amount
    );
    soundEngine.playCashChime();
  }

  private startReload() {
    const def = WEAPON_BY_ID[this.weaponInventory.activeId];
    if (!def || def.category === 'melee' || this.reloadTimer > 0) return;
    const slot = this.weaponInventory.ammo[def.id];
    if (!slot || slot.mag >= def.magSize || slot.reserve <= 0) return;
    this.reloadTimer = def.reloadSec;
    this.weaponInventory.reloading = true;
    this.weaponInventory.reloadProgress = 0;
    soundEngine.playReload();
    this.callbacks.onToast(`Reloading ${def.shortName}...`);
  }

  private spawnBulletTracer(start: THREE.Vector3, end: THREE.Vector3, colorHex: number) {
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = Math.max(0.5, dir.length());
    const geo = new THREE.BoxGeometry(0.08, 0.08, len);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.retroSkipMaterial = true;
    mesh.position.copy(start).addScaledVector(dir, 0.5);
    mesh.lookAt(end);
    this.scene.add(mesh);
    this.bulletTracers.push({ mesh, life: 0.085, maxLife: 0.085 });
  }

  private spawnSmokePuff(x: number, y: number, z: number, isFire: boolean, scale = 1.0) {
    if (this.smokePuffs.length > 48) return;
    const geo = new THREE.BoxGeometry(0.42 * scale, 0.42 * scale, 0.42 * scale);
    const mat = new THREE.MeshBasicMaterial({
      color: isFire ? (Math.random() > 0.45 ? 0xf97316 : 0xfacc15) : 0x334155,
      transparent: true,
      opacity: isFire ? 0.9 : 0.62,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.retroSkipMaterial = true;
    mesh.position.set(x + (Math.random() - 0.5) * 0.6, y, z + (Math.random() - 0.5) * 0.6);
    this.scene.add(mesh);
    this.smokePuffs.push({
      mesh,
      vx: (Math.random() - 0.5) * 0.9,
      vy: (isFire ? 2.4 : 1.5) + Math.random() * 1.1,
      vz: (Math.random() - 0.5) * 0.9,
      life: isFire ? 0.42 : 0.85,
      maxLife: isFire ? 0.42 : 0.85,
    });
  }

  private updateWeaponAndSmokeFx(dt: number) {
    if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    if (this.hitMarkerTimer > 0) this.hitMarkerTimer = Math.max(0, this.hitMarkerTimer - dt);

    if (this.muzzleFlashTimer > 0 && this.muzzleFlashLight) {
      this.muzzleFlashTimer = Math.max(0, this.muzzleFlashTimer - dt);
      this.muzzleFlashLight.intensity = this.muzzleFlashTimer > 0 ? 18 * (this.muzzleFlashTimer / 0.07) : 0;
    }

    if (this.reloadTimer > 0) {
      const def = WEAPON_BY_ID[this.weaponInventory.activeId];
      this.reloadTimer = Math.max(0, this.reloadTimer - dt);
      if (def && def.reloadSec > 0) {
        this.weaponInventory.reloadProgress = Math.min(1, 1 - this.reloadTimer / def.reloadSec);
      }
      if (this.reloadTimer === 0) {
        if (def && def.category !== 'melee') {
          const slot = this.weaponInventory.ammo[def.id];
          if (slot) {
            const needed = Math.min(def.magSize - slot.mag, slot.reserve);
            slot.mag += needed;
            slot.reserve -= needed;
          }
        }
        this.weaponInventory.reloading = false;
        this.weaponInventory.reloadProgress = 0;
      }
    }

    for (let i = this.bulletTracers.length - 1; i >= 0; i--) {
      const t = this.bulletTracers[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.scene.remove(t.mesh);
        t.mesh.geometry.dispose();
        (t.mesh.material as THREE.Material).dispose();
        this.bulletTracers.splice(i, 1);
      } else {
        (t.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, t.life / t.maxLife);
      }
    }

    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.scene.remove(s.mesh);
        s.mesh.geometry.dispose();
        (s.mesh.material as THREE.Material).dispose();
        this.smokePuffs.splice(i, 1);
      } else {
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y += s.vy * dt;
        s.mesh.position.z += s.vz * dt;
        const p = 1 - s.life / s.maxLife;
        s.mesh.scale.setScalar(1 + p * 1.4);
        (s.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - p) * 0.72);
      }
    }
  }

  private performFirearmShot() {
    const def = WEAPON_BY_ID[this.weaponInventory.activeId];
    if (!def || def.category === 'melee') return;
    if (this.fireCooldown > 0 || this.reloadTimer > 0) return;

    const slot = this.weaponInventory.ammo[def.id];
    if (!slot || slot.mag <= 0) {
      if (slot && slot.reserve > 0) {
        this.startReload();
      } else {
        soundEngine.playTone(220, 0.05, 'square', 0.08);
        this.callbacks.onToast(`${def.shortName} out of ammo — click your Weapon badge to restock.`);
      }
      return;
    }

    soundEngine.init();
    slot.mag -= 1;
    this.fireCooldown = def.fireCooldownSec;

    // 16-direction retro quantized aiming for crisp arcade readability
    const { snappedYaw: aimYaw } = quantizeAimDirection16(this.playerYaw);
    this.playerYaw = aimYaw;
    const baseFx = Math.sin(aimYaw);
    const baseFz = Math.cos(aimYaw);

    const muzzlePos = new THREE.Vector3(
      this.playerPos.x + baseFx * 0.72,
      this.playerPos.y + 1.38,
      this.playerPos.z + baseFz * 0.72
    );

    if (this.muzzleFlashLight) {
      this.muzzleFlashLight.position.copy(muzzlePos);
      this.muzzleFlashLight.intensity = 18;
      this.muzzleFlashTimer = 0.07;
    }
    this.camShake = Math.max(this.camShake, def.recoilKick);
    soundEngine.playGunshot(def.soundFreqHz, def.pellets);
    this.spawnNoiseRing(this.playerPos.x, this.playerPos.y, this.playerPos.z, 14, 0xf59e0b, 0.55);

    let hitAny = false;
    for (let pellet = 0; pellet < def.pellets; pellet++) {
      const spreadOffset = (Math.random() - 0.5) * 2 * def.spreadRad;
      const shotYaw = aimYaw + spreadOffset;
      const fx = Math.sin(shotYaw);
      const fz = Math.cos(shotYaw);

      let hitDist = def.range;
      let hitPed: Pedestrian | null = null;

      // Step along ray to stop at buildings
      for (let step = 1.2; step <= def.range; step += 1.2) {
        const sx = muzzlePos.x + fx * step;
        const sz = muzzlePos.z + fz * step;
        if (this.hitsBuilding(sx, sz, 0.18)) {
          hitDist = step;
          break;
        }
      }

      if (this.currentInterior === 'EXTERIOR') {
        for (const p of this.pedestrians) {
          if (p.state === 'ko') continue;
          const dx = p.x - muzzlePos.x;
          const dz = p.z - muzzlePos.z;
          const proj = dx * fx + dz * fz;
          if (proj <= 0.4 || proj >= hitDist) continue;
          const perp = Math.abs(dx * fz - dz * fx);
          if (perp < 0.78) {
            hitDist = proj;
            hitPed = p;
          }
        }
      }

      const endPos = new THREE.Vector3(
        muzzlePos.x + fx * hitDist,
        muzzlePos.y - 0.04,
        muzzlePos.z + fz * hitDist
      );
      this.spawnBulletTracer(muzzlePos, endPos, def.tracerColorHex);

      if (hitPed) {
        hitAny = true;
        hitPed.hp -= def.damage;
        hitPed.actionState = 'hit';
        hitPed.actionTimer = 0.35;
        if (hitPed.hp <= 0) {
          hitPed.state = 'ko';
          hitPed.actionState = 'ko';
          hitPed.stateTimer = 30;
          hitPed.vx = 0;
          hitPed.vz = 0;
          if (this.rowdyAmbushIds.has(hitPed.id)) {
            this.rowdyAmbushIds.delete(hitPed.id);
            if (this.rowdyAmbushIds.size === 0) {
              this.callbacks.onRowdyAmbushCleared?.();
            }
          } else {
            if (!hitPed.robbed && hitPed.cash > 0) {
              hitPed.robbed = true;
              const loot = hitPed.cash;
              hitPed.cash = 0;
              soundEngine.playCashChime();
              this.callbacks.onCashDelta?.(loot, `Recovered ₹${loot.toLocaleString('en-IN')}`);
            }
            this.reportCrime(3, 'Armed Street Shootout', hitPed.x, hitPed.z, true);
          }
        } else {
          hitPed.state = hitPed.personality === 'brave' ? 'fight' : 'flee';
          hitPed.stateTimer = 14;
        }
      }
    }

    if (hitAny) {
      this.hitMarkerTimer = 0.18;
      soundEngine.playPunchHit(true);
    }

    // Loud gunfire alerts nearby citizens and STF patrols
    if (this.currentInterior === 'EXTERIOR') {
      this.reportCrime(2, 'Discharge of Firearm in RONA', this.playerPos.x, this.playerPos.z);
    }

    // Auto-reload when magazine empties and reserve ammo exists
    if (slot.mag === 0 && slot.reserve > 0) {
      this.startReload();
    }
  }

  private triggerVehicleExplosion(v: DrivableVehicle) {
    soundEngine.playExplosion();
    this.camShake = 0.72;
    for (let i = 0; i < 16; i++) {
      this.spawnSmokePuff(v.x, 1.1 + Math.random() * 1.4, v.z, i < 10, 1.8);
    }
    if (this.muzzleFlashLight) {
      this.muzzleFlashLight.position.set(v.x, 2.2, v.z);
      this.muzzleFlashLight.intensity = 34;
      this.muzzleFlashTimer = 0.28;
    }

    // Chain-reaction knockback/flee to nearby NPCs and vehicles
    for (const p of this.pedestrians) {
      const d = Math.hypot(p.x - v.x, p.z - v.z);
      if (d < 12) {
        p.state = 'flee';
        p.stateTimer = 14;
      }
    }

    // Safely eject Raka out of the burning wreckage with damage
    if (this.activeVehicle === v) {
      const ex = v.x - Math.cos(v.yaw) * 3.1;
      const ez = v.z + Math.sin(v.yaw) * 3.1;
      this.detachPlayerFromVehicle(new THREE.Vector3(ex, getInfiniteGroundHeightAt(ex, ez), ez));
      this.activeVehicle = null;
      soundEngine.updateVehicleAudio(0, false, v.type, 0, 0);
      soundEngine.setRadioInVehicle(false);
    }
    this.vehicleHealth = 100;
    this.damagePlayer(28, 'Vehicle Explosion');
    this.reportCrime(3, 'Vehicle Explosion & Public Endangerment', v.x, v.z, true);
    this.callbacks.onToast(`${v.label} exploded! Ejected clear of the wreck.`);
  }

  public setPaused(p: boolean) {
    this.paused = p;
    if (p) {
      soundEngine.updateVehicleAudio(0, false, 'car', 0, 0);
      soundEngine.updateSpatialSiren(false, 999, 0);
    }
  }

  public setCutsceneShot(shot: CutsceneShot) {
    this.cutsceneShot = shot;
    this.cutsceneTime = 0;

    if (shot === 'intro_balcony' || shot === 'intro_holomap') {
      this.activeVehicle = null;
      this.detachPlayerFromVehicle();
      this.currentInterior = 'SAFEHOUSE';
      this.playerPos.copy(SAFEHOUSE_ORIGIN).add(new THREE.Vector3(0, 0, 4.7));
      this.playerYaw = 0;
      this.playerRoot.position.copy(this.playerPos);
      this.playerRoot.rotation.y = this.playerYaw;
      this.playerRoot.visible = true;
      if (this.playerHuman?.holoMapGroup) {
        this.playerHuman.holoMapGroup.visible = shot === 'intro_holomap';
      }
    } else if (shot === 'intro_pushin') {
      this.currentInterior = 'SAFEHOUSE';
      this.playerPos.copy(SAFEHOUSE_ORIGIN).add(this.safehouse.spawnLocal);
      this.playerYaw = Math.PI;
      this.playerRoot.position.copy(this.playerPos);
      this.playerRoot.rotation.y = this.playerYaw;
      if (this.playerHuman?.holoMapGroup) this.playerHuman.holoMapGroup.visible = false;
    } else if (shot === null) {
      if (this.playerHuman?.holoMapGroup) this.playerHuman.holoMapGroup.visible = false;
    }
  }

  private getDistrictAt(x: number, z: number): string {
    return getInfiniteDistrictInfo(x, z).name;
  }

  /* ==========================================================================
   * 7. CRIME WITNESS REPORTING, COMBAT, ROBBERY & VEHICLE THEFT
   * ======================================================================== */

  private reportCrime(severity: number, charge: string, wx: number, wz: number, forceWitness = false) {
    let witnessed = forceWitness;
    if (!witnessed) {
      // Check if any police cruiser is within 52m or any conscious citizen is within 38m
      for (const cop of this.policeUnits) {
        if (Math.hypot(cop.x - wx, cop.z - wz) < 52) {
          witnessed = true;
          break;
        }
      }
    }
    if (!witnessed) {
      let witnesses = 0;
      for (const p of this.pedestrians) {
        if (p.state === 'ko') continue;
        const d = Math.hypot(p.x - wx, p.z - wz);
        if (d < 36) {
          witnesses++;
          if (p.state === 'walk' || p.state === 'stand') {
            p.state = p.personality === 'snitch' ? 'call_police' : 'flee';
            p.stateTimer = p.personality === 'snitch' ? 2.6 : 9;
          }
        }
      }
      if (witnesses > 0) witnessed = true;
    }

    if (witnessed) {
      this.lastCrimeCharges = charge;
      const targetHeat = Math.min(6, Math.max(this.heat + (severity >= 2 ? 1 : 0), severity));
      this.evadeTimer = 0;
      if (targetHeat > this.heat) {
        this.setHeat(targetHeat, charge);
      }
    }
  }

  private performMeleeAttack() {
    if (this.activeVehicle || this.pendingEnterVehicle || this.arrestState || this.paused) return;
    if (this.weaponInventory.activeId !== 'fists') {
      this.performFirearmShot();
      return;
    }
    if (this.combatTimer > 0.08) return;
    if (this.playerStamina < 10) return;

    soundEngine.init();
    this.playerStamina = Math.max(0, this.playerStamina - 10);
    this.comboStep = this.comboResetTimer > 0 ? (this.comboStep % 3) + 1 : 1;
    this.comboResetTimer = 0.85;
    this.combatAction = this.comboStep === 1 ? 'punch1' : this.comboStep === 2 ? 'punch2' : 'punch3';
    this.combatDuration = this.comboStep === 3 ? 0.4 : 0.32;
    this.combatTimer = this.combatDuration;

    // Subtle forward lunge in facing direction
    const fx = Math.sin(this.playerYaw);
    const fz = Math.cos(this.playerYaw);
    this.playerVelX += fx * 3.8;
    this.playerVelZ += fz * 3.8;
    soundEngine.playPunchSwing();
    this.spawnNoiseRing(this.playerPos.x, this.playerPos.y, this.playerPos.z, 4.4, 0xf43f5e, 0.55);

    if (this.currentInterior !== 'EXTERIOR') return;

    // Cone melee hit detection against nearby citizens
    const dmg = this.comboStep === 3 ? 42 : this.comboStep === 2 ? 30 : 26;
    let hitAnyone = false;

    for (const p of this.pedestrians) {
      if (p.state === 'ko') continue;
      const dx = p.x - this.playerPos.x;
      const dz = p.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 2.55) continue;
      const dot = dist > 0.01 ? (dx * fx + dz * fz) / dist : 1;
      if (dot < 0.25 && dist > 1.1) continue;

      hitAnyone = true;
      p.hp -= dmg;
      p.actionState = 'hit';
      p.actionTimer = 0.35;
      // Knockback
      const kb = this.comboStep === 3 ? 1.15 : 0.55;
      const nx = p.x + (dx / Math.max(0.1, dist)) * kb;
      const nz = p.z + (dz / Math.max(0.1, dist)) * kb;
      if (!this.hitsBuilding(nx, nz, 0.45)) {
        p.x = nx;
        p.z = nz;
      }

      soundEngine.playPunchHit(this.comboStep === 3);
      this.camShake = Math.max(this.camShake, this.comboStep === 3 ? 0.24 : 0.12);
      this.hitStopTimer = this.comboStep === 3 ? 0.055 : 0.032;

      if (p.hp <= 0) {
        p.state = 'ko';
        p.actionState = 'ko';
        p.stateTimer = 28;
        p.vx = 0;
        p.vz = 0;
        if (this.rowdyAmbushIds.has(p.id)) {
          this.rowdyAmbushIds.delete(p.id);
          if (this.rowdyAmbushIds.size === 0) {
            this.callbacks.onRowdyAmbushCleared?.();
          }
        } else {
          if (!p.robbed && p.cash > 0) {
            p.robbed = true;
            const loot = p.cash;
            p.cash = 0;
            soundEngine.playCashChime();
            this.callbacks.onCashDelta?.(loot, `Looted ₹${loot.toLocaleString('en-IN')} from ${p.name}`);
          }
          this.reportCrime(2, 'Street Assault & Battery', p.x, p.z);
        }
      } else {
        if (p.personality === 'brave') {
          p.state = 'fight';
          p.stateTimer = 18;
        } else if (p.personality === 'snitch') {
          p.state = 'call_police';
          p.stateTimer = 2.6;
        } else {
          p.state = 'flee';
          p.stateTimer = 12;
        }
        if (!this.rowdyAmbushIds.has(p.id)) {
          this.reportCrime(1, 'Street Assault', p.x, p.z);
        }
      }
      break;
    }

    if (hitAnyone) {
      // Face target cleanly
      this.lastDamageTime = this.elapsedTotal;
    }
  }

  private performDodge() {
    if (this.activeVehicle || this.pendingEnterVehicle || this.arrestState || this.paused) return;
    if (this.combatTimer > 0.08 || this.playerStamina < 20) return;

    soundEngine.init();
    this.playerStamina = Math.max(0, this.playerStamina - 20);
    this.combatAction = 'dodge';
    this.combatDuration = 0.34;
    this.combatTimer = 0.34;
    this.invulnTimer = 0.38;

    // Dodge along WASD direction or sidestep right
    _camForward.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw)).normalize();
    _camRight.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw)).normalize();
    _moveDir.set(0, 0, 0);
    if (this.keys['KeyW']) _moveDir.add(_camForward);
    if (this.keys['KeyS']) _moveDir.sub(_camForward);
    if (this.keys['KeyD']) _moveDir.add(_camRight);
    if (this.keys['KeyA']) _moveDir.sub(_camRight);

    if (_moveDir.lengthSq() > 0.01) {
      _moveDir.normalize();
      this.dodgeDirX = _moveDir.x;
      this.dodgeDirZ = _moveDir.z;
    } else {
      this.dodgeDirX = Math.cos(this.playerYaw);
      this.dodgeDirZ = -Math.sin(this.playerYaw);
    }
    soundEngine.playDodge();
  }

  private tryRobNearbyNpc() {
    if (this.currentInterior !== 'EXTERIOR' || this.activeVehicle || this.arrestState) return;
    const p = this.nearNpc;
    if (!p || p.state === 'ko') {
      this.callbacks.onToast('Move closer to a citizen on the street to rob [G].');
      return;
    }
    if (p.robbed) {
      this.callbacks.onToast(`${p.name} has no cash left.`);
      return;
    }

    soundEngine.init();
    this.playerYaw = Math.atan2(p.x - this.playerPos.x, p.z - this.playerPos.z);

    if (p.personality === 'timid') {
      p.robbed = true;
      p.state = 'cower';
      p.stateTimer = 8;
      p.actionState = 'cower';
      const loot = p.cash;
      p.cash = 0;
      soundEngine.playCashChime();
      this.callbacks.onCashDelta?.(loot, `Robbed ${p.name} for ₹${loot.toLocaleString('en-IN')}`);
      this.npcDialog = { speaker: p.name, text: '“Take it! Just don’t hurt me!”', until: this.elapsedTotal + 3.2 };
      this.reportCrime(1, 'Street Mugging', p.x, p.z);
    } else if (p.personality === 'runner') {
      p.state = 'flee';
      p.stateTimer = 14;
      this.npcDialog = { speaker: p.name, text: '“Help! Somebody stop him!”', until: this.elapsedTotal + 3.0 };
      this.callbacks.onToast(`${p.name} bolted! Catch and subdue them to grab the cash.`);
      this.reportCrime(1, 'Attempted Robbery', p.x, p.z);
    } else if (p.personality === 'brave') {
      p.state = 'fight';
      p.stateTimer = 20;
      this.npcDialog = { speaker: p.name, text: '“Wrong target, punk! Let’s go!”', until: this.elapsedTotal + 3.0 };
      this.callbacks.onToast(`${p.name} is fighting back! [LMB/J] Punch · [RMB/K] Block · [Q] Dodge`);
      this.reportCrime(1, 'Armed Robbery & Brawl', p.x, p.z);
    } else {
      p.state = 'call_police';
      p.stateTimer = 2.8;
      this.npcDialog = { speaker: p.name, text: '“STF Dispatch! There’s a mugger on the street!”', until: this.elapsedTotal + 3.0 };
      this.callbacks.onToast(`${p.name} is calling STF police! Interrupt them [LMB/J] or run!`);
    }
  }

  private damagePlayer(amount: number, attackerLabel: string) {
    if (this.invulnTimer > 0 || this.arrestState) return;
    const blocked = this.isBlocking;
    let finalDmg = blocked ? Math.round(amount * 0.25) : amount;
    if (this.weaponInventory.armor > 0 && finalDmg > 0) {
      const absorbed = Math.min(this.weaponInventory.armor, Math.round(finalDmg * 0.65));
      this.weaponInventory.armor = Math.max(0, this.weaponInventory.armor - absorbed);
      finalDmg = Math.max(1, finalDmg - absorbed);
    }
    this.playerHealth = Math.max(0, this.playerHealth - finalDmg);
    this.lastDamageTime = this.elapsedTotal;

    if (blocked) {
      soundEngine.playBlockHit();
      this.playerStamina = Math.max(0, this.playerStamina - 10);
    } else {
      soundEngine.playPunchHit(false);
      this.camShake = Math.max(this.camShake, 0.16);
      this.combatAction = 'hit';
      this.combatDuration = 0.28;
      this.combatTimer = 0.28;
    }

    if (this.playerHealth <= 0) {
      this.playerHealth = this.playerMaxHealth;
      this.playerStamina = 100;
      this.setHeat(0);
      this.enterInterior('SAFEHOUSE', true);
      this.callbacks.onCashDelta?.(-2500, 'Clinic Patch-Up');
      this.callbacks.onToast(`Knocked out by ${attackerLabel}. Patched up at Silk Grid Safehouse (-₹2,500).`);
    }
  }

  private spawnEjectedDriver(x: number, z: number, yaw: number) {
    const seed = 60 + this.stolenSeq;
    const human = createCharacterRig('civilian', seed, this.textures.fabricBump);
    const exitX = x - Math.cos(yaw) * 2.2;
    const exitZ = z + Math.sin(yaw) * 2.2;
    human.root.position.set(exitX, getInfiniteGroundHeightAt(exitX, exitZ), exitZ);
    this.scene.add(human.root);

    const roll = this.stolenSeq % 3;
    const realPersonality: NpcPersonality = roll === 0 ? 'runner' : roll === 1 ? 'brave' : 'snitch';
    const initState: NpcBehavior = roll === 0 ? 'flee' : roll === 1 ? 'fight' : 'call_police';
    const name = `${CITIZEN_NAMES[seed % CITIZEN_NAMES.length]} (Driver)`;

    this.pedestrians.push({
      id: `driver_${this.stolenSeq}`,
      name,
      human,
      x: exitX,
      z: exitZ,
      vx: 0,
      vz: 0,
      yaw: yaw + Math.PI / 2,
      homeX: exitX,
      homeZ: exitZ,
      hp: 80,
      maxHp: 80,
      cash: 1800,
      robbed: false,
      personality: realPersonality,
      state: initState,
      stateTimer: initState === 'call_police' ? 2.6 : 16,
      actionState: 'hit',
      actionTimer: 0.35,
      attackCooldown: 0.8,
      walkSpeed: 2.1,
      lodTick: 0,
      line: '“Hey! That’s my car!!”',
    });

    this.npcDialog = {
      speaker: name,
      text:
        initState === 'fight'
          ? '“Get out of my ride right now!”'
          : initState === 'call_police'
            ? '“STF Dispatch! Someone just hijacked my vehicle!”'
            : '“Take the car! Don’t hurt me!”',
      until: this.elapsedTotal + 3.4,
    };
  }

  /* ==========================================================================
   * 8. INPUT HANDLERS
   * ======================================================================== */

  private onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    this.keys[e.code] = true;
    if (this.paused || this.cutsceneShot || this.arrestState) return;

    if (e.code === this.jumpKeyCode && !this.activeVehicle) {
      e.preventDefault();
      this.jumpBufferTimer = 0.16;
    } else if (e.code === 'KeyC' && !this.activeVehicle) {
      this.crouchToggled = !this.crouchToggled;
    } else if (e.code === 'KeyF') {
      this.tryToggleVehicle();
    } else if (e.code === 'KeyE') {
      this.tryInteractAction();
    } else if (e.code === 'KeyG') {
      if (this.currentInterior === 'PUMP_HOUSE') {
        this.throwFlashCanister();
      } else {
        this.tryRobNearbyNpc();
      }
    } else if (e.code === 'KeyQ' || e.code === 'AltLeft') {
      e.preventDefault();
      this.performDodge();
    } else if (e.code === 'KeyR' && !this.activeVehicle) {
      this.startReload();
    } else if (e.code.startsWith('Digit') && !this.activeVehicle) {
      const idx = Number(e.code.replace('Digit', '')) - 1;
      if (idx >= 0 && idx < WEAPON_CATALOG.length) {
        this.selectWeapon(WEAPON_CATALOG[idx].id);
      }
    } else if (e.code === 'KeyB' && this.activeVehicle) {
      soundEngine.playHorn(this.activeVehicle.type);
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onMouseDown = (e: MouseEvent) => {
    if (e.target !== this.renderer.domElement) return;
    soundEngine.init();
    if (e.button === 2) {
      this.rightMouseDown = true;
      return;
    }
    this.draggingMouse = true;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
    this.mouseDownX = e.clientX;
    this.mouseDownY = e.clientY;
    this.mouseMovedDist = 0;
  };

  private onMouseMove = (e: MouseEvent) => {
    if (!this.draggingMouse || this.paused) return;
    const dx = e.clientX - this.lastMouseX;
    const dy = e.clientY - this.lastMouseY;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
    this.mouseMovedDist += Math.hypot(dx, dy);
    this.camYaw -= dx * 0.0052 * this.mouseSensitivity;
    this.camPitch = Math.max(-0.14, Math.min(0.8, this.camPitch + dy * 0.0042 * this.mouseSensitivity));
  };

  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 2) {
      this.rightMouseDown = false;
      return;
    }
    if (this.draggingMouse && this.mouseMovedDist < 6 && !this.paused && !this.cutsceneShot && !this.arrestState) {
      if (e.target === this.renderer.domElement && !this.activeVehicle) {
        this.performMeleeAttack();
      }
    }
    this.draggingMouse = false;
  };

  private onContextMenu = (e: MouseEvent) => {
    if (e.target === this.renderer.domElement) {
      e.preventDefault();
    }
  };

  private onWheel = (e: WheelEvent) => {
    if (e.target !== this.renderer.domElement) return;
    if (this.retroPipeline?.isUsingOrthoCamera()) {
      this.retroPipeline.adjustZoom(e.deltaY * 0.008);
      return;
    }
    this.camDist = Math.max(3.2, Math.min(12.5, this.camDist + e.deltaY * 0.004));
  };

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(
      this.isSoftwareGl ? Math.max(256, Math.floor(w / 2)) : w,
      this.isSoftwareGl ? Math.max(256, Math.floor(h / 2)) : h
    );
    this.retroPipeline?.resize(w, h);
  };

  public setRetroConfig(patch: Partial<RetroPixelConfig>): RetroPixelConfig {
    const updated = this.retroPipeline.setConfig(patch, this.scene, this.sunLight, this.floodMesh);
    if (patch.atmosphereOverride === 'day') {
      this.targetDayBlend = 1.0;
    } else if (patch.atmosphereOverride === 'sunset') {
      this.targetDayBlend = 0.45;
    } else if (patch.atmosphereOverride === 'night') {
      this.targetDayBlend = 0.0;
    }
    this.retroVegetation?.setEnabled(
      this.retroPipeline.isEnabled() && updated.vegetationSpriteMode && this.currentInterior === 'EXTERIOR'
    );
    saveRetroConfig(updated);
    return updated;
  }

  public getRetroConfig(): RetroPixelConfig {
    return this.retroPipeline.getConfig();
  }

  public getRetroStatus(): RetroPipelineStatus & { fps: number; frameTimeMs: number; gpuRenderer: string } {
    return {
      ...this.retroPipeline.getStatus(),
      fps: Math.round(this.measuredFps),
      frameTimeMs: Number(this.lastFrameTimeMs.toFixed(1)),
      gpuRenderer: this.gpuRenderer,
    };
  }

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('contextmenu', this.onContextMenu);
    window.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('resize', this.onResize);
  }

  private tryToggleVehicle() {
    if (this.currentInterior !== 'EXTERIOR') {
      this.callbacks.onToast('Exit the building first [E] to drive vehicles on the street.');
      return;
    }
    if (this.pendingEnterVehicle) return;

    // Exit current vehicle smoothly (properly detaches visible motorcycle rider back to world!)
    if (this.activeVehicle) {
      const v = this.activeVehicle;
      const sideOffset = v.type === 'moto' ? 1.45 : 2.35;
      let ex = v.x - Math.cos(v.yaw) * sideOffset;
      let ez = v.z + Math.sin(v.yaw) * sideOffset;
      if (this.hitsBuilding(ex, ez, 0.5)) {
        ex = v.x + Math.cos(v.yaw) * sideOffset;
        ez = v.z - Math.sin(v.yaw) * sideOffset;
      }
      this.playerYaw = v.yaw;
      this.detachPlayerFromVehicle(new THREE.Vector3(ex, getInfiniteGroundHeightAt(ex, ez), ez));
      this.activeVehicle = null;
      soundEngine.playVehicleEntry(v.type === 'moto');
      soundEngine.updateVehicleAudio(0, false, v.type, 0, 0);
      soundEngine.setRadioInVehicle(false);
      return;
    }

    // 1. Check nearby parked / fleet DrivableVehicles
    let best: DrivableVehicle | null = null;
    let bestDist = 5.0;
    for (const v of this.vehicles) {
      const d = Math.hypot(v.x - this.playerPos.x, v.z - this.playerPos.z);
      if (d < bestDist) {
        bestDist = d;
        best = v;
      }
    }

    // 2. Also check nearby MOVING TRAFFIC VEHICLES (Carjacking!)
    let bestTrafficIdx = -1;
    let bestTrafficDist = 5.6;
    for (let i = 0; i < this.traffic.length; i++) {
      const t = this.traffic[i];
      const tx = t.axis === 'x' ? t.coord : t.lanePos;
      const tz = t.axis === 'z' ? t.coord : t.lanePos;
      const d = Math.hypot(tx - this.playerPos.x, tz - this.playerPos.z);
      if (d < bestTrafficDist) {
        bestTrafficDist = d;
        bestTrafficIdx = i;
      }
    }

    // Steal moving traffic car if closer than parked fleet
    if (bestTrafficIdx >= 0 && (!best || bestTrafficDist < bestDist)) {
      const t = this.traffic.splice(bestTrafficIdx, 1)[0];
      const tx = t.axis === 'x' ? t.coord : t.lanePos;
      const tz = t.axis === 'z' ? t.coord : t.lanePos;
      const yaw =
        t.axis === 'x'
          ? t.dir === 1
            ? Math.PI / 2
            : -Math.PI / 2
          : t.dir === 1
            ? 0
            : Math.PI;

      this.stolenSeq++;
      const stolenVehicle: DrivableVehicle = {
        id: `stolen_${this.stolenSeq}`,
        type: t.type,
        label: `${t.label} (Stolen)`,
        rig: t.rig,
        x: tx,
        z: tz,
        yaw,
        vx: 0,
        vz: 0,
        steerAngle: 0,
        maxSpeed: t.type === 'sport' ? 46 : t.type === 'truck' ? 27 : 35,
        accel: t.type === 'sport' ? 27 : t.type === 'truck' ? 14 : 21,
        brakeForce: t.type === 'truck' ? 25 : 34,
        turnRate: t.type === 'sport' ? 2.45 : t.type === 'truck' ? 1.9 : 2.4,
        pitch: 0,
        roll: 0,
        bounceY: 0,
        bounceVel: 0,
        wheelSpin: t.wheelSpin,
        radius: t.type === 'truck' ? 2.2 : 1.85,
        stolen: true,
      };
      this.vehicles.push(stolenVehicle);
      this.spawnEjectedDriver(tx, tz, yaw);
      this.reportCrime(2, 'Grand Theft Auto (Carjacking)', tx, tz, true);

      this.pendingEnterVehicle = stolenVehicle;
      this.vehicleEnterTimer = 0.34;
      soundEngine.init();
      this.callbacks.onToast(`Hijacked ${t.label}! Driver ejected — STF alerted!`);
      return;
    }

    if (best) {
      this.pendingEnterVehicle = best;
      this.vehicleEnterTimer = 0.34;
      soundEngine.init();
      // Stealing a parked citizen car outside Silk Grid safehouse may draw witness attention
      if (best.id.startsWith('park_')) {
        this.reportCrime(1, 'Grand Theft Auto', best.x, best.z);
      }
    }
  }

  private completeVehicleEntry(v: DrivableVehicle) {
    this.activeVehicle = v;
    this.pendingEnterVehicle = null;
    this.vehicleEnterTimer = 0;
    this.engineStalled = false;
    this.vehicleHealth = Math.max(45, this.vehicleHealth);

    // CRITICAL MOTORCYCLE FIX: Keep Raka visible & attach directly onto the motorcycle's rider seat
    // so he sits straddling the frame, grips handlebars, and leans dynamically with the bike!
    if (v.type === 'moto') {
      const seatParent = v.rig.riderSeat ?? v.rig.bodyGroup;
      if (this.playerRoot.parent !== seatParent) {
        this.playerRoot.parent?.remove(this.playerRoot);
        seatParent.add(this.playerRoot);
      }
      this.playerRoot.visible = true;
      if (v.rig.riderSeat) {
        this.playerRoot.position.set(0, 0, 0);
      } else {
        this.playerRoot.position.set(0, 0.12, -0.32);
      }
      this.playerRoot.rotation.set(0, 0, 0);
      this.playerRoot.scale.set(1, 1, 1);
    } else {
      this.detachPlayerFromVehicle();
      this.playerRoot.visible = false;
    }

    this.camYaw = v.yaw + Math.PI;
    soundEngine.init();
    soundEngine.playVehicleEntry(v.type === 'moto');
    soundEngine.playEngineIgnition(v.type);
    soundEngine.setRadioInVehicle(true);
    this.callbacks.onToast(
      v.type === 'moto'
        ? `Riding ${v.label} · WASD steer & lean · Space handbrake · B horn · R radio`
        : `Driving ${v.label} · WASD drive · Space drift · B horn · R radio`
    );
  }

  private tryInteractAction() {
    // Non-lethal Shock-Baton takedown on nearby Pump House STF guard [E]
    if (this.currentInterior === 'PUMP_HOUSE' && this.pumpHouse?.stfGuards && this.nearHotspotId !== 'EXIT_TO_CITY') {
      const origin = this.pumpHouse.origin;
      const lpx = this.playerPos.x - origin.x;
      const lpz = this.playerPos.z - origin.z;
      for (let i = 0; i < this.pumpHouse.stfGuards.length; i++) {
        const g = this.pumpHouse.stfGuards[i];
        const gs = this.pumpGuardStates[i];
        if (!gs || gs.stunned) continue;
        const d = Math.hypot(g.root.position.x - lpx, g.root.position.z - lpz);
        if (d < 2.35) {
          gs.stunned = true;
          gs.stunTimer = 14.0;
          this.pumpStealthState = 'calm';
          this.pumpInvestigateTimer = 0;
          soundEngine.playStealthTakedown();
          this.spawnNoiseRing(origin.x + g.root.position.x, origin.y, origin.z + g.root.position.z, 3.8, 0x22d3ee, 0.55);
          this.callbacks.onToast('Non-lethal Shock-Baton takedown! STF guard neutralized silently.');
          return;
        }
      }
    }

    if (this.currentInterior !== 'EXTERIOR' && this.nearHotspotId) {
      if (this.nearHotspotId === 'EXIT_TO_CITY') {
        soundEngine.playDoorInteraction();
        this.exitInterior();
        return;
      }
      this.callbacks.onInteractHotspot(this.nearHotspotId);
      return;
    }

    // Active Repeatable Job / Random World Event Beacon [E]
    if (this.currentInterior === 'EXTERIOR' && this.jobMarker) {
      const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
      const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
      if (Math.hypot(px - this.jobMarker.x, pz - this.jobMarker.z) < 12.5) {
        soundEngine.playMissionChime();
        this.callbacks.onJobMarkerInteract?.();
        return;
      }
    }

    if (this.currentInterior === 'EXTERIOR' && !this.activeVehicle && this.nearPortal) {
      this.enterInterior(this.nearPortal.id);
      return;
    }

    // M07 Rogue Courier Drone Hijack [E]
    if (this.currentInterior === 'EXTERIOR' && this.droneActive && !this.droneIntercepted && this.droneGroup) {
      const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
      const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
      if (Math.hypot(px - this.dronePos.x, pz - this.dronePos.z) < 13.0) {
        this.droneIntercepted = true;
        this.droneActive = false;
        this.droneGroup.visible = false;
        soundEngine.playMissionChime();
        this.callbacks.onInterceptDrone?.();
        return;
      }
    }

    // Crouch Stealth Takedown [E] when sneaking behind a citizen/hostile
    if (this.currentInterior === 'EXTERIOR' && !this.activeVehicle && this.nearStealthTarget) {
      const p = this.nearStealthTarget;
      p.hp = 0;
      p.state = 'ko';
      p.actionState = 'ko';
      p.stateTimer = 30;
      p.vx = 0;
      p.vz = 0;
      soundEngine.playStealthTakedown();
      if (!p.robbed && p.cash > 0) {
        p.robbed = true;
        const loot = p.cash;
        p.cash = 0;
        this.callbacks.onCashDelta?.(loot, `Stealth takedown on ${p.name} (+₹${loot.toLocaleString('en-IN')})`);
      } else {
        this.callbacks.onToast(`Silent stealth takedown on ${p.name} (zero STF alert).`);
      }
      return;
    }

    if (this.currentInterior === 'EXTERIOR' && this.beaconPos) {
      const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
      const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
      if (Math.hypot(px - this.beaconPos.x, pz - this.beaconPos.z) < 11.5) {
        this.callbacks.onReachBeacon();
        return;
      }
    }

    // Talk to nearby pedestrian if not at a building/mission
    if (this.currentInterior === 'EXTERIOR' && !this.activeVehicle && this.nearNpc && this.nearNpc.state !== 'ko') {
      const p = this.nearNpc;
      p.yaw = Math.atan2(this.playerPos.x - p.x, this.playerPos.z - p.z);
      p.actionState = 'talk';
      p.actionTimer = 2.6;
      this.npcDialog = {
        speaker: p.name,
        text: p.line,
        until: this.elapsedTotal + 3.8,
      };
    }
  }

  /* ==========================================================================
   * 9. MAIN SIMULATION TICK
   * ======================================================================== */

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      // Software WebGL GPU-fence pacing so CPU draw completes before queuing next frame
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const sync = typeof gl.fenceSync === 'function' ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (sync) {
        gl.flush();
        const poll = () => {
          if (this.disposed) {
            gl.deleteSync(sync);
            return;
          }
          const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            this.animId = window.setTimeout(poll, 6);
          } else {
            gl.deleteSync(sync);
            this.animId = window.setTimeout(() => {
              if (!this.disposed) this.tick();
            }, 64);
          }
        };
        this.animId = window.setTimeout(poll, 6);
      } else {
        this.animId = window.setTimeout(() => {
          if (!this.disposed) this.tick();
        }, 64);
      }
    } else {
      this.animId = requestAnimationFrame(() => this.tick());
    }
  }

  private tick() {
    if (this.disposed) return;
    const now = performance.now();
    const rawFrameMs = now - this.lastTime;
    let dt = Math.min(0.05, Math.max(0.001, rawFrameMs / 1000));
    this.lastTime = now;
    this.elapsedTotal += dt;
    this.lastFrameTimeMs = this.lastFrameTimeMs * 0.85 + Math.min(200, Math.max(1, rawFrameMs)) * 0.15;

    this.frameCounter++;
    this.fpsAccum += dt;
    if (this.fpsAccum >= 0.5) {
      this.measuredFps = Math.round(this.frameCounter / this.fpsAccum);
      // Dynamic quality fallback on hardware GPUs experiencing sustained sub-22 FPS
      if (!this.isSoftwareGl && !this.paused) {
        if (this.measuredFps < 22 && this.graphicsQuality !== 'low') {
          this.lowFpsDurationSec += this.fpsAccum;
          if (this.lowFpsDurationSec >= 6.0) {
            const nextQ: GraphicsQuality = this.graphicsQuality === 'high' ? 'medium' : 'low';
            this.setGraphicsQuality(nextQ);
            this.callbacks.onToast(`Dynamic performance guard switched graphics to ${nextQ.toUpperCase()} for smoother FPS.`);
          }
        } else {
          this.lowFpsDurationSec = Math.max(0, this.lowFpsDurationSec - this.fpsAccum);
        }
      }
      this.frameCounter = 0;
      this.fpsAccum = 0;
    }

    // Interior ambient prop & NPC idle animation
    if (this.safehouseFanMesh) {
      this.safehouseFanMesh.rotation.y += dt * 3.8;
    } else {
      this.safehouse.ceilingFan.rotation.y += dt * 3.8;
    }
    if (this.pumpHouse.turbines) {
      for (let i = 0; i < this.pumpHouse.turbines.length; i++) {
        this.pumpHouse.turbines[i].rotation.y += dt * (2.6 + i * 0.4);
      }
    }
    if (this.apexShenoyNpc?.cuffLight) {
      this.apexShenoyNpc.cuffLight.emissiveIntensity = 0.6 + Math.abs(Math.sin(this.elapsedTotal * 6)) * 1.1;
    }
    if (this.playerHuman?.holoMapGroup?.visible) {
      this.playerHuman.holoMapGroup.rotation.y += dt * 1.0;
    }
    if (this.currentInterior !== 'EXTERIOR') {
      for (let i = 0; i < this.interiorNpcs.length; i++) {
        this.interiorNpcs[i].updateAnimation(dt, 0, false);
      }
    }

    // Smooth 5-Stage Monsoon Floodwater rise/recede + floating debris + storm power grid flicker
    const targetFloodY = this.getFloodTargetHeight();
    this.floodY += (targetFloodY - this.floodY) * Math.min(1, dt * 1.4);
    this.floodMesh.position.y = this.floodY;
    this.floodMesh.visible = this.floodY > -0.8 && this.currentInterior === 'EXTERIOR';

    const showDebris = this.floodY > 0.25 && this.currentInterior === 'EXTERIOR';
    for (let i = 0; i < this.floodDebris.length; i++) {
      const d = this.floodDebris[i];
      d.mesh.visible = showDebris;
      if (showDebris) {
        d.mesh.position.x += d.driftX * dt;
        d.mesh.position.z += d.driftZ * dt;
        if (d.mesh.position.z > 230) d.mesh.position.z = 24;
        d.mesh.position.y = this.floodY - 0.04 + Math.sin(this.elapsedTotal * 2.1 + d.phase) * 0.05;
        d.mesh.rotation.y += dt * 0.35;
        d.mesh.rotation.z = Math.sin(this.elapsedTotal * 1.6 + d.phase) * 0.14;
      }
    }

    // City Power Grid flickering during Flood Stages 3–4 until restored
    if (this.floodStage >= 3 && this.floodStage <= 4 && !this.powerRestored) {
      const flicker = Math.sin(this.elapsedTotal * 17.3) * Math.cos(this.elapsedTotal * 7.1) > 0.45 ? 0.15 : 0.72;
      for (let i = 0; i < this.neonPools.length; i++) {
        this.neonPools[i].light.intensity = this.neonPools[i].baseIntensity * (1 - this.dayBlend) * flicker;
      }
    }

    // Animate repeatable Job / World Event Beacon
    if (this.jobBeaconGroup && this.jobBeaconGroup.visible) {
      this.jobBeaconGroup.rotation.y += dt * 1.5;
      const pulse = 1 + Math.sin(this.elapsedTotal * 4.2) * 0.08;
      this.jobBeaconGroup.scale.set(pulse, 1, pulse);
    }

    // Exterior rain (heavier rain speed during flood stages 1–4)
    if (this.rainEnabled && this.currentInterior === 'EXTERIOR') {
      this.rainPoints.visible = true;
      const rainSpeed = this.floodStage >= 3 ? 46 : this.floodStage >= 1 ? 38 : 32;
      const posAttr = this.rainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] -= dt * rainSpeed;
        if (arr[i + 1] < 0) arr[i + 1] = 44;
      }
      posAttr.needsUpdate = true;
      this.rainPoints.position.set(this.camera.position.x, 0, this.camera.position.z);
    } else {
      this.rainPoints.visible = false;
    }

    const ringScale = 1 + Math.sin(this.elapsedTotal * 3.2) * 0.05;
    for (let i = 0; i < this.doorPortals.length; i++) {
      this.doorPortals[i].ringMesh.scale.setScalar(ringScale);
    }

    if (this.npcDialog && this.elapsedTotal > this.npcDialog.until) {
      this.npcDialog = null;
    }

    if (this.camShake > 0) {
      this.camShake = Math.max(0, this.camShake - dt * 1.4);
    }

    // Smooth 0.8s Day/Night vivid environment transition
    if (Math.abs(this.targetDayBlend - this.dayBlend) > 0.001) {
      const step = dt / 0.8;
      if (this.dayBlend < this.targetDayBlend) {
        this.dayBlend = Math.min(this.targetDayBlend, this.dayBlend + step);
      } else {
        this.dayBlend = Math.max(this.targetDayBlend, this.dayBlend - step);
      }
      this.applyDayBlendVisuals(this.dayBlend);
    }

    const followX = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const followZ = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;

    // Keep dynamic sky dome, clouds, birds, vegetation wind, shadow light, and infinite 5x5 chunks synced!
    const stormFactor = this.rainEnabled ? Math.min(1, 0.35 + this.floodStage * 0.16) : 0.05;
    this.dynamicSky?.update(this.elapsedTotal, this.dayBlend, followX, followZ, stormFactor);
    this.daytimeClouds.update(dt, this.dayBlend, followX, followZ);
    this.birdFlocks?.update(dt, this.elapsedTotal, followX, followZ, stormFactor);
    this.campaignLandmarks?.update(dt, this.elapsedTotal, stormFactor);
    const sunOffX = THREE.MathUtils.lerp(-110, 185, this.dayBlend);
    const sunOffY = THREE.MathUtils.lerp(175, 240, this.dayBlend);
    const sunOffZ = THREE.MathUtils.lerp(-85, 120, this.dayBlend);
    this.sunLight.position.set(followX + sunOffX, sunOffY, followZ + sunOffZ);
    this.sunLight.target.position.set(followX, 0, followZ);
    this.sunLight.target.updateMatrixWorld();

    if (this.currentInterior === 'EXTERIOR') {
      this.chunkManager.update(followX, followZ);
    }

    // Subtle melee hit-stop freeze frames for grounded combat feel
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      dt *= 0.15;
    }

    // M07 Rogue Courier Drone flight & collectible evidence chips
    if (this.droneGroup && this.droneActive && !this.droneIntercepted) {
      this.droneAngle += dt * 0.55;
      this.dronePos.set(
        96 + Math.cos(this.droneAngle) * 28,
        5.1 + Math.sin(this.elapsedTotal * 2.4) * 0.45,
        -88 + Math.sin(this.droneAngle) * 24
      );
      this.droneGroup.position.copy(this.dronePos);
      this.droneGroup.rotation.y = -this.droneAngle;
      for (let i = 0; i < this.droneRotors.length; i++) {
        this.droneRotors[i].rotation.y += dt * 28;
      }
    }
    if (this.currentInterior === 'EXTERIOR') {
      for (let i = 0; i < this.evidenceChips.length; i++) {
        const chip = this.evidenceChips[i];
        if (chip.collected) continue;
        chip.mesh.rotation.y += dt * 2.2;
        chip.mesh.position.y = 1.05 + Math.sin(this.elapsedTotal * 2.8 + i) * 0.16;
        if (Math.hypot(followX - chip.x, followZ - chip.z) < 2.4) {
          chip.collected = true;
          chip.mesh.visible = false;
          this.evidenceCollected++;
          soundEngine.playCashChime();
          this.callbacks.onCollectEvidence?.(this.evidenceCollected);
          this.callbacks.onCashDelta?.(5000, 'Recovered Encrypted Evidence Chip');
        }
      }
      // Clear custom waypoint when arrived
      if (this.customWaypoint && Math.hypot(followX - this.customWaypoint.x, followZ - this.customWaypoint.z) < 12) {
        this.callbacks.onToast(`Arrived at ${this.customWaypoint.label}`);
        this.setCustomWaypoint(null);
      }
    }

    if (this.cutsceneShot) {
      this.updateCutsceneCamera(dt);
    } else if (this.arrestState?.active) {
      this.updateArrestSequence(dt);
    } else if (!this.paused) {
      // Smooth health & stamina recovery
      this.playerStamina = Math.min(100, this.playerStamina + dt * (this.isBlocking ? 8 : 22));
      if (this.elapsedTotal - this.lastDamageTime > 5.0 && this.playerHealth < this.playerMaxHealth) {
        this.playerHealth = Math.min(this.playerMaxHealth, this.playerHealth + dt * 5.5);
      }

      if (this.pendingEnterVehicle) {
        this.updateVehicleEntryTransition(dt);
      } else if (this.activeVehicle) {
        this.updateVehiclePhysics(dt);
      } else {
        this.updatePlayerPhysics(dt);
      }

      if (this.currentInterior === 'EXTERIOR') {
        this.updateTraffic(dt);
        this.updatePedestrians(dt);
        this.updatePolice(dt);
      } else if (this.currentInterior === 'PUMP_HOUSE') {
        this.updatePumpHouseStealth(dt);
      }
      this.updateNoiseRings(dt);
      this.updateWeaponAndSmokeFx(dt);
      this.updateProximityPrompts();
      this.updateGameplayCamera(dt);
    } else {
      this.playerHuman?.updateMotion?.({
        dt,
        elapsed: this.elapsedTotal,
        speed: 0,
        verticalVel: 0,
        angularVel: 0,
        holdingPhone: true,
        isCrouching: false,
        actionState: 'phone',
        actionProgress: 0,
      });
      if (this.retroPipeline.isEnabled()) {
        this.retroPipeline.updateOrthoCamera(
          this.playerPos.x,
          this.playerPos.y + 1.25,
          this.playerPos.z,
          dt,
          this.currentInterior !== 'EXTERIOR',
          Boolean(this.activeVehicle),
          0
        );
      }
    }

    // Update Nighttime Protagonist Visibility Light & Vehicle Headlight Rig (zero per-frame allocations)
    const retroCfg = this.retroPipeline.getConfig();
    if (this.activeVehicle) {
      _activePlayerPos.set(this.activeVehicle.x, this.playerPos.y, this.activeVehicle.z);
    } else {
      _activePlayerPos.copy(this.playerPos);
    }
    const nightAmt =
      retroCfg.atmosphereOverride === 'night'
        ? 1.0
        : retroCfg.atmosphereOverride === 'day'
          ? 0.0
          : retroCfg.atmosphereOverride === 'sunset'
            ? 0.45
            : Math.max(0, 1 - this.dayBlend);

    if (this.playerNightLight) {
      this.playerNightLight.position.set(_activePlayerPos.x, _activePlayerPos.y + 3.0, _activePlayerPos.z);
      this.playerNightLight.distance = Math.max(8, retroCfg.nightGlowRadius);
      this.playerNightLight.intensity =
        this.currentInterior === 'EXTERIOR'
          ? nightAmt * retroCfg.nightGlowIntensity * (this.activeVehicle ? 11.5 : 13.5)
          : 5.5;
    }

    // Active Vehicle Headlights: warm forward beam illuminating road edges, turns & curbs at night/dusk/storm
    const headlightFactor =
      this.activeVehicle && this.currentInterior === 'EXTERIOR'
        ? Math.max(nightAmt, this.rainEnabled ? 0.42 : 0)
        : 0;
    if (headlightFactor > 0.08 && this.activeVehicle) {
      const v = this.activeVehicle;
      const fx = Math.sin(v.yaw);
      const fz = Math.cos(v.yaw);
      const frontOff = v.type === 'moto' ? 1.15 : v.type === 'truck' || v.type === 'rig' ? 2.45 : 1.95;
      const hx = v.x + fx * frontOff;
      const hz = v.z + fz * frontOff;
      this.vehicleHeadlight.position.set(hx, 1.25, hz);
      this.vehicleHeadlight.target.position.set(hx + fx * 19, 0.05, hz + fz * 19);
      this.vehicleHeadlight.target.updateMatrixWorld();
      this.vehicleHeadlight.intensity = headlightFactor * (this.engineStalled ? 14 : 38);

      this.headlightBeamMesh.visible = true;
      this.headlightBeamMesh.position.set(hx, 0.09, hz);
      this.headlightBeamMesh.rotation.y = v.yaw;
      const bMat = this.headlightBeamMesh.material as THREE.MeshBasicMaterial;
      bMat.opacity = headlightFactor * (this.engineStalled ? 0.16 : 0.48);
    } else {
      this.vehicleHeadlight.intensity = 0;
      this.headlightBeamMesh.visible = false;
    }

    // Render: Non-destructive 2.5D Retro Pixel World Pipeline when enabled; otherwise original 3D renderer/composer
    const retroActive = this.retroPipeline.isEnabled() && !this.cutsceneShot;
    if (this.retroVegetation) {
      const showVeg = retroActive && retroCfg.vegetationSpriteMode && this.currentInterior === 'EXTERIOR';
      this.retroVegetation.setEnabled(showVeg);
      if (showVeg) {
        const activeCam = this.retroPipeline.getActiveRenderCamera(this.camera);
        this.retroVegetation.update(
          activeCam,
          0.35 + this.dayBlend * 0.65,
          retroCfg.shadowTintColor,
          this.elapsedTotal,
          this.rainEnabled ? 1.85 : 1.0,
          retroCfg.vegetationDensity
        );
      }
    }

    if (retroActive) {
      this.retroPipeline.render({
        scene: this.scene,
        perspectiveCamera: this.camera,
        dt,
        elapsedSec: this.elapsedTotal,
        dayBlend: this.dayBlend,
        rainEnabled: this.rainEnabled,
        floodStage: this.floodStage,
        floodY: this.floodY,
        vehiclePos: this.activeVehicle ? { x: this.activeVehicle.x, z: this.activeVehicle.z } : null,
        vehicleSpeedMs: this.activeVehicle ? Math.hypot(this.activeVehicle.vx, this.activeVehicle.vz) : 0,
        playerPos: _activePlayerPos,
        inInterior: this.currentInterior !== 'EXTERIOR',
        playerRoot: this.playerRoot,
        sunLight: this.sunLight,
        hemiLight: this.hemiLight,
        floodMesh: this.floodMesh,
        skipOutlineObjects: [
          this.skyDome,
          this.rainPoints,
          this.daytimeClouds?.group,
          this.beaconGroup,
          this.floodMesh,
          this.headlightBeamMesh,
        ],
      });
    } else if (this.isSoftwareGl || !this.bloomEnabled) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer.render();
    }

    this.telemetryTimer += dt;
    if (this.telemetryTimer >= 0.085) {
      this.telemetryTimer = 0;
      this.emitTelemetry();
    }

    this.scheduleNextFrame();
  }

  /* ==========================================================================
   * 10. PLAYER PHYSICS, SMOOTH VEHICLE ENTRY, 4-WHEEL PHYSICS & COLLISIONS
   * ======================================================================== */

  private updateVehicleEntryTransition(dt: number) {
    const v = this.pendingEnterVehicle!;
    this.vehicleEnterTimer -= dt;
    const doorX = v.x - Math.cos(v.yaw) * (v.type === 'moto' ? 0.5 : 1.1);
    const doorZ = v.z + Math.sin(v.yaw) * (v.type === 'moto' ? 0.5 : 1.1);
    this.playerPos.x += (doorX - this.playerPos.x) * Math.min(1, dt * 11);
    this.playerPos.z += (doorZ - this.playerPos.z) * Math.min(1, dt * 11);
    this.playerYaw = Math.atan2(v.x - this.playerPos.x, v.z - this.playerPos.z);
    this.playerRoot.position.copy(this.playerPos);
    this.playerRoot.rotation.y = this.playerYaw;
    this.playerHuman?.updateAnimation(dt, 3.2, false, 'normal', 0);

    if (this.vehicleEnterTimer <= 0) {
      this.completeVehicleEntry(v);
    }
  }

  private updatePlayerPhysics(dt: number) {
    if (this.comboResetTimer > 0) this.comboResetTimer = Math.max(0, this.comboResetTimer - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    if (this.combatTimer > 0) {
      this.combatTimer = Math.max(0, this.combatTimer - dt);
      if (this.combatTimer === 0) {
        this.combatAction = 'normal';
      }
    }

    this.isBlocking =
      this.combatTimer <= 0 &&
      (this.rightMouseDown || Boolean(this.keys['KeyK'])) &&
      this.playerStamina > 5;

    const moveYaw = this.retroPipeline?.isUsingOrthoCamera() ? this.retroPipeline.getYawRadians() : this.camYaw;
    _camForward.set(-Math.sin(moveYaw), 0, -Math.cos(moveYaw)).normalize();
    _camRight.set(Math.cos(moveYaw), 0, -Math.sin(moveYaw)).normalize();
    _moveDir.set(0, 0, 0);

    if (this.keys['KeyW'] || this.keys['ArrowUp']) _moveDir.add(_camForward);
    if (this.keys['KeyS'] || this.keys['ArrowDown']) _moveDir.sub(_camForward);
    if (this.keys['KeyD'] || this.keys['ArrowRight']) _moveDir.add(_camRight);
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) _moveDir.sub(_camRight);

    const hasInput = _moveDir.lengthSq() > 0.001;
    if (hasInput) _moveDir.normalize();

    this.isCrouching = Boolean(this.crouchToggled || this.keys['ControlLeft'] || this.keys['ControlRight']);
    const sprinting = Boolean(
      (this.keys['ShiftLeft'] || this.keys['ShiftRight']) &&
        !this.isBlocking &&
        !this.isCrouching &&
        this.playerStamina > 4
    );
    if (sprinting && hasInput) {
      this.playerStamina = Math.max(0, this.playerStamina - dt * 14);
    }

    const inFlood = this.currentInterior === 'EXTERIOR' && this.floodY > 0.3 && this.playerPos.z > 18;
    const baseSpeed = this.isBlocking ? 2.4 : this.isCrouching ? 2.65 : sprinting ? 9.0 : 4.6;
    const targetSpeed = baseSpeed * (inFlood ? 0.62 : 1.0);

    let wantVx = hasInput ? _moveDir.x * targetSpeed : 0;
    let wantVz = hasInput ? _moveDir.z * targetSpeed : 0;

    if (this.combatAction === 'dodge' && this.combatTimer > 0) {
      wantVx = this.dodgeDirX * 12.2;
      wantVz = this.dodgeDirZ * 12.2;
    } else if (this.combatAction === 'punch1' || this.combatAction === 'punch2' || this.combatAction === 'punch3') {
      wantVx *= 0.25;
      wantVz *= 0.25;
    }

    const accel = hasInput ? 18.0 : 24.0;
    const dx = wantVx - this.playerVelX;
    const dz = wantVz - this.playerVelZ;
    const deltaLen = Math.hypot(dx, dz);
    const maxChange = accel * dt;
    if (deltaLen <= maxChange) {
      this.playerVelX = wantVx;
      this.playerVelZ = wantVz;
    } else {
      this.playerVelX += (dx / deltaLen) * maxChange;
      this.playerVelZ += (dz / deltaLen) * maxChange;
    }

    if (this.grounded) this.coyoteTimer = 0.15;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    this.landingRecoveryTimer = Math.max(0, this.landingRecoveryTimer - dt);

    // Spacebar Jump (with ground check, no double-jump, interior ceiling clearance, and takeoff SFX)
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0 && this.combatTimer <= 0) {
      this.crouchToggled = false;
      this.isCrouching = false;
      this.playerVelY = 7.6;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.jumpPhase = 'takeoff';
      this.peakAirVelY = 0;
      soundEngine.playJumpTakeoff();
      soundEngine.playClothRustle();
    }

    this.playerVelY -= 21.5 * dt;
    if (!this.grounded && this.playerVelY < this.peakAirVelY) {
      this.peakAirVelY = this.playerVelY;
    }

    let nextX = this.playerPos.x + this.playerVelX * dt;
    let nextZ = this.playerPos.z + this.playerVelZ * dt;
    let floorY = 0;

    if (this.currentInterior !== 'EXTERIOR') {
      const rig = this.getActiveInteriorRig(this.currentInterior)!;
      floorY = rig.origin.y;
      nextX = Math.max(rig.origin.x + rig.bounds.minX, Math.min(rig.origin.x + rig.bounds.maxX, nextX));
      nextZ = Math.max(rig.origin.z + rig.bounds.minZ, Math.min(rig.origin.z + rig.bounds.maxZ, nextZ));
    } else {
      // Infinite open-world exploration — zero world boundary walls!
      floorY = getInfiniteGroundHeightAt(nextX, nextZ);
      if (this.hitsBuilding(nextX, this.playerPos.z, 0.45)) nextX = this.playerPos.x;
      if (this.hitsBuilding(nextX, nextZ, 0.45)) nextZ = this.playerPos.z;
    }

    this.playerPos.x = nextX;
    this.playerPos.z = nextZ;
    this.playerPos.y += this.playerVelY * dt;

    // Prevent jumping through interior ceilings
    if (this.currentInterior !== 'EXTERIOR') {
      const ceilingY = floorY + 2.8;
      if (this.playerPos.y > ceilingY) {
        this.playerPos.y = ceilingY;
        if (this.playerVelY > 0) this.playerVelY = 0;
      }
    }

    const wasGrounded = this.grounded;
    const footFloodDepth = this.getFloodDepthAt(this.playerPos.x, this.playerPos.z);

    if (this.playerPos.y <= floorY) {
      this.playerPos.y = floorY;
      if (!wasGrounded) {
        const heavyLanding = this.peakAirVelY < -8.2;
        soundEngine.playLanding(heavyLanding, footFloodDepth > 0.14);
        this.landingRecoveryTimer = heavyLanding ? 0.24 : 0.16;
        this.jumpPhase = 'landing';
        this.peakAirVelY = 0;
      }
      this.playerVelY = 0;
      this.grounded = true;
    } else {
      this.grounded = false;
      if (this.playerVelY > 2.2) this.jumpPhase = 'rising';
      else if (this.playerVelY > -1.8) this.jumpPhase = 'apex';
      else this.jumpPhase = 'falling';
    }

    if (this.grounded && this.landingRecoveryTimer <= 0) {
      this.jumpPhase = 'grounded';
    }

    // Floodwater wading drag on foot
    if (footFloodDepth > 0.28) {
      const wadeDamp = Math.max(0.55, 1 - footFloodDepth * 0.35);
      this.playerVelX *= Math.pow(wadeDamp, dt * 6);
      this.playerVelZ *= Math.pow(wadeDamp, dt * 6);
    }

    const horizSpeed = Math.hypot(this.playerVelX, this.playerVelZ);
    this.prevPlayerYaw = this.playerYaw;
    if (horizSpeed > 0.35 && this.combatAction !== 'dodge') {
      const targetYaw = Math.atan2(this.playerVelX, this.playerVelZ);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 13);
    }

    let yawDelta = this.playerYaw - this.prevPlayerYaw;
    while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
    while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
    const angularVel = THREE.MathUtils.clamp(yawDelta / Math.max(0.004, dt), -6, 6);

    if (horizSpeed > 5.8 && Math.abs(angularVel) > 2.4) {
      soundEngine.playClothRustle();
    }

    this.playerRoot.position.copy(this.playerPos);
    this.playerRoot.rotation.y = this.playerYaw;

    const activeState: HumanActionState =
      this.combatTimer > 0 ? this.combatAction : this.isBlocking ? 'block' : 'normal';
    const progress = this.combatTimer > 0 ? 1 - this.combatTimer / Math.max(0.01, this.combatDuration) : 0;

    // Detect real surface under Raka's boots for tactile surface-specific footsteps
    const currentSurface: 'asphalt' | 'concrete' | 'metal' | 'water' | 'wood' | 'rooftop' =
      this.currentInterior === 'PUMP_HOUSE' || this.currentInterior === 'GARAGE'
        ? 'metal'
        : this.currentInterior === 'SAFEHOUSE' || this.currentInterior === 'MOTHERS_HOUSE'
          ? 'wood'
          : this.currentInterior !== 'EXTERIOR'
            ? 'concrete'
            : footFloodDepth > 0.12
              ? 'water'
              : floorY > 1.0
                ? 'rooftop'
                : 'asphalt';

    this.playerHuman?.updateMotion?.({
      dt,
      elapsed: this.elapsedTotal,
      speed: horizSpeed,
      verticalVel: this.playerVelY,
      angularVel,
      holdingPhone: false,
      isCrouching: this.isCrouching,
      jumpPhase: this.jumpPhase,
      actionState: activeState,
      actionProgress: progress,
      onFootstep: (isSpr) => soundEngine.playFootstep(currentSurface, isSpr),
    });
  }

  private updateVehiclePhysics(dt: number) {
    const v = this.activeVehicle!;
    const throttle = (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) - (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
    const steerInput = (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0) - (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0);
    const handbrake = Boolean(this.keys['Space']);
    this.handbrakeActive = handbrake;

    const fwdX = Math.sin(v.yaw);
    const fwdZ = Math.cos(v.yaw);
    const rightX = Math.cos(v.yaw);
    const rightZ = -Math.sin(v.yaw);

    let forwardSpeed = v.vx * fwdX + v.vz * fwdZ;
    let lateralSpeed = v.vx * rightX + v.vz * rightZ;

    // Progressive 3-Tier Flood Vehicle Physics (Shallow / Moderate / Deep) + Suspension Lift
    const floodDepth = this.getFloodDepthAt(v.x, v.z);
    const floodPhys = evaluateVehicleFloodPhysics(
      floodDepth,
      v.type,
      this.vehicleMods.suspensionLevel,
      this.rainEnabled
    );

    const wasStalled = this.engineStalled;
    if (floodPhys.stalled) {
      this.engineStalled = true;
      if (!wasStalled) {
        soundEngine.playEngineStall();
        this.callbacks.onToast(
          `${v.label} stalled in deep ${floodDepth.toFixed(1)}m floodwater! Use higher roads, Mod Garage lift, or the Flood-Rig.`
        );
      }
    } else if (this.engineStalled && floodDepth < floodPhys.stallThreshold * 0.78) {
      this.engineStalled = false;
      soundEngine.playEngineIgnition(v.type);
    }

    const engineTuneBoost = 1 + this.vehicleMods.engineLevel * 0.11;
    const damageMult = this.vehicleHealth < 25 ? 0.68 : 1.0;
    const effAccel = v.accel * engineTuneBoost * floodPhys.accelMultiplier * damageMult;
    const effMaxSpd = v.maxSpeed * engineTuneBoost * floodPhys.speedMultiplier * damageMult;

    let accelEffect = 0;
    if (this.engineStalled) {
      forwardSpeed *= Math.max(0, 1 - 2.6 * dt);
    } else if (throttle > 0) {
      if (forwardSpeed < -0.8) {
        // Crisp transition from reverse back into forward drive
        forwardSpeed = Math.min(0, forwardSpeed + v.brakeForce * 1.15 * dt);
        accelEffect = 0.8;
      } else {
        // Gentle torque curve: punchy launch, smooth taper approaching top speed
        const speedFrac = Math.min(1, Math.max(0, forwardSpeed) / Math.max(1, effMaxSpd));
        const torqueScale = 1.0 - speedFrac * 0.32;
        forwardSpeed += effAccel * torqueScale * dt;
        accelEffect = 1;
      }
    } else if (throttle < 0) {
      if (forwardSpeed > 0.8) {
        // Smooth, strong braking with slight wet-water braking fade
        const wetBrakeScale = floodPhys.tier === 'deep' ? 0.78 : floodPhys.tier === 'moderate' ? 0.88 : 1.0;
        forwardSpeed = Math.max(0, forwardSpeed - v.brakeForce * wetBrakeScale * dt);
        accelEffect = -1.35;
      } else {
        forwardSpeed -= effAccel * 0.56 * dt;
        accelEffect = -0.5;
      }
    } else {
      // Natural coasting drag (higher in moderate/deep water)
      const coastDrag =
        floodPhys.tier === 'deep' ? 3.2 : floodPhys.tier === 'moderate' ? 2.15 : 1.35;
      forwardSpeed *= Math.max(0, 1 - coastDrag * dt);
      if (Math.abs(forwardSpeed) < 0.08) forwardSpeed = 0;
    }

    if (handbrake) {
      forwardSpeed *= Math.max(0, 1 - 2.65 * dt);
      accelEffect = -1.1;
    }

    forwardSpeed = Math.max(-effMaxSpd * 0.36, Math.min(effMaxSpd, forwardSpeed));

    // Smooth steering input ramp + speed-sensitive steering curve (zero jerky snap turns)
    this.steerInputSmoothed = computeSmoothedSteerInput(
      this.steerInputSmoothed,
      steerInput,
      dt,
      this.drivingSettings.drivingSensitivity
    );
    const steerGain = computeSpeedSensitiveSteerGain(
      Math.abs(forwardSpeed),
      v.type,
      this.drivingSettings.drivingSensitivity
    );
    const turnDir = forwardSpeed >= -0.15 ? 1 : -1;
    const driftTurnBoost = handbrake ? 1.32 : 1.0;

    const targetSteer = this.steerInputSmoothed * (v.type === 'moto' ? 0.42 : 0.48);
    v.steerAngle += (targetSteer - v.steerAngle) * Math.min(1, dt * 12);

    if (Math.abs(forwardSpeed) > 0.25) {
      v.yaw +=
        this.steerInputSmoothed *
        v.turnRate *
        steerGain *
        floodPhys.turnDamp *
        driftTurnBoost *
        turnDir *
        dt;
      // Optional gentle road-alignment assist (only nudges subtly when coasting/driving straight on avenues)
      v.yaw += computeGentleRoadAssistYawDelta(
        v.x,
        v.z,
        v.yaw,
        forwardSpeed,
        steerInput,
        this.drivingSettings.steeringAssist,
        dt
      );
    }

    // Terrain & flood-tier dependent lateral grip (wet traction drift without spinning out uncontrollably)
    const onRuralDirt = v.z >= 205 && v.x <= -55;
    const dirtPenalty = onRuralDirt ? (v.type === 'rig' || v.type === 'truck' ? 0.04 : 0.14) : 0;
    const baseGrip = handbrake ? 0.34 : v.type === 'sport' ? 0.94 : v.type === 'moto' ? 0.93 : 0.9;
    const grip = Math.max(0.28, baseGrip - floodPhys.gripPenalty - dirtPenalty);
    lateralSpeed *= Math.pow(1 - grip, dt * 6.2);

    const newFwdX = Math.sin(v.yaw);
    const newFwdZ = Math.cos(v.yaw);
    const newRightX = Math.cos(v.yaw);
    const newRightZ = -Math.sin(v.yaw);

    v.vx = newFwdX * forwardSpeed + newRightX * lateralSpeed;
    v.vz = newFwdZ * forwardSpeed + newRightZ * lateralSpeed;

    const nx = v.x + v.vx * dt;
    const nz = v.z + v.vz * dt;

    const speedMag = Math.hypot(v.vx, v.vz);
    const armorFactor = Math.max(0.45, 1 - this.vehicleMods.armorLevel * 0.18);

    // Vehicle damage states: smoke below 45%, fire below 20%, detonation at 0%
    if (this.vehicleHealth < 45) {
      this.smokeSpawnAccum += dt;
      const interval = this.vehicleHealth < 20 ? 0.08 : 0.18;
      if (this.smokeSpawnAccum >= interval) {
        this.smokeSpawnAccum = 0;
        const hoodX = v.x + Math.sin(v.yaw) * 1.3;
        const hoodZ = v.z + Math.cos(v.yaw) * 1.3;
        this.spawnSmokePuff(hoodX, 1.05, hoodZ, this.vehicleHealth < 20, this.vehicleHealth < 20 ? 1.15 : 0.9);
      }
    }

    // 1. Forgiving Building Collision with Axis-Sliding Glance Response (prevents harsh pinball bounce/wedging)
    const hitBoth = this.hitsBuilding(nx, nz, v.radius);
    if (hitBoth) {
      const canSlideX = !this.hitsBuilding(nx, v.z, v.radius);
      const canSlideZ = !this.hitsBuilding(v.x, nz, v.radius);
      const impact = Math.min(1, speedMag / 28);
      if (impact > 0.18) {
        soundEngine.playCollision(impact * 0.85, true);
        this.camShake = Math.max(this.camShake, impact * 0.28);
        const dmg = Math.round(impact * 12 * armorFactor);
        if (dmg > 0) {
          this.vehicleHealth = Math.max(0, this.vehicleHealth - dmg);
          this.callbacks.onVehicleDamage?.(dmg);
          if (this.vehicleHealth <= 0) {
            this.triggerVehicleExplosion(v);
            return;
          }
        }
      }
      if (canSlideX && !canSlideZ) {
        v.x = nx;
        v.vx *= 0.72;
        v.vz *= -0.14;
      } else if (canSlideZ && !canSlideX) {
        v.z = nz;
        v.vz *= 0.72;
        v.vx *= -0.14;
      } else {
        v.vx *= -0.18;
        v.vz *= -0.18;
      }
      v.bounceVel += 0.65 + impact * 0.85;
      v.pitch -= 0.05 * impact;
    } else {
      v.x = nx;
      v.z = nz;
    }

    // 2. Collisions with other parked/drivable vehicles
    for (const other of this.vehicles) {
      if (other === v) continue;
      const dx = v.x - other.x;
      const dz = v.z - other.z;
      const minDist = v.radius + other.radius;
      const d = Math.hypot(dx, dz);
      if (d < minDist && d > 0.01) {
        const nxDir = dx / d;
        const nzDir = dz / d;
        const overlap = minDist - d;
        v.x += nxDir * overlap * 0.65;
        v.z += nzDir * overlap * 0.65;
        if (!this.hitsBuilding(other.x - nxDir * overlap * 0.4, other.z - nzDir * overlap * 0.4, other.radius)) {
          other.x -= nxDir * overlap * 0.4;
          other.z -= nzDir * overlap * 0.4;
          other.rig.root.position.set(other.x, 0, other.z);
        }
        const impact = Math.min(1, speedMag / 24);
        if (impact > 0.14) {
          soundEngine.playCollision(impact, true);
          this.camShake = Math.max(this.camShake, impact * 0.28);
        }
        v.vx *= 0.45;
        v.vz *= 0.45;
        v.bounceVel += 0.9;
      }
    }

    // 3. Collisions with live moving traffic cars
    for (const car of this.traffic) {
      const cx = car.axis === 'x' ? car.coord : car.lanePos;
      const cz = car.axis === 'z' ? car.coord : car.lanePos;
      const dx = v.x - cx;
      const dz = v.z - cz;
      const minDist = v.radius + 1.85;
      const d = Math.hypot(dx, dz);
      if (d < minDist && d > 0.01) {
        const nxDir = dx / d;
        const nzDir = dz / d;
        const overlap = minDist - d;
        v.x += nxDir * overlap;
        v.z += nzDir * overlap;
        const impact = Math.min(1, (speedMag + car.currentSpeed) / 26);
        if (impact > 0.15) {
          soundEngine.playCollision(impact, true);
          soundEngine.playHorn(car.type);
          this.camShake = Math.max(this.camShake, impact * 0.32);
        }
        v.vx *= 0.42;
        v.vz *= 0.42;
        v.bounceVel += 1.1;
        car.currentSpeed = 0;
        car.stunTimer = 2.2;
      }
    }

    // 4. Collisions with police cruisers (ramming physics)
    for (const cop of this.policeUnits) {
      const dx = v.x - cop.x;
      const dz = v.z - cop.z;
      const minDist = v.radius + 1.9;
      const d = Math.hypot(dx, dz);
      if (d < minDist && d > 0.01) {
        const nxDir = dx / d;
        const nzDir = dz / d;
        const overlap = minDist - d;
        v.x += nxDir * overlap * 0.6;
        v.z += nzDir * overlap * 0.6;
        cop.x -= nxDir * overlap * 0.5;
        cop.z -= nzDir * overlap * 0.5;
        const impact = Math.min(1, speedMag / 22);
        if (impact > 0.15) {
          soundEngine.playCollision(impact, true);
          this.camShake = Math.max(this.camShake, impact * 0.34);
          if (this.heat === 0 && speedMag > 6) {
            this.reportCrime(1, 'Ramming STF Patrol Vehicle', v.x, v.z, true);
          }
        }
        v.vx *= 0.52;
        v.vz *= 0.52;
        v.bounceVel += 1.0;
      }
    }

    // 5. Vehicle-to-pedestrian collision (with crime witness reporting!)
    if (speedMag > 4.2) {
      for (const p of this.pedestrians) {
        if (p.state === 'ko') continue;
        const dx = p.x - v.x;
        const dz = p.z - v.z;
        const d = Math.hypot(dx, dz);
        if (d < v.radius + 0.55) {
          p.hp = 0;
          p.state = 'ko';
          p.actionState = 'ko';
          p.stateTimer = 26;
          p.vx = 0;
          p.vz = 0;
          const pushX = p.x + (dx / Math.max(0.1, d)) * 1.8;
          const pushZ = p.z + (dz / Math.max(0.1, d)) * 1.8;
          if (!this.hitsBuilding(pushX, pushZ, 0.45)) {
            p.x = pushX;
            p.z = pushZ;
          }
          soundEngine.playCollision(0.42, false);
          this.camShake = Math.max(this.camShake, 0.15);
          this.reportCrime(2, 'Vehicular Hit & Run', p.x, p.z);
        }
      }
    }

    // Suspension pitch, roll (motorcycle leans INTO corners, cars lean OUT), road bounce & wheels
    const targetPitch = -accelEffect * (v.type === 'moto' ? 0.065 : 0.045);
    const leanSign = v.type === 'moto' ? 1 : -1;
    const rollMax = v.type === 'moto' ? 0.34 : handbrake ? 0.1 : 0.065;
    const targetRoll = leanSign * steerInput * Math.min(1, Math.abs(forwardSpeed) / 20) * rollMax;
    v.pitch += (targetPitch - v.pitch) * Math.min(1, dt * 8.5);
    v.roll += (targetRoll - v.roll) * Math.min(1, dt * 9.0);

    const roadRipple = Math.sin(v.x * 0.35 + v.z * 0.35) * Math.min(1, Math.abs(forwardSpeed) / 28) * 0.03;
    const springF = (roadRipple - v.bounceY) * 48 - v.bounceVel * 8.5;
    v.bounceVel += springF * dt;
    v.bounceY += v.bounceVel * dt;

    v.rig.root.position.set(v.x, 0, v.z);
    v.rig.root.rotation.y = v.yaw;
    v.rig.bodyGroup.position.y =
      (v.type === 'rig' ? 0.32 : 0) + this.vehicleMods.suspensionLevel * 0.06 + v.bounceY;
    v.rig.bodyGroup.rotation.x = v.pitch;
    v.rig.bodyGroup.rotation.z = v.roll;

    if (v.rig.handlebarGroup) {
      v.rig.handlebarGroup.rotation.y = v.steerAngle * 0.85;
    }

    v.wheelSpin += (forwardSpeed / 0.4) * dt;
    for (let i = 0; i < v.rig.wheels.length; i++) {
      v.rig.wheels[i].rotation.x = v.wheelSpin;
    }
    for (let i = 0; i < v.rig.frontWheels.length; i++) {
      v.rig.frontWheels[i].rotation.y = v.steerAngle;
    }
    const braking = throttle < 0 || handbrake;
    for (let i = 0; i < v.rig.brakeLights.length; i++) {
      v.rig.brakeLights[i].emissiveIntensity = braking ? 3.2 : 1.5;
    }

    // Update visible motorcycle rider animation every frame (straddled grip, lean, cape wind!)
    if (v.type === 'moto') {
      this.playerRoot.visible = true;
      this.playerHuman?.updateMotion?.({
        dt,
        elapsed: this.elapsedTotal,
        speed: Math.abs(forwardSpeed),
        verticalVel: 0,
        angularVel: steerInput * 1.6,
        holdingPhone: false,
        isCrouching: false,
        ridingMoto: {
          active: true,
          steer: steerInput,
          throttle,
          braking,
          speed: forwardSpeed,
          leanRoll: v.roll,
        },
      });
    }

    // Speed-proportional temporary tire splash particles (restrained & grounded, zero permanent spray clouds)
    if (this.waterSprayPoints) {
      const spraying = floodPhys.splashIntensity > 0.1 && Math.abs(forwardSpeed) > 2.8;
      this.waterSprayPoints.visible = spraying;
      if (spraying) {
        const sMat = this.waterSprayPoints.material as THREE.PointsMaterial;
        const speedNormSpray = Math.min(1, Math.abs(forwardSpeed) / 18);
        sMat.opacity = Math.min(0.62, 0.22 + floodPhys.splashIntensity * speedNormSpray * 0.4);
        sMat.size = 0.18 + floodPhys.splashIntensity * 0.12;
        const attr = this.waterSprayPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = attr.array as Float32Array;
        const plumeHeight = Math.min(1.05, (0.25 + floodPhys.splashIntensity * 0.55) * speedNormSpray);
        for (let i = 0; i < arr.length; i += 3) {
          const side = (i % 2 === 0 ? 1 : -1) * (v.type === 'moto' ? 0.35 : 0.92);
          const back = -1.0 - Math.random() * (1.2 + speedNormSpray * 1.4);
          arr[i] = v.x + newFwdX * back + newRightX * side + (Math.random() - 0.5) * 0.42;
          arr[i + 1] = Math.max(0.12, floodDepth) + Math.random() * plumeHeight;
          arr[i + 2] = v.z + newFwdZ * back + newRightZ * side + (Math.random() - 0.5) * 0.42;
        }
        attr.needsUpdate = true;
      }
    }

    this.playerPos.set(v.x, 0, v.z);
    this.playerYaw = v.yaw;

    // Realistic dynamic engine revving, gear shifts, turbo blow-off, exhaust crackles, wind & tire screech!
    const driftIntensity = Math.min(
      1,
      (handbrake && Math.abs(forwardSpeed) > 6 ? 0.85 : 0) +
        (Math.abs(lateralSpeed) > 3.2 ? Math.abs(lateralSpeed) / 12 : 0) +
        (braking && Math.abs(forwardSpeed) > 15 ? 0.55 : 0)
    );
    this.currentGear = soundEngine.updateVehicleAudio(
      Math.abs(forwardSpeed) * 3.6,
      true,
      v.type,
      Math.max(0, throttle),
      driftIntensity,
      {
        stalled: this.engineStalled,
        floodDepth,
        braking,
        damageRatio: 1 - this.vehicleHealth / 100,
      }
    );
  }

  /* ==========================================================================
   * 11. REALISTIC TRAFFIC WITH TRAFFIC-LIGHT CYCLES & OBSTACLE BRAKING
   * ======================================================================== */

  private updateTraffic(dt: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;

    // 10-second alternating traffic light cycle: true = X-avenues green, false = Z-avenues green
    const xGreen = Math.floor(this.elapsedTotal / 10) % 2 === 0;

    for (let i = 0; i < this.traffic.length; i++) {
      const car = this.traffic[i];
      if (car.stunTimer > 0) {
        car.stunTimer = Math.max(0, car.stunTimer - dt);
        continue;
      }

      const cx = car.axis === 'x' ? car.coord : car.lanePos;
      const cz = car.axis === 'z' ? car.coord : car.lanePos;

      let shouldStop = false;

      // 1. Traffic light check when approaching any intersection stop line (8m..15m before intersection)
      const hasGreen = car.axis === 'x' ? xGreen : !xGreen;
      if (!hasGreen) {
        for (let r = 0; r < ROAD_COORDS.length; r++) {
          const distToInter = (ROAD_COORDS[r] - car.coord) * car.dir;
          if (distToInter > 8.5 && distToInter < 15.5) {
            shouldStop = true;
            break;
          }
        }
      }

      // 2. Brake for player ahead
      if (!shouldStop) {
        const dx = px - cx;
        const dz = pz - cz;
        const distPlayer = Math.hypot(dx, dz);
        if (
          distPlayer < 13.5 &&
          ((car.axis === 'x' && Math.sign(dx) === car.dir && Math.abs(dz) < 4.2) ||
            (car.axis === 'z' && Math.sign(dz) === car.dir && Math.abs(dx) < 4.2))
        ) {
          shouldStop = true;
        }
      }

      // 3. Brake for another traffic car directly ahead in the same lane
      if (!shouldStop) {
        for (let j = 0; j < this.traffic.length; j++) {
          if (i === j) continue;
          const other = this.traffic[j];
          if (other.axis === car.axis && Math.abs(other.lanePos - car.lanePos) < 2.2 && other.dir === car.dir) {
            const aheadDist = (other.coord - car.coord) * car.dir;
            if (aheadDist > 0 && aheadDist < 11.5) {
              shouldStop = true;
              break;
            }
          }
        }
      }

      const targetSpd = shouldStop ? 0 : car.baseSpeed;
      car.currentSpeed += (targetSpd - car.currentSpeed) * Math.min(1, dt * (shouldStop ? 7.5 : 3.2));
      car.coord += car.dir * car.currentSpeed * dt;
      // Dynamically stream traffic cars around player across infinite 60m avenues
      const refCoord = car.axis === 'x' ? px : pz;
      const refLane = car.axis === 'x' ? pz : px;
      if (car.coord - refCoord > 210) car.coord = refCoord - 205;
      if (car.coord - refCoord < -210) car.coord = refCoord + 205;
      if (Math.abs(car.lanePos - refLane) > 210) {
        const nearestRoad = Math.round(refLane / 60) * 60 + ((i % 5) - 2) * 60;
        car.lanePos = nearestRoad + (car.dir === 1 ? 3.2 : -3.2);
      }

      if (car.axis === 'x') {
        car.rig.root.position.set(car.coord, 0, car.lanePos);
        car.rig.root.rotation.y = car.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        car.rig.root.position.set(car.lanePos, 0, car.coord);
        car.rig.root.rotation.y = car.dir === 1 ? 0 : Math.PI;
      }

      // Spin traffic wheels & brighten brake lights when stopped
      car.wheelSpin += (car.currentSpeed / 0.4) * dt;
      for (let w = 0; w < car.rig.wheels.length; w++) {
        car.rig.wheels[w].rotation.x = car.wheelSpin;
      }
      for (let b = 0; b < car.rig.brakeLights.length; b++) {
        car.rig.brakeLights[b].emissiveIntensity = shouldStop ? 2.8 : 1.3;
      }
    }
  }

  /* ==========================================================================
   * 12. DENSE LIVING PEDESTRIANS (LOD, CHAT, FLEE, FIGHT, SNITCH & KO)
   * ======================================================================== */

  private updatePedestrians(dt: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
    const vehicleSpeed = this.activeVehicle ? Math.hypot(this.activeVehicle.vx, this.activeVehicle.vz) : 0;

    for (let i = 0; i < this.pedestrians.length; i++) {
      const p = this.pedestrians[i];
      const dxP = px - p.x;
      const dzP = pz - p.z;
      const distPlayer = Math.hypot(dxP, dzP);

      // Stream distant pedestrians seamlessly onto sidewalks near the player's current chunk!
      if (distPlayer > 142 && p.state !== 'fight' && p.state !== 'call_police') {
        const roadBaseX = Math.round(px / 60) * 60;
        const roadBaseZ = Math.round(pz / 60) * 60;
        const onZ = i % 2 === 0;
        const side = i % 4 < 2 ? 9.4 : -9.4;
        const offsetAlong = ((i * 23) % 140) - 70;
        const rx = onZ ? roadBaseX + (((i % 3) - 1) * 60) + side : roadBaseX + offsetAlong;
        const rz = onZ ? roadBaseZ + offsetAlong : roadBaseZ + (((i % 3) - 1) * 60) + side;
        if (!this.hitsBuilding(rx, rz, 0.6)) {
          p.x = rx;
          p.z = rz;
          p.homeX = rx;
          p.homeZ = rz;
          p.human.root.position.set(p.x, getInfiniteGroundHeightAt(p.x, p.z), p.z);
        }
        continue;
      }
      if (distPlayer > 112 && p.state !== 'fight' && p.state !== 'call_police') {
        continue;
      }
      p.lodTick = (p.lodTick + 1) % 3;
      const farLod = distPlayer > 54;
      if (farLod && p.lodTick !== 0) continue;
      const stepDt = farLod ? dt * 3 : dt;

      if (p.actionTimer > 0) {
        p.actionTimer = Math.max(0, p.actionTimer - stepDt);
        if (p.actionTimer === 0 && p.state !== 'ko' && p.state !== 'cower') {
          p.actionState = 'normal';
        }
      }
      if (p.attackCooldown > 0) p.attackCooldown = Math.max(0, p.attackCooldown - stepDt);

      // Panic dodge if speeding vehicle is heading straight at them
      if (
        this.activeVehicle &&
        vehicleSpeed > 7 &&
        distPlayer < 9.5 &&
        (p.state === 'walk' || p.state === 'stand')
      ) {
        p.state = 'flee';
        p.stateTimer = 5;
      }

      // Dynamic Flood Crisis NPC Reaction: evacuate rising flood zones toward higher ground
      if (
        this.floodStage >= 2 &&
        this.floodStage <= 4 &&
        (p.state === 'walk' || p.state === 'stand') &&
        this.getFloodDepthAt(p.x, p.z) > 0.26
      ) {
        p.state = 'flee';
        p.stateTimer = 4.5;
        p.line = '“Water’s rising fast — head for higher ground!”';
      }

      if (p.state === 'ko') {
        p.stateTimer -= stepDt;
        p.vx = 0;
        p.vz = 0;
        if (p.stateTimer <= 0) {
          p.hp = p.maxHp;
          p.state = 'walk';
          p.actionState = 'normal';
        }
      } else if (p.state === 'cower') {
        p.stateTimer -= stepDt;
        p.vx = 0;
        p.vz = 0;
        p.actionState = 'cower';
        p.yaw = Math.atan2(dxP, dzP);
        if (p.stateTimer <= 0) {
          p.state = 'flee';
          p.stateTimer = 8;
          p.actionState = 'normal';
        }
      } else if (p.state === 'call_police') {
        p.stateTimer -= stepDt;
        p.vx = 0;
        p.vz = 0;
        p.actionState = 'phone';
        p.yaw = Math.atan2(dxP, dzP);
        if (p.stateTimer <= 0) {
          this.reportCrime(2, 'Reported Street Crime', p.x, p.z, true);
          this.callbacks.onToast(`${p.name} alerted STF dispatch! Wanted level escalated!`);
          p.state = 'flee';
          p.stateTimer = 10;
          p.actionState = 'normal';
        }
      } else if (p.state === 'flee') {
        p.stateTimer -= stepDt;
        const len = Math.max(0.1, distPlayer);
        const fleeSpd = 5.4;
        p.vx = (-dxP / len) * fleeSpd;
        p.vz = (-dzP / len) * fleeSpd;
        if (p.stateTimer <= 0 || distPlayer > 52) {
          p.state = 'walk';
          p.vx = p.walkSpeed;
          p.vz = 0;
        }
      } else if (p.state === 'fight') {
        p.stateTimer -= stepDt;
        if (this.activeVehicle || distPlayer > 28 || p.stateTimer <= 0) {
          p.state = 'walk';
          p.vx = p.walkSpeed;
          p.vz = 0;
        } else if (distPlayer > 1.7) {
          const chaseSpd = 4.6;
          p.vx = (dxP / distPlayer) * chaseSpd;
          p.vz = (dzP / distPlayer) * chaseSpd;
          p.yaw = Math.atan2(dxP, dzP);
        } else {
          p.vx = 0;
          p.vz = 0;
          p.yaw = Math.atan2(dxP, dzP);
          if (p.attackCooldown <= 0) {
            p.attackCooldown = 1.15;
            p.actionState = 'punch1';
            p.actionTimer = 0.35;
            this.damagePlayer(12, p.name);
          }
        }
      } else if (p.state === 'stand') {
        p.stateTimer -= stepDt;
        p.vx = 0;
        p.vz = 0;
        if (p.stateTimer <= 0) {
          p.state = 'walk';
          p.stateTimer = 8 + (i % 5) * 2;
          const axisZ = i % 2 === 0;
          const sign = Math.random() > 0.5 ? 1 : -1;
          p.vx = axisZ ? 0 : sign * p.walkSpeed;
          p.vz = axisZ ? sign * p.walkSpeed : 0;
        }
      } else {
        // Normal sidewalk strolling with occasional pause to chat
        p.stateTimer -= stepDt;
        if (p.stateTimer <= 0) {
          if (Math.random() < 0.25) {
            p.state = 'stand';
            p.stateTimer = 4 + Math.random() * 5;
            p.vx = 0;
            p.vz = 0;
          } else {
            p.stateTimer = 7 + Math.random() * 6;
            if (Math.random() < 0.35) {
              p.vx *= -1;
              p.vz *= -1;
            }
          }
        }
      }

      // Move pedestrian on sidewalks with building avoidance & ground snapping (zero swimming/floating!)
      if (p.vx !== 0 || p.vz !== 0) {
        let nx = p.x + p.vx * stepDt;
        let nz = p.z + p.vz * stepDt;
        if (this.hitsBuilding(nx, p.z, 0.5)) {
          p.vx *= -1;
          nx = p.x;
        }
        if (this.hitsBuilding(nx, nz, 0.5)) {
          p.vz *= -1;
          nz = p.z;
        }
        p.x = nx;
        p.z = nz;
        p.yaw = Math.atan2(p.vx, p.vz);
      }

      const spd = Math.hypot(p.vx, p.vz);
      const groundY = getInfiniteGroundHeightAt(p.x, p.z);
      p.human.root.position.set(p.x, groundY, p.z);
      p.human.root.rotation.y = p.yaw;
      p.human.updateAnimation(
        stepDt,
        spd,
        p.actionState === 'phone',
        p.actionState,
        p.actionTimer > 0 ? 1 - p.actionTimer / 0.35 : 0
      );
    }
  }

  /* ==========================================================================
   * 13. SMART POLICE PURSUIT, SPATIAL SIRENS, EVASION & B&W ARREST SEQUENCE
   * ======================================================================== */

  private updatePolice(dt: number) {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
    const pvx = this.activeVehicle ? this.activeVehicle.vx : this.playerVelX;
    const pvz = this.activeVehicle ? this.activeVehicle.vz : this.playerVelZ;

    const flash = Math.sin(this.elapsedTotal * 14) > 0;
    let closestCop = 999;
    let closestCopX = px;
    let closestCopZ = pz;

    const activePursuers = this.heat === 0 ? 0 : Math.min(this.policeUnits.length, 1 + this.heat);
    const detectionRadius = computePoliceDetectionRadius(this.heat, this.floodStage, this.rainEnabled);
    let anyCopHasLos = false;

    if (this.heat > 0 && this.currentInterior === 'EXTERIOR') {
      // Check real 2D Line of Sight across building colliders for active STF units
      for (let i = 0; i < activePursuers; i++) {
        const cop = this.policeUnits[i];
        const directDist = Math.hypot(px - cop.x, pz - cop.z);
        if (directDist < closestCop) {
          closestCop = directDist;
          closestCopX = cop.x;
          closestCopZ = cop.z;
        }
        const canSee =
          directDist <= 15 ||
          hasLineOfSight2D(cop.x, cop.z, px, pz, detectionRadius, (sx, sz) => this.hitsBuilding(sx, sz, 0.25));
        if (canSee) {
          anyCopHasLos = true;
        }
      }

      if (anyCopHasLos) {
        this.policeLastKnownPos.set(px, pz);
        this.policeLosLostSec = 0;
        this.policeHasLos = true;
        this.policeState = 'pursuit';
      } else {
        this.policeHasLos = false;
        this.policeLosLostSec += dt;
        this.policeSearchAngle += dt * 0.55;
        this.policeState = this.evadeTimer > 1.0 ? 'evading' : 'searching';
      }
    } else {
      this.policeHasLos = false;
      this.policeLosLostSec = 0;
      this.policeState = 'idle';
    }

    for (let i = 0; i < this.policeUnits.length; i++) {
      const cop = this.policeUnits[i];
      const engaged = i < activePursuers && this.currentInterior === 'EXTERIOR';

      if (cop.rig.redLight && cop.rig.blueLight) {
        cop.rig.redLight.emissiveIntensity = engaged && flash ? 3.2 : 0.35;
        cop.rig.blueLight.emissiveIntensity = engaged && !flash ? 3.2 : 0.35;
      }

      if (engaged) {
        let targetX = this.policeLastKnownPos.x;
        let targetZ = this.policeLastKnownPos.y;
        let chaseSpd = Math.min(39, 15 + this.heat * 4.0);

        if (this.policeHasLos) {
          // Visual contact active: interceptors lead player's velocity vector to cut off escapes
          const leadFactor = cop.role === 'intercept' ? (this.heat >= 5 ? 1.75 : 1.4) : 0.25;
          const directDist = Math.hypot(px - cop.x, pz - cop.z);
          targetX = directDist < 18 ? px : px + pvx * leadFactor;
          targetZ = directDist < 18 ? pz : pz + pvz * leadFactor;
        } else {
          // Visual contact lost: drive to Last-Known Position (LKP), then sweep an expanding radial search
          const distToLkp = Math.hypot(this.policeLastKnownPos.x - cop.x, this.policeLastKnownPos.y - cop.z);
          chaseSpd = Math.min(28, 13 + this.heat * 2.4);
          if (distToLkp < 24 || this.policeLosLostSec > 3.2) {
            const sweepRadius = 22 + (i % 3) * 14 + Math.min(26, this.policeLosLostSec * 2.0);
            const angle = this.policeSearchAngle + i * 2.1;
            targetX = this.policeLastKnownPos.x + Math.cos(angle) * sweepRadius;
            targetZ = this.policeLastKnownPos.y + Math.sin(angle) * sweepRadius;
          }
        }

        const dx = targetX - cop.x;
        const dz = targetZ - cop.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 4.2) {
          const wantYaw = Math.atan2(dx, dz);
          let diff = wantYaw - cop.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          cop.yaw += diff * Math.min(1, dt * 4.5);

          cop.speed += (chaseSpd - cop.speed) * Math.min(1, dt * 3.5);
          const nx = cop.x + Math.sin(cop.yaw) * cop.speed * dt;
          const nz = cop.z + Math.cos(cop.yaw) * cop.speed * dt;
          if (!this.hitsBuilding(nx, nz, 1.9)) {
            cop.x = nx;
            cop.z = nz;
          } else {
            // Slide around building obstacle smoothly
            cop.yaw += dt * 2.8;
            cop.speed *= 0.65;
          }
        } else {
          cop.speed *= Math.max(0, 1 - dt * 5);
        }
      } else {
        cop.patrolAngle += dt * 0.13;
        const tx = Math.cos(cop.patrolAngle + i * 1.15) * 120;
        const tz = Math.sin(cop.patrolAngle + i * 1.15) * 120;
        const dx = tx - cop.x;
        const dz = tz - cop.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 1) {
          cop.yaw = Math.atan2(dx, dz);
          cop.speed = 10.5;
          const nx = cop.x + (dx / dist) * cop.speed * dt;
          const nz = cop.z + (dz / dist) * cop.speed * dt;
          if (!this.hitsBuilding(nx, nz, 1.9)) {
            cop.x = nx;
            cop.z = nz;
          }
        }
      }

      cop.wheelSpin += (cop.speed / 0.4) * dt;
      for (let w = 0; w < cop.rig.wheels.length; w++) {
        cop.rig.wheels[w].rotation.x = cop.wheelSpin;
      }

      cop.rig.root.position.set(cop.x, 0, cop.z);
      cop.rig.root.rotation.y = cop.yaw;
    }

    this.closestPoliceDist = Math.round(closestCop);

    // Spatial distance-attenuated & stereo-panned police siren!
    if (this.heat > 0 && this.currentInterior === 'EXTERIOR' && closestCop < 150) {
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);
      const dx = closestCopX - px;
      const dz = closestCopZ - pz;
      const pan = Math.max(-1, Math.min(1, (dx * rightX + dz * rightZ) / Math.max(12, closestCop)));
      soundEngine.updateSpatialSiren(true, closestCop, pan);
    } else {
      soundEngine.updateSpatialSiren(false, 999, 0);
    }

    // Evasion countdown when player breaks visual contact (LOS broken > 2s or outruns > 72m)
    if (this.heat > 0 && this.currentInterior === 'EXTERIOR') {
      if (!this.policeHasLos && (closestCop > 42 || this.policeLosLostSec > 2.5)) {
        const evadeRate = (closestCop > 75 ? 1.25 : 0.85) * this.alignmentEvadeMultiplier;
        this.evadeTimer += dt * evadeRate;
        if (this.evadeTimer >= 15) {
          this.evadeTimer = 0;
          this.policeLosLostSec = 0;
          this.bustedProgress = 0;
          this.policeState = 'idle';
          this.setHeat(0);
          this.callbacks.onToast('STF lost visual contact — Wanted Level cleared!');
        }
      } else {
        this.evadeTimer = Math.max(0, this.evadeTimer - dt * 1.8);
      }
    } else {
      this.evadeTimer = 0;
    }

    // Arrest progress meter when police have LOS, close in, and player is slow/trapped
    const playerSpeed = Math.hypot(pvx, pvz);
    if (
      this.heat > 0 &&
      this.currentInterior === 'EXTERIOR' &&
      this.policeHasLos &&
      closestCop < 9.5 &&
      playerSpeed < 5.0
    ) {
      this.bustedProgress = Math.min(100, this.bustedProgress + dt * 34);
      if (this.bustedProgress >= 100) {
        this.triggerArrestSequence();
      }
    } else {
      this.bustedProgress = Math.max(0, this.bustedProgress - dt * 26);
    }
  }

  private triggerArrestSequence() {
    if (this.arrestState?.active) return;

    // Pull player out of vehicle cleanly into surrender pose
    if (this.activeVehicle) {
      const v = this.activeVehicle;
      this.detachPlayerFromVehicle(
        new THREE.Vector3(v.x - Math.cos(v.yaw) * 2.2, 0, v.z + Math.sin(v.yaw) * 2.2)
      );
      this.activeVehicle = null;
      soundEngine.updateVehicleAudio(0, false, v.type, 0, 0);
      soundEngine.setRadioInVehicle(false);
    }

    const fine = Math.max(3000, this.heat * 4500);
    this.arrestState = {
      active: true,
      fine,
      charges: this.lastCrimeCharges,
    };
    this.arrestCameraAngle = this.camYaw;
    this.playerVelX = 0;
    this.playerVelZ = 0;
    soundEngine.playArrestSting();
    soundEngine.updateSpatialSiren(false, 999, 0);

    if (this.callbacks.onArrested) {
      this.callbacks.onArrested(fine, this.lastCrimeCharges);
    } else {
      this.callbacks.onBusted();
    }
  }

  private updateArrestSequence(dt: number) {
    // Raka kneels with hands behind head while camera orbits cinematically
    this.playerHuman?.updateAnimation(dt, 0, false, 'surrender', 1);
    this.arrestCameraAngle += dt * 0.35;
    const dist = 4.2;
    this.camera.position.set(
      this.playerPos.x + Math.sin(this.arrestCameraAngle) * dist,
      this.playerPos.y + 1.85,
      this.playerPos.z + Math.cos(this.arrestCameraAngle) * dist
    );
    this.camera.lookAt(this.playerPos.x, this.playerPos.y + 1.05, this.playerPos.z);

    // Keep police cruiser lights flashing behind player
    const flash = Math.sin(this.elapsedTotal * 12) > 0;
    for (const cop of this.policeUnits) {
      if (cop.rig.redLight && cop.rig.blueLight) {
        cop.rig.redLight.emissiveIntensity = flash ? 3.0 : 0.3;
        cop.rig.blueLight.emissiveIntensity = !flash ? 3.0 : 0.3;
      }
    }
  }

  /* ==========================================================================
   * 14. PROXIMITY PROMPTS, CAMERA & TELEMETRY
   * ======================================================================== */

  private updateProximityPrompts() {
    this.nearPortal = null;
    this.nearHotspotId = null;
    this.nearHotspotLabel = null;
    this.nearNpc = null;
    this.nearStealthTarget = null;

    if (this.currentInterior !== 'EXTERIOR') {
      const rig = this.getActiveInteriorRig(this.currentInterior);
      if (!rig) return;
      for (const h of rig.hotspots) {
        const wx = rig.origin.x + h.localPos.x;
        const wz = rig.origin.z + h.localPos.z;
        if (Math.hypot(this.playerPos.x - wx, this.playerPos.z - wz) < h.radius) {
          this.nearHotspotId = h.id;
          this.nearHotspotLabel = h.label;
          break;
        }
      }
      return;
    }

    if (!this.activeVehicle) {
      for (const p of this.doorPortals) {
        if (Math.hypot(this.playerPos.x - p.exteriorPos.x, this.playerPos.z - p.exteriorPos.z) < 4.8) {
          this.nearPortal = p;
          break;
        }
      }

      // Find nearest conscious pedestrian for Talk [E] / Rob [G] / Stealth Takedown [E] while crouched
      let bestDist = 3.6;
      for (const ped of this.pedestrians) {
        if (ped.state === 'ko') continue;
        const d = Math.hypot(ped.x - this.playerPos.x, ped.z - this.playerPos.z);
        if (d < bestDist) {
          bestDist = d;
          this.nearNpc = ped;
        }
        if (this.isCrouching && d < 2.6 && !this.nearStealthTarget) {
          this.nearStealthTarget = ped;
        }
      }
    }
  }

  private updateGameplayCamera(dt: number) {
    const safeDt = Math.min(0.1, dt);
    const isVehicle = Boolean(this.activeVehicle);
    const inInterior = this.currentInterior !== 'EXTERIOR';
    const smoothRate = resolveCameraSmoothingFactor(this.drivingSettings.cameraSmoothing);
    const shakeScale = resolveCameraShakeMultiplier(this.drivingSettings.cameraShake);
    const effShake = this.camShake * shakeScale;

    const speed = isVehicle
      ? Math.hypot(this.activeVehicle!.vx, this.activeVehicle!.vz)
      : Math.hypot(this.playerVelX, this.playerVelZ);
    const speedRatio = Math.min(1, speed / (isVehicle ? 36 : 9.0));

    if (isVehicle && !this.draggingMouse) {
      const targetYaw = this.activeVehicle!.yaw + Math.PI;
      let diff = targetYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      // Smooth heading follow with controlled lag so corners feel cinematic without snapping
      const yawFollow = (this.drivingSettings.cameraSmoothing === 'high' ? 3.1 : this.drivingSettings.cameraSmoothing === 'off' ? 8.0 : 4.4) * (0.75 + speedRatio * 0.5);
      this.camYaw += diff * (1 - Math.exp(-yawFollow * safeDt));
    }

    // Velocity look-ahead shifts camera focus ahead of the vehicle to preview turns & intersections
    const rawLead = isVehicle && !inInterior
      ? computeCameraLookAheadOffset(this.activeVehicle!.vx, this.activeVehicle!.vz, 6.2)
      : { x: 0, z: 0 };
    const leadAlpha = 1 - Math.exp(-4.2 * safeDt);
    this.chaseLookAheadX += (rawLead.x - this.chaseLookAheadX) * leadAlpha;
    this.chaseLookAheadZ += (rawLead.z - this.chaseLookAheadZ) * leadAlpha;

    const baseDist = inInterior
      ? Math.min(3.6, this.camDist)
      : isVehicle
        ? ((this.activeVehicle!.type === 'moto' ? this.camDist + 1.2 : this.camDist + 2.5) + speedRatio * 1.45) *
          this.drivingSettings.cameraDistance
        : this.camDist * this.drivingSettings.cameraDistance;

    const shoulderOffset = inInterior || !isVehicle ? 0.48 : 0;
    const anchorX = this.playerPos.x + Math.cos(this.camYaw) * shoulderOffset;
    const anchorY = this.playerPos.y + (isVehicle ? 1.8 : 1.52);
    const anchorZ = this.playerPos.z - Math.sin(this.camYaw) * shoulderOffset;

    const lookX = anchorX + this.chaseLookAheadX * 0.45;
    const lookZ = anchorZ + this.chaseLookAheadZ * 0.45;

    const dirX = Math.sin(this.camYaw) * Math.cos(this.camPitch);
    const dirY = Math.sin(this.camPitch);
    const dirZ = Math.cos(this.camYaw) * Math.cos(this.camPitch);

    // Narrow-street / building obstruction pull-in so walls don't block the 3D chase camera
    let wantObstructionScale = 1.0;
    if (!inInterior) {
      for (let s = 1; s <= 4; s++) {
        const frac = s * 0.25;
        const testX = anchorX + dirX * baseDist * frac;
        const testZ = anchorZ + dirZ * baseDist * frac;
        if (this.hitsBuilding(testX, testZ, 0.55)) {
          wantObstructionScale = Math.max(0.45, frac - 0.14);
          break;
        }
      }
    }
    const obsAlpha = 1 - Math.exp(-(wantObstructionScale < this.chaseObstructionScale ? 12.0 : 4.0) * safeDt);
    this.chaseObstructionScale += (wantObstructionScale - this.chaseObstructionScale) * obsAlpha;
    const dist = baseDist * this.chaseObstructionScale;

    _camTargetPos.set(
      anchorX + dirX * dist,
      anchorY + dirY * dist,
      anchorZ + dirZ * dist
    );

    if (inInterior) {
      const rig = this.getActiveInteriorRig(this.currentInterior)!;
      _camTargetPos.y = Math.min(rig.origin.y + 3.55, Math.max(rig.origin.y + 1.1, _camTargetPos.y));
    } else {
      _camTargetPos.y = Math.max(1.05, _camTargetPos.y);
    }

    const posAlpha = 1 - Math.exp(-smoothRate * safeDt);
    this.camCurrentPos.lerp(_camTargetPos, posAlpha);
    const shakeX = effShake > 0.001 ? (Math.random() - 0.5) * effShake : 0;
    const shakeY = effShake > 0.001 ? (Math.random() - 0.5) * effShake : 0;
    this.camera.position.set(this.camCurrentPos.x + shakeX, this.camCurrentPos.y + shakeY, this.camCurrentPos.z);
    _camLookTarget.set(lookX, anchorY, lookZ);
    this.camera.lookAt(_camLookTarget);

    // Subtle speed FOV widening (restrained so perspective never distorts)
    const wantFov = 58 + Math.min(7.5, speedRatio * 7.5);
    if (Math.abs(this.camera.fov - wantFov) > 0.05) {
      this.camera.fov += (wantFov - this.camera.fov) * (1 - Math.exp(-5.0 * safeDt));
      this.camera.updateProjectionMatrix();
    }

    if (this.retroPipeline.isEnabled()) {
      const focusX = isVehicle ? this.activeVehicle!.x : this.playerPos.x;
      const focusY = this.playerPos.y + (isVehicle ? 1.4 : 1.25);
      const focusZ = isVehicle ? this.activeVehicle!.z : this.playerPos.z;
      const orthoLead = isVehicle && !inInterior
        ? computeCameraLookAheadOffset(this.activeVehicle!.vx, this.activeVehicle!.vz, 7.5)
        : { x: 0, z: 0 };
      this.retroPipeline.updateOrthoCamera(focusX, focusY, focusZ, dt, inInterior, isVehicle, effShake, {
        lookAheadX: orthoLead.x,
        lookAheadZ: orthoLead.z,
        speedRatio,
        distanceMultiplier: this.drivingSettings.cameraDistance,
        smoothingOverride: smoothRate,
      });
    }
  }

  private updateCutsceneCamera(dt: number) {
    this.cutsceneTime += dt;
    const t = this.cutsceneTime;

    if (this.cutsceneShot === 'intro_aerial') {
      const ang = t * 0.16;
      this.camera.position.set(110 - t * 9, 68 - Math.sin(t * 0.3) * 6, -105 + t * 11 + Math.sin(ang) * 18);
      this.camera.lookAt(15, 18, -15);
    } else if (this.cutsceneShot === 'intro_balcony') {
      const p = SAFEHOUSE_ORIGIN;
      this.camera.position.set(p.x + 2.8 - Math.min(1.6, t * 0.25), p.y + 2.1, p.z + 6.9);
      this.camera.lookAt(p.x, p.y + 1.45, p.z + 4.4);
      this.playerHuman?.updateAnimation(dt, 0, true, 'phone', 0);
    } else if (this.cutsceneShot === 'intro_holomap') {
      const p = SAFEHOUSE_ORIGIN;
      const orbit = 0.55 + t * 0.35;
      this.camera.position.set(p.x + Math.sin(orbit) * 2.4, p.y + 1.85, p.z + 4.7 + Math.cos(orbit) * 2.4);
      this.camera.lookAt(p.x + 0.12, p.y + 1.38, p.z + 4.95);
      this.playerHuman?.updateAnimation(dt, 0, true, 'phone', 0);
    } else if (this.cutsceneShot === 'intro_pushin') {
      const p = this.playerPos;
      const k = Math.min(1, t / 2.2);
      const ease = 1 - Math.pow(1 - k, 3);
      this.camera.position.set(
        THREE.MathUtils.lerp(p.x + 2.4, p.x + 0.52, ease),
        THREE.MathUtils.lerp(p.y + 2.6, p.y + 2.15, ease),
        THREE.MathUtils.lerp(p.z + 6.2, p.z + 3.6, ease)
      );
      this.camera.lookAt(p.x, p.y + 1.45, p.z - 2.0);
      this.playerHuman?.updateAnimation(dt, 0, false, 'normal', 0);
    } else if (this.cutsceneShot === 'raka_ots' || this.cutsceneShot === 'raka_close') {
      const p = SAFEHOUSE_ORIGIN;
      const close = this.cutsceneShot === 'raka_close';
      this.camera.position.set(p.x - (close ? 3.0 : 2.1), p.y + 1.7, p.z - (close ? 2.6 : 1.5));
      this.camera.lookAt(p.x - 4.4, p.y + 1.35, p.z - 4.6);
      this.playerHuman?.updateAnimation(dt, 0, true, 'phone', 0);
    } else if (
      this.cutsceneShot === 'raka_pace' ||
      this.cutsceneShot === 'shenoy_chair' ||
      this.cutsceneShot === 'shenoy_stand' ||
      this.cutsceneShot === 'stf_breach'
    ) {
      const o = APEX_ORIGIN;
      if (this.cutsceneShot === 'raka_pace') {
        this.camera.position.set(o.x + 3.8 + Math.sin(t * 0.6) * 0.6, o.y + 2.0, o.z + 4.4);
        this.camera.lookAt(o.x, o.y + 1.3, o.z + 1.0);
      } else if (this.cutsceneShot === 'shenoy_chair' || this.cutsceneShot === 'shenoy_stand') {
        this.camera.position.set(o.x - 1.4, o.y + 1.55, o.z - 1.2);
        this.camera.lookAt(o.x, o.y + 1.35, o.z + 1.1);
      } else {
        this.camera.position.set(o.x + 3.2, o.y + 2.1, o.z - 0.5);
        this.camera.lookAt(o.x, o.y + 1.45, o.z - 5.0);
      }
    }
  }

  private hitsBuilding(x: number, z: number, radius: number): boolean {
    for (let i = 0; i < this.colliders.length; i++) {
      const b = this.colliders[i];
      if (x + radius > b.minX && x - radius < b.maxX && z + radius > b.minZ && z - radius < b.maxZ) {
        return true;
      }
    }
    const chunkCols = this.chunkManager.getActiveColliders();
    for (let i = 0; i < chunkCols.length; i++) {
      const b = chunkCols[i];
      if (x + radius > b.minX && x - radius < b.maxX && z + radius > b.minZ && z - radius < b.maxZ) {
        return true;
      }
    }
    return false;
  }

  private emitTelemetry() {
    const px = this.activeVehicle ? this.activeVehicle.x : this.playerPos.x;
    const pz = this.activeVehicle ? this.activeVehicle.z : this.playerPos.z;
    const heading = this.activeVehicle ? this.activeVehicle.yaw : this.playerYaw;
    const speedMs = this.activeVehicle
      ? Math.hypot(this.activeVehicle.vx, this.activeVehicle.vz)
      : Math.hypot(this.playerVelX, this.playerVelZ);

    let nearVehicleLabel: string | null = null;
    let nearStealTraffic = false;
    if (this.currentInterior === 'EXTERIOR' && !this.activeVehicle && !this.pendingEnterVehicle) {
      let bestDist = 5.0;
      for (const v of this.vehicles) {
        const d = Math.hypot(v.x - px, v.z - pz);
        if (d < bestDist) {
          bestDist = d;
          nearVehicleLabel = v.label;
        }
      }
      for (const t of this.traffic) {
        const tx = t.axis === 'x' ? t.coord : t.lanePos;
        const tz = t.axis === 'z' ? t.coord : t.lanePos;
        const d = Math.hypot(tx - px, tz - pz);
        if (d < 5.6 && d < bestDist) {
          bestDist = d;
          nearVehicleLabel = t.label;
          nearStealTraffic = true;
        }
      }
    }

    let nearMissionAction: string | null = null;
    if (this.currentInterior !== 'EXTERIOR' && this.nearHotspotLabel) {
      nearMissionAction = this.nearHotspotLabel;
    } else if (this.currentInterior === 'EXTERIOR' && !this.activeVehicle && this.nearPortal) {
      nearMissionAction = this.nearPortal.label;
    } else if (this.currentInterior === 'EXTERIOR' && this.beaconPos) {
      const d = Math.hypot(px - this.beaconPos.x, pz - this.beaconPos.z);
      if (d < 11.5) nearMissionAction = this.beaconLabel;
    }

    let nearNpcPrompt: string | null = null;
    if (this.currentInterior === 'EXTERIOR' && !this.activeVehicle && this.nearNpc && this.nearNpc.state !== 'ko') {
      const p = this.nearNpc;
      nearNpcPrompt = p.robbed
        ? `${p.name} · [E] Talk · [LMB/J] Fight`
        : `${p.name} · [E] Talk · [G] Rob · [LMB/J] Fight`;
    }

    const interiorNames: Record<InteriorId, string> = {
      EXTERIOR: this.getDistrictAt(px, pz),
      SAFEHOUSE: 'Raka’s Safehouse · Silk Grid',
      MOTHERS_HOUSE: 'Mother’s House · Old Rona',
      PUMP_HOUSE: 'Rona Pump House · Dockside',
      APEX_FLOOR14: 'Apex Tower Floor 14 · K-9',
      CYBER_CAFE: 'Silk Grid Cyber Cafe',
      CHAI_TAPRI: 'Sharma Chai Tapri · Silk Grid',
      PAWN_SHOP: 'Old Silk Pawn & Fence',
      MAYORS_OFFICE: 'Mayor Shenoy’s Civic Office',
      TREASURY: 'Rona Municipal Treasury',
      POLICE_HQ: 'Rona Police & Cyber STF HQ',
      GARAGE: 'Underground Mod Garage',
    };

    const navTarget = this.customWaypoint
      ? { x: this.customWaypoint.x, z: this.customWaypoint.z }
      : this.jobMarker
        ? { x: this.jobMarker.x, z: this.jobMarker.z }
        : this.droneActive && !this.droneIntercepted
          ? { x: this.dronePos.x, z: this.dronePos.z }
          : this.beaconPos;

    const distBeacon =
      navTarget && this.currentInterior === 'EXTERIOR'
        ? Math.round(Math.hypot(px - navTarget.x, pz - navTarget.z))
        : null;

    const distanceToJob =
      this.jobMarker && this.currentInterior === 'EXTERIOR'
        ? Math.round(Math.hypot(px - this.jobMarker.x, pz - this.jobMarker.z))
        : null;

    const nearJobPrompt =
      this.jobMarker && distanceToJob !== null && distanceToJob < 12.5
        ? `${this.jobMarker.label} [E]`
        : null;

    const gpsRoute =
      navTarget && this.currentInterior === 'EXTERIOR'
        ? computeGpsRoute(px, pz, heading, navTarget.x, navTarget.z)
        : null;

    let nearDronePrompt: string | null = null;
    if (this.currentInterior === 'EXTERIOR' && this.droneActive && !this.droneIntercepted) {
      if (Math.hypot(px - this.dronePos.x, pz - this.dronePos.z) < 13.0) {
        nearDronePrompt = 'Hijack Rogue Courier Drone [E]';
      }
    }

    const nearStealthTakedown =
      this.currentInterior === 'EXTERIOR' && !this.activeVehicle && this.nearStealthTarget
        ? `Stealth Takedown ${this.nearStealthTarget.name} [E]`
        : null;

    const npcPositions: { x: number; z: number; hostile: boolean }[] = [];
    if (this.currentInterior === 'EXTERIOR') {
      for (let i = 0; i < this.pedestrians.length; i++) {
        const p = this.pedestrians[i];
        if (p.state === 'ko') continue;
        if (Math.hypot(p.x - px, p.z - pz) < 105) {
          npcPositions.push({ x: p.x, z: p.z, hostile: p.state === 'fight' || p.state === 'call_police' });
        }
      }
    }

    const activeFloodDepth = this.getFloodDepthAt(px, pz);

    this.callbacks.onTelemetry({
      x: px,
      z: pz,
      heading,
      speedKmh: Math.round(speedMs * 3.6),
      inVehicle: Boolean(this.activeVehicle),
      vehicleLabel: this.activeVehicle ? this.activeVehicle.label : 'On Foot',
      vehicleType: this.activeVehicle ? this.activeVehicle.type : 'car',
      drifting: Boolean(this.activeVehicle && this.keys['Space'] && speedMs > 7),
      inFloodwater: activeFloodDepth > 0.14,
      floodActive: this.floodY > 0.15,
      floodStage: this.floodStage,
      floodStageLabel: FLOOD_STAGE_LABELS[this.floodStage] ?? 'Clear',
      floodDepthM: Number(activeFloodDepth.toFixed(2)),
      floodDepthTier: classifyFloodDepthTier(activeFloodDepth),
      powerOutageActive: this.floodStage >= 3 && this.floodStage <= 4 && !this.powerRestored,
      vehicleHealth: Math.round(this.vehicleHealth),
      currentGear: this.currentGear,
      handbrakeActive: this.handbrakeActive,
      engineStalled: this.engineStalled,
      jumpPhase: this.jumpPhase,
      interiorId: this.currentInterior,
      nearVehicleLabel,
      nearStealTraffic,
      nearMissionAction: nearJobPrompt || nearDronePrompt || nearStealthTakedown || nearMissionAction,
      nearJobPrompt,
      distanceToJob,
      nearNpcPrompt,
      npcDialog: this.npcDialog ? { speaker: this.npcDialog.speaker, text: this.npcDialog.text } : null,
      zone: interiorNames[this.currentInterior],
      fps: this.measuredFps,
      frameTimeMs: Number(this.lastFrameTimeMs.toFixed(1)),
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      gpuGeometries: this.renderer.info.memory.geometries,
      gpuTextures: this.renderer.info.memory.textures,
      qualityProfile: this.graphicsQuality,
      gpuRenderer: this.gpuRenderer,
      isSoftwareGl: this.isSoftwareGl,
      heat: this.heat,
      bustedProgress: Math.round(this.bustedProgress),
      closestPoliceDist: this.closestPoliceDist,
      policeState: this.policeState,
      policeHasLos: this.policeHasLos,
      policeEvading: this.heat > 0 && (this.evadeTimer > 0.5 || !this.policeHasLos),
      evadeTimerSec: Math.max(0, Math.ceil(15 - this.evadeTimer)),
      arrestState: this.arrestState,
      playerHealth: Math.round(this.playerHealth),
      playerMaxHealth: this.playerMaxHealth,
      playerStamina: Math.round(this.playerStamina),
      isBlocking: this.isBlocking,
      policePositions: this.policeUnits.map((c) => ({ x: c.x, z: c.z })),
      vehiclePositions: this.vehicles.map((v) => ({ x: v.x, z: v.z, type: v.type })),
      npcPositions,
      beaconPos: navTarget,
      distanceToBeacon: distBeacon,
      gpsRoute,
      cc0Loaded: this.cc0Loaded,
      isCrouching: this.isCrouching,
      dayBlend: this.dayBlend,
      activeChunkCoords: this.chunkManager.getActiveChunkInfo(),
      customWaypoint: this.customWaypoint,
      nearDronePrompt,
      nearStealthTakedown,
      evidenceCollected: this.evidenceCollected,
      pumpStealthState: this.pumpStealthState,
      pumpInvestigateTimer: Number(this.pumpInvestigateTimer.toFixed(1)),
      pumpBlackoutActive: this.pumpBlackoutActive,
      pumpAuditLured: this.pumpAuditLured,
      guardCones:
        this.currentInterior === 'PUMP_HOUSE' && this.pumpHouse?.stfGuards
          ? this.pumpHouse.stfGuards.map((g, idx) => {
              const gs = this.pumpGuardStates[idx];
              return {
                x: g.root.position.x,
                z: g.root.position.z,
                yaw: gs?.yaw ?? 0,
                range: this.pumpBlackoutActive ? 2.8 : 5.4,
                state: gs?.stunned ? 'stunned' : this.pumpStealthState,
              };
            })
          : [],
      rowdiesRemaining: this.rowdyAmbushIds.size,
      weaponInventory: this.getWeaponInventory(),
      hitMarkerActive: this.hitMarkerTimer > 0,
    });
  }

  public dispose() {
    this.disposed = true;
    if (this.isSoftwareGl) clearTimeout(this.animId);
    else cancelAnimationFrame(this.animId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('contextmenu', this.onContextMenu);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('resize', this.onResize);
    soundEngine.updateVehicleAudio(0, false, 'car', 0, 0);
    soundEngine.setRadioInVehicle(false);
    soundEngine.updateSpatialSiren(false, 999, 0);
    this.dynamicSky?.dispose();
    this.birdFlocks?.dispose();
    this.chunkManager.dispose();
    this.retroVegetation?.dispose(this.scene);
    this.retroPipeline?.dispose(this.scene, this.sunLight);
    for (const im of this.roadDetailMeshes) {
      this.scene.remove(im);
      im.geometry.dispose();
      if (Array.isArray(im.material)) im.material.forEach((m) => m.dispose());
      else im.material.dispose();
    }
    this.roadDetailMeshes = [];
    if (this.headlightBeamMesh) {
      this.scene.remove(this.headlightBeamMesh);
      this.headlightBeamMesh.geometry.dispose();
      const bm = this.headlightBeamMesh.material as THREE.MeshBasicMaterial;
      bm.map?.dispose();
      bm.dispose();
    }
    this.composer.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
