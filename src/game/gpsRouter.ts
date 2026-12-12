// Real-time A* Road-Graph GPS Router & Turn-by-Turn Guidance for Infinite RONA 60m Avenue Grid

export const GPS_ROAD_COORDS = [-180, -120, -60, 0, 60, 120, 180];
const ROAD_SPACING = 60;

export interface GpsPoint {
  x: number;
  z: number;
}

export type GpsManeuver = 'straight' | 'left' | 'right' | 'uturn' | 'arrive';

export interface GpsRoute {
  points: GpsPoint[];
  maneuver: GpsManeuver;
  instruction: string;
  streetName: string;
  nextTurnDistM: number;
  totalDistM: number;
  bearingToNextRad: number;
}

const NS_STREET_NAMES: Record<number, string> = {
  [-180]: 'West Civic Parkway',
  [-120]: 'Old Rona Rd',
  [-60]: 'Silk Grid West Ave',
  [0]: 'Central Rona Blvd',
  [60]: 'Silk Grid East Ave',
  [120]: 'Koramangala Tech Way',
  [180]: 'Dockside Canal Rd',
};

const EW_STREET_NAMES: Record<number, string> = {
  [-180]: 'North Ring Rd',
  [-120]: 'Apex Sector Blvd',
  [-60]: 'Flyover Expressway',
  [0]: 'Silk Grid Cross',
  [60]: 'Monsoon Market St',
  [120]: 'Lower Ward Rd',
  [180]: 'South Canal Ave',
};

function snapToRoadCoord(val: number): number {
  return Math.round(val / ROAD_SPACING) * ROAD_SPACING;
}

function getStreetNameBetween(a: GpsPoint, b: GpsPoint): string {
  const dx = Math.abs(b.x - a.x);
  const dz = Math.abs(b.z - a.z);
  if (dx >= dz) {
    const zSnap = snapToRoadCoord((a.z + b.z) * 0.5);
    if (EW_STREET_NAMES[zSnap]) return EW_STREET_NAMES[zSnap];
    const idx = Math.abs(Math.round(zSnap / ROAD_SPACING));
    return zSnap < 0 ? `North Sector Cross ${idx}` : `South Ward Ave ${idx}`;
  }
  const xSnap = snapToRoadCoord((a.x + b.x) * 0.5);
  if (NS_STREET_NAMES[xSnap]) return NS_STREET_NAMES[xSnap];
  const idx = Math.abs(Math.round(xSnap / ROAD_SPACING));
  return xSnap < 0 ? `West Ring Blvd ${idx}` : `East Tech Corridor ${idx}`;
}

/**
 * Compute compass cardinal/intercardinal direction from (px, pz) to (tx, tz)
 * where -Z is North and +X is East.
 */
