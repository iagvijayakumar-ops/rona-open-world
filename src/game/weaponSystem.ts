export type WeaponId = 'fists' | 'pistol' | 'revolver' | 'shotgun' | 'smg' | 'rifle';

export interface WeaponDef {
  id: WeaponId;
  slot: number;
  name: string;
  shortName: string;
  category: 'melee' | 'pistol' | 'heavy_pistol' | 'shotgun' | 'smg' | 'rifle';
  damage: number;
  pellets: number;
  range: number;
  fireCooldownSec: number;
  magSize: number;
  maxReserve: number;
  reloadSec: number;
  spreadRad: number;
  recoilKick: number;
  priceCash: number;
  ammoPackPrice: number;
  ammoPackCount: number;
  soundFreqHz: number;
  tracerColorHex: number;
}

export const WEAPON_CATALOG: WeaponDef[] = [
  {
    id: 'fists',
    slot: 1,
    name: 'Shock Baton / Fists',
    shortName: 'BATON',
    category: 'melee',
    damage: 24,
    pellets: 1,
    range: 2.8,
    fireCooldownSec: 0.34,
    magSize: 0,
    maxReserve: 0,
    reloadSec: 0,
    spreadRad: 0,
    recoilKick: 0.04,
    priceCash: 0,
    ammoPackPrice: 0,
    ammoPackCount: 0,
    soundFreqHz: 180,
    tracerColorHex: 0x2ce8f5,
  },
  {
    id: 'pistol',
    slot: 2,
    name: 'Katta 9mm Pistol',
    shortName: '9MM',
    category: 'pistol',
    damage: 26,
    pellets: 1,
    range: 30,
    fireCooldownSec: 0.28,
    magSize: 12,
    maxReserve: 96,
    reloadSec: 1.15,
    spreadRad: 0.04,
    recoilKick: 0.07,
    priceCash: 0,
    ammoPackPrice: 1800,
    ammoPackCount: 36,
    soundFreqHz: 520,
    tracerColorHex: 0xffd23f,
  },
  {
    id: 'revolver',
    slot: 3,
    name: 'Heavy .44 Revolver',
    shortName: '.44 MAG',
    category: 'heavy_pistol',
    damage: 54,
    pellets: 1,
    range: 36,
    fireCooldownSec: 0.56,
    magSize: 6,
    maxReserve: 54,
    reloadSec: 1.55,
    spreadRad: 0.025,
    recoilKick: 0.14,
    priceCash: 14000,
    ammoPackPrice: 2400,
    ammoPackCount: 24,
    soundFreqHz: 340,
    tracerColorHex: 0xff8c42,
  },
  {
    id: 'shotgun',
    slot: 4,
    name: 'Dockyard Pump Shotgun',
    shortName: 'SHOTGUN',
    category: 'shotgun',
    damage: 19,
    pellets: 5,
    range: 18,
    fireCooldownSec: 0.78,
    magSize: 6,
    maxReserve: 42,
    reloadSec: 1.85,
    spreadRad: 0.19,
    recoilKick: 0.18,
    priceCash: 26000,
    ammoPackPrice: 3000,
    ammoPackCount: 18,
    soundFreqHz: 210,
    tracerColorHex: 0xffb703,
  },
  {
    id: 'smg',
    slot: 5,
    name: 'Silk Grid Micro-SMG',
    shortName: 'SMG',
    category: 'smg',
    damage: 16,
    pellets: 1,
    range: 25,
    fireCooldownSec: 0.11,
    magSize: 30,
    maxReserve: 180,
    reloadSec: 1.4,
    spreadRad: 0.095,
    recoilKick: 0.055,
    priceCash: 34000,
    ammoPackPrice: 3200,
    ammoPackCount: 60,
    soundFreqHz: 680,
    tracerColorHex: 0x2ce8f5,
  },
  {
    id: 'rifle',
    slot: 6,
    name: 'STF Tactical Carbine',
    shortName: 'CARBINE',
    category: 'rifle',
    damage: 32,
    pellets: 1,
    range: 46,
    fireCooldownSec: 0.16,
    magSize: 28,
    maxReserve: 168,
    reloadSec: 1.7,
    spreadRad: 0.035,
    recoilKick: 0.09,
    priceCash: 52000,
    ammoPackPrice: 4000,
    ammoPackCount: 56,
    soundFreqHz: 420,
    tracerColorHex: 0xff4fd8,
  },
];

export const WEAPON_BY_ID: Record<WeaponId, WeaponDef> = Object.fromEntries(
  WEAPON_CATALOG.map((w) => [w.id, w])
) as Record<WeaponId, WeaponDef>;

export interface WeaponAmmoSlot {
  mag: number;
  reserve: number;
}

export interface WeaponInventoryState {
  activeId: WeaponId;
  unlocked: WeaponId[];
  ammo: Record<WeaponId, WeaponAmmoSlot>;
  reloading: boolean;
  reloadProgress: number;
  armor: number;
  maxArmor: number;
  hitMarkerActive: boolean;
}

export function createInitialWeaponInventory(): WeaponInventoryState {
  return {
    activeId: 'pistol',
    unlocked: ['fists', 'pistol'],
    ammo: {
      fists: { mag: 0, reserve: 0 },
      pistol: { mag: 12, reserve: 48 },
      revolver: { mag: 6, reserve: 24 },
      shotgun: { mag: 6, reserve: 18 },
      smg: { mag: 30, reserve: 90 },
      rifle: { mag: 28, reserve: 84 },
    },
    reloading: false,
    reloadProgress: 0,
    armor: 50,
    maxArmor: 100,
    hitMarkerActive: false,
  };
}

/**
 * Quantizes any aiming yaw angle into 16 crisp directional pixel-art weapon orientations
 * (every 22.5 degrees), matching classic 2.5D retro crime-game weapon sprites.
 */
export function quantizeAimDirection16(yawRad: number): { index: number; snappedYaw: number } {
  const twoPi = Math.PI * 2;
  const norm = ((yawRad % twoPi) + twoPi) % twoPi;
  const step = twoPi / 16;
  const index = Math.round(norm / step) % 16;
  return { index, snappedYaw: index * step };
}
