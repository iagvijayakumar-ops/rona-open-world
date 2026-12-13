export type HudDisplayMode = 'minimal' | 'expanded' | 'cinematic' | 'full' | 'custom';

export interface HudSettings {
  mode: HudDisplayMode;
  hudHidden: boolean;

  // Visual sliders
  scale: number; // 0.78 - 1.22
  opacity: number; // 0.4 - 1.0
  storyStripOpacity: number; // 0.35 - 0.95
  textSize: number; // 0.85 - 1.22
  glassIntensity: number; // 0.45 - 1.55
  magnificationIntensity: number; // 0.0 - 1.8

  // Minimap & Notification display preferences
  minimapSizePx: number; // 140 - 185 (default 160)
  minimapOpacity: number; // 0.45 - 1.0
  minimapPosition: 'bottom-left' | 'bottom-right' | 'top-right';
  minimapRotate: boolean;
  notificationDurationSec: number; // 2.5 - 7.0

  // Configurable keybinds
  controlCenterKey: 'F9' | 'F8' | 'Backquote';
  jumpKey: 'Space' | 'KeyV';

  // Section 1: Player Info
  playerInfo: {
    district: boolean;
    cash: boolean;
    wanted: boolean;
    heat: boolean;
    trace: boolean;
    reputation: boolean;
    health: boolean;
    stamina: boolean;
    vehicleStatus: boolean;
    alignment: boolean;
  };

  // Section 2: Mission Info
  missionInfo: {
    objective: boolean;
    progress: boolean;
    distance: boolean;
    timer: boolean;
    rewards: boolean;
    jobNotifications: boolean;
    storyStrip: boolean;
  };

  // Section 3: Navigation
  navigation: {
    circularRadar: boolean;
    expandedMinimap: boolean;
    gpsRoute: boolean;
    turnByTurn: boolean;
    pois: boolean;
    waypoints: boolean;
  };

  // Section 4: Vehicle HUD
  vehicleHud: {
    speed: boolean;
    vehicleName: boolean;
    damage: boolean;
    gear: boolean;
    handbrake: boolean;
    engineCondition: boolean;
  };

  // Section 5: Notifications
  notifications: {
    messages: boolean;
    calls: boolean;
    bankAlerts: boolean;
    policeScanner: boolean;
    jobInvites: boolean;
    emergencyWarnings: boolean;
  };

  // Section 6: Quick Access bar & panels
  quickAccess: {
    burner: boolean;
    map: boolean;
    jobBoard: boolean;
    radio: boolean;
    garage: boolean;
    wardrobe: boolean;
    evidence: boolean;
    missionHistory: boolean;
  };
}

export const DEFAULT_MINIMAL_HUD: HudSettings = {
  mode: 'minimal',
  hudHidden: false,
  scale: 1.0,
  opacity: 0.96,
  storyStripOpacity: 0.72,
  textSize: 1.0,
  glassIntensity: 1.0,
  magnificationIntensity: 1.0,
  minimapSizePx: 144,
  minimapOpacity: 0.88,
  minimapPosition: 'bottom-left',
  minimapRotate: true,
  notificationDurationSec: 4.0,
  controlCenterKey: 'F9',
  jumpKey: 'Space',
  playerInfo: {
    district: true,
    cash: true,
    wanted: true,
    heat: false,
    trace: false,
    reputation: false,
    health: true,
    stamina: false,
    vehicleStatus: false,
    alignment: false,
  },
  missionInfo: {
    objective: true,
    progress: false,
    distance: true,
    timer: true,
    rewards: false,
    jobNotifications: true,
    storyStrip: true,
  },
  navigation: {
    circularRadar: true,
    expandedMinimap: false,
    gpsRoute: true,
    turnByTurn: true,
    pois: true,
    waypoints: true,
  },
  vehicleHud: {
    speed: true,
    vehicleName: true,
    damage: true,
    gear: true,
    handbrake: true,
    engineCondition: false,
  },
  notifications: {
    messages: true,
    calls: true,
    bankAlerts: true,
    policeScanner: false,
    jobInvites: true,
    emergencyWarnings: true,
  },
  quickAccess: {
    burner: true,
    map: true,
    jobBoard: true,
    radio: true,
    garage: false,
    wardrobe: false,
    evidence: false,
    missionHistory: false,
  },
};