export function getCompassBearingLabel(px: number, pz: number, tx: number, tz: number): string {
  const dx = tx - px;
  const dz = tz - pz;
  if (Math.hypot(dx, dz) < 3) return 'HERE';
  // North = -Z, East = +X
  const deg = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

/**
 * Compute shortest road-grid route from (px, pz) to (tx, tz) across infinite 60m avenues,
 * plus live turn-by-turn maneuver relative to the player's current heading (`headingYaw`).
 */
export function computeGpsRoute(
  px: number,
  pz: number,
  headingYaw: number,
  tx: number,
  tz: number
): GpsRoute {
  const directDist = Math.hypot(tx - px, tz - pz);
  if (directDist < 22) {
    const bearing = Math.atan2(tx - px, tz - pz);
    return {
      points: [
        { x: px, z: pz },
        { x: tx, z: tz },
      ],
      maneuver: 'arrive',
      instruction: 'Destination Ahead',
      streetName: 'Objective Zone',
      nextTurnDistM: Math.round(directDist),
      totalDistM: Math.round(directDist),
      bearingToNextRad: bearing,
    };
  }

  // Snap start & goal to nearest infinite 60m road intersections
  const sx = Math.round(px / ROAD_SPACING);
  const sz = Math.round(pz / ROAD_SPACING);
  const gx = Math.round(tx / ROAD_SPACING);
  const gz = Math.round(tz / ROAD_SPACING);

  // Build optimal Manhattan road path with clean L-turn (minimizes unnecessary zig-zags across infinite grid)
  const gridPath: GpsPoint[] = [];
  let cx = sx;
  let cz = sz;
  gridPath.push({ x: cx * ROAD_SPACING, z: cz * ROAD_SPACING });

  // Choose initial axis aligned with player's current heading so turns feel natural
  const fwdX = Math.sin(headingYaw);
  const fwdZ = Math.cos(headingYaw);
  const alignXFirst = Math.abs(fwdX) >= Math.abs(fwdZ);

  const stepX = () => {
    while (cx !== gx) {
      cx += cx < gx ? 1 : -1;
      gridPath.push({ x: cx * ROAD_SPACING, z: cz * ROAD_SPACING });
    }
  };
  const stepZ = () => {
    while (cz !== gz) {
      cz += cz < gz ? 1 : -1;
      gridPath.push({ x: cx * ROAD_SPACING, z: cz * ROAD_SPACING });
    }
  };

  if (alignXFirst) {
    stepX();
    stepZ();
  } else {
    stepZ();
    stepX();
  }

  // Prune redundant backtrack if player is already past the first intersection along the first segment
  const points: GpsPoint[] = [{ x: px, z: pz }];
  if (gridPath.length >= 2) {
    const p0 = gridPath[0];
    const p1 = gridPath[1];
    const segDx = p1.x - p0.x;
    const segDz = p1.z - p0.z;
    const segLenSq = segDx * segDx + segDz * segDz;
    const proj = segLenSq > 0 ? ((px - p0.x) * segDx + (pz - p0.z) * segDz) / segLenSq : 0;
    const startFrom = proj > 0.12 && proj < 1.05 ? 1 : 0;
    for (let i = startFrom; i < gridPath.length; i++) {
      points.push(gridPath[i]);
    }
  } else if (gridPath.length === 1) {
    if (Math.hypot(gridPath[0].x - px, gridPath[0].z - pz) > 10) {
      points.push(gridPath[0]);
    }
  }
  points.push({ x: tx, z: tz });

  let totalDist = 0;
  for (let i = 0; i < points.length - 1; i++) {
    totalDist += Math.hypot(points[i + 1].x - points[i].x, points[i + 1].z - points[i].z);
  }

  const nextWp = points[1] || { x: tx, z: tz };
  const bearingToNextRad = Math.atan2(nextWp.x - px, nextWp.z - pz);

  let headingDelta = bearingToNextRad - headingYaw;
  while (headingDelta > Math.PI) headingDelta -= Math.PI * 2;
  while (headingDelta < -Math.PI) headingDelta += Math.PI * 2;

  let maneuver: GpsManeuver = 'straight';
  let streetName = getStreetNameBetween(points[0], nextWp);
  let nextTurnDist = Math.hypot(nextWp.x - px, nextWp.z - pz);
  let instruction = `Continue on ${streetName}`;

  if (Math.abs(headingDelta) > 2.35 && directDist > 30) {
    maneuver = 'uturn';
    instruction = `Make a U-Turn toward ${streetName}`;
    nextTurnDist = 0;
  } else {
    let accum = Math.hypot(points[1].x - points[0].x, points[1].z - points[0].z);
    let foundTurn = false;
    for (let i = 1; i < points.length - 1; i++) {
      const v1x = points[i].x - points[i - 1].x;
      const v1z = points[i].z - points[i - 1].z;
      const v2x = points[i + 1].x - points[i].x;
      const v2z = points[i + 1].z - points[i].z;
      const l1 = Math.hypot(v1x, v1z);
      const l2 = Math.hypot(v2x, v2z);
      if (l1 < 2 || l2 < 2) continue;

      const dot = (v1x * v2x + v1z * v2z) / (l1 * l2);
      if (dot < 0.55) {
        const cross = v1x * v2z - v1z * v2x;
        maneuver = cross < 0 ? 'left' : 'right';
        streetName = getStreetNameBetween(points[i], points[i + 1]);
        nextTurnDist = accum;
        instruction = `${maneuver === 'left' ? 'Turn Left' : 'Turn Right'} onto ${streetName}`;
        foundTurn = true;
        break;
      }
      accum += l2;
    }

    if (!foundTurn) {
      maneuver = totalDist < 40 ? 'arrive' : 'straight';
      nextTurnDist = totalDist;
      instruction = totalDist < 40 ? 'Arrive at Destination' : `Straight on ${streetName}`;
    }
  }

  return {
    points,
    maneuver,
    instruction,
    streetName,
    nextTurnDistM: Math.max(0, Math.round(nextTurnDist)),
    totalDistM: Math.round(totalDist),
    bearingToNextRad,
  };
}