export function createHudPreset(
  mode: Exclude<HudDisplayMode, 'custom'>,
  base: HudSettings = DEFAULT_MINIMAL_HUD
): HudSettings {
  const visual = {
    scale: base.scale,
    opacity: base.opacity,
    storyStripOpacity: base.storyStripOpacity ?? 0.72,
    textSize: base.textSize,
    glassIntensity: base.glassIntensity,
    magnificationIntensity: base.magnificationIntensity,
    minimapSizePx: base.minimapSizePx ?? 160,
    minimapOpacity: base.minimapOpacity ?? 0.96,
    minimapPosition: base.minimapPosition ?? 'bottom-left',
    minimapRotate: base.minimapRotate ?? true,
    notificationDurationSec: base.notificationDurationSec ?? 4.0,
    controlCenterKey: base.controlCenterKey,
    jumpKey: base.jumpKey,
    hudHidden: false,
  };

  if (mode === 'minimal') {
    return { ...DEFAULT_MINIMAL_HUD, ...visual, mode: 'minimal' };
  }

  if (mode === 'cinematic') {
    return {
      ...DEFAULT_MINIMAL_HUD,
      ...visual,
      mode: 'cinematic',
      playerInfo: {
        district: true,
        cash: false,
        alignment: false,
        wanted: true,
        heat: false,
        trace: false,
        reputation: false,
        health: false,
        stamina: false,
        vehicleStatus: false,
      },
      missionInfo: {
        objective: true,
        storyStrip: true,
        progress: false,
        distance: true,
        timer: true,
        rewards: false,
        jobNotifications: true,
      },
      navigation: {
        circularRadar: false,
        expandedMinimap: false,
        gpsRoute: true,
        turnByTurn: false,
        pois: false,
        waypoints: true,
      },
      vehicleHud: {
        speed: true,
        vehicleName: false,
        damage: false,
        gear: false,
        handbrake: false,
        engineCondition: false,
      },
      notifications: {
        messages: false,
        calls: true,
        bankAlerts: false,
        policeScanner: false,
        jobInvites: false,
        emergencyWarnings: true,
      },
      quickAccess: {
        burner: false,
        map: false,
        jobBoard: false,
        radio: false,
        garage: false,
        wardrobe: false,
        evidence: false,
        missionHistory: false,
      },
    };
  }

  if (mode === 'expanded') {
    return {
      ...DEFAULT_MINIMAL_HUD,
      ...visual,
      mode: 'expanded',
      playerInfo: {
        district: true,
        cash: true,
        alignment: true,
        wanted: true,
        heat: true,
        trace: true,
        reputation: true,
        health: true,
        stamina: true,
        vehicleStatus: true,
      },
      missionInfo: {
        objective: true,
        storyStrip: true,
        progress: true,
        distance: true,
        timer: true,
        rewards: true,
        jobNotifications: true,
      },
      navigation: {
        circularRadar: true,
        expandedMinimap: false,
        gpsRoute: true,
        turnByTurn: true,
        pois: true,
        waypoints: true,
      },
      vehicleHud: {
        speed: true,
        vehicleName: true,
        damage: true,
        gear: true,
        handbrake: true,
        engineCondition: true,
      },
      notifications: {
        messages: true,
        calls: true,
        bankAlerts: true,
        policeScanner: true,
        jobInvites: true,
        emergencyWarnings: true,
      },
      quickAccess: {
        burner: true,
        map: true,
        jobBoard: true,
        radio: true,
        garage: true,
        wardrobe: true,
        evidence: false,
        missionHistory: false,
      },
    };
  }

  // 'full'
  return {
    ...DEFAULT_MINIMAL_HUD,
    ...visual,
    mode: 'full',
    playerInfo: {
      district: true,
      cash: true,
      alignment: true,
      wanted: true,
      heat: true,
      trace: true,
      reputation: true,
      health: true,
      stamina: true,
      vehicleStatus: true,
    },
    missionInfo: {
      objective: true,
      storyStrip: true,
      progress: true,
      distance: true,
      timer: true,
      rewards: true,
      jobNotifications: true,
    },
    navigation: {
      circularRadar: true,
      expandedMinimap: true,
      gpsRoute: true,
      turnByTurn: true,
      pois: true,
      waypoints: true,
    },
    vehicleHud: {
      speed: true,
      vehicleName: true,
      damage: true,
      gear: true,
      handbrake: true,
      engineCondition: true,
    },
    notifications: {
      messages: true,
      calls: true,
      bankAlerts: true,
      policeScanner: true,
      jobInvites: true,
      emergencyWarnings: true,
    },
    quickAccess: {
      burner: true,
      map: true,
      jobBoard: true,
      radio: true,
      garage: true,
      wardrobe: true,
      evidence: true,
      missionHistory: true,
    },
  };
}

const HUD_SETTINGS_KEY = 'sz_rona_hud_settings_v1';

export function loadHudSettings(): HudSettings {
  try {
    const raw = localStorage.getItem(HUD_SETTINGS_KEY);
    if (!raw) return DEFAULT_MINIMAL_HUD;
    const parsed = JSON.parse(raw) as Partial<HudSettings>;
    return {
      ...DEFAULT_MINIMAL_HUD,
      ...parsed,
      playerInfo: { ...DEFAULT_MINIMAL_HUD.playerInfo, ...(parsed.playerInfo ?? {}) },
      missionInfo: { ...DEFAULT_MINIMAL_HUD.missionInfo, ...(parsed.missionInfo ?? {}) },
      navigation: { ...DEFAULT_MINIMAL_HUD.navigation, ...(parsed.navigation ?? {}) },
      vehicleHud: { ...DEFAULT_MINIMAL_HUD.vehicleHud, ...(parsed.vehicleHud ?? {}) },
      notifications: { ...DEFAULT_MINIMAL_HUD.notifications, ...(parsed.notifications ?? {}) },
      quickAccess: { ...DEFAULT_MINIMAL_HUD.quickAccess, ...(parsed.quickAccess ?? {}) },
    };
  } catch {
    return DEFAULT_MINIMAL_HUD;
  }
}

export function saveHudSettings(settings: HudSettings): void {
  try {
    localStorage.setItem(HUD_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
