import * as THREE from 'three';

export interface CapeSimInput {
  dt: number;
  elapsed: number;
  forwardSpeed: number; // local +Z forward speed (m/s)
  verticalVel: number; // player VelY (m/s)
  angularVel: number; // player yaw velocity (rad/s)
  isCrouching: boolean;
  windStrength?: number;
}

/**
 * Lightweight, real-time procedural cloth + spring-damper simulation for Raka's
 * signature left-shoulder draped detective cape and 3-panel articulated trench coat tails.
 * Zero GC allocations per frame; enforces torso/hip collision so fabric never clips inside the body.
 */
export class DetectiveCapePhysics {
  public readonly capeMesh: THREE.Mesh;
  public readonly leftTailMesh: THREE.Mesh;
  public readonly rightTailMesh: THREE.Mesh;
  public readonly backTailMesh: THREE.Mesh;

  private readonly cols = 11;
  private readonly rows = 12;
  private readonly capeGeo: THREE.BufferGeometry;
  private readonly restPositions: Float32Array;
  private readonly currPositions: Float32Array;
  private readonly prevPositions: Float32Array;

  // Smooth spring-damper state for velocity drag, vertical lift & turn momentum
  private dragSmooth = 0;
  private dragVel = 0;
  private turnSmooth = 0;
  private liftSmooth = 0;
  private billowEnergy = 0;

  private capeStyle: 'full' | 'half' | 'none' = 'full';

  constructor(capeMaterial: THREE.Material, coatMaterial: THREE.Material) {
    // 1. Subdivided asymmetric left-shoulder draped cape grid
    // In local Mixamo +Z forward / +X left-hand side:
    // Wraps naturally over Raka's LEFT shoulder (+X) and sweeps diagonally across upper back toward right flank (-X).
    const count = this.cols * this.rows;
    this.restPositions = new Float32Array(count * 3);
    this.currPositions = new Float32Array(count * 3);
    this.prevPositions = new Float32Array(count * 3);
    const uvs = new Float32Array(count * 2);

    const topWidth = 0.48;
    const bottomWidth = 0.78;
    const baseLength = 0.96;

    for (let r = 0; r < this.rows; r++) {
      const v = r / (this.rows - 1); // 0 = shoulder/collar anchor, 1 = flowing hem
      const rowWidth = THREE.MathUtils.lerp(topWidth, bottomWidth, Math.pow(v, 0.82));

      for (let c = 0; c < this.cols; c++) {
        const u = c / (this.cols - 1); // 0 = right back edge (-X), 1 = left shoulder drape (+X)
        const centered = u - 0.5;

        // Asymmetric bias toward left shoulder (+X) and longer left-side detective sweep
        const asymBiasX = 0.055 * (1 - v * 0.25);
        const sideLengthMul = 0.78 + u * 0.34; // longer dramatic sweep on the left shoulder side
        const x = centered * rowWidth + asymBiasX;
        const y = -v * baseLength * sideLengthMul;

        // Top rows wrap organically over the left clavicle & upper back; lower rows drape behind the torso
        const leftShoulderWrap = Math.pow(Math.max(0, u - 0.45) / 0.55, 1.35) * (1 - v * 0.82) * 0.21;
        const collarArc = (1 - Math.abs(centered * 2)) * (1 - v * 0.65) * -0.04;
        const z = -0.145 - v * 0.065 + leftShoulderWrap + collarArc;

        const idx = r * this.cols + c;
        this.restPositions[idx * 3] = x;
        this.restPositions[idx * 3 + 1] = y;
        this.restPositions[idx * 3 + 2] = z;

        this.currPositions[idx * 3] = x;
        this.currPositions[idx * 3 + 1] = y;
        this.currPositions[idx * 3 + 2] = z;

        this.prevPositions[idx * 3] = x;
        this.prevPositions[idx * 3 + 1] = y;
        this.prevPositions[idx * 3 + 2] = z;

        uvs[idx * 2] = u;
        uvs[idx * 2 + 1] = 1 - v;
      }
    }

    const indices: number[] = [];
    for (let r = 0; r < this.rows - 1; r++) {
      for (let c = 0; c < this.cols - 1; c++) {
        const a = r * this.cols + c;
        const b = a + 1;
        const d = a + this.cols;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }

    this.capeGeo = new THREE.BufferGeometry();
    this.capeGeo.setAttribute('position', new THREE.BufferAttribute(this.currPositions, 3));
    this.capeGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.capeGeo.setIndex(indices);
    this.capeGeo.computeVertexNormals();

    this.capeMesh = new THREE.Mesh(this.capeGeo, capeMaterial);
    this.capeMesh.castShadow = true;
    this.capeMesh.receiveShadow = true;
    this.capeMesh.frustumCulled = false;

    // 2. Sculpted Curved 3-Panel Trench Coat Tails (zero boxy geometry!)
    const buildCurvedTailPanel = (
      arcStart: number,
      arcEnd: number,
      topR: number,
      botR: number,
      length: number
    ) => {
      const segU = 7;
      const segV = 8;
      const verts: number[] = [];
      const tUvs: number[] = [];
      const idxs: number[] = [];

      for (let j = 0; j <= segV; j++) {
        const v = j / segV;
        const rad = THREE.MathUtils.lerp(topR, botR, Math.pow(v, 0.85));
        const y = -v * length;
        for (let i = 0; i <= segU; i++) {
          const u = i / segU;
          const ang = THREE.MathUtils.lerp(arcStart, arcEnd, u);
          // Elliptical waist-to-hem flare matching human hips/thighs
          const px = Math.sin(ang) * rad * 1.08;
          const pz = Math.cos(ang) * rad * 0.82;
          verts.push(px, y, pz);
          tUvs.push(u, 1 - v);
        }
      }

      for (let j = 0; j < segV; j++) {
        for (let i = 0; i < segU; i++) {
          const a = j * (segU + 1) + i;
          const b = a + 1;
          const d = a + (segU + 1);
          const e = d + 1;
          idxs.push(a, d, b, b, d, e);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(tUvs, 2));
      geo.setIndex(idxs);
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, coatMaterial);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // Open-front trench panels: Left front/side, Right front/side, Rear center vent panel
    this.leftTailMesh = buildCurvedTailPanel(Math.PI * 0.14, Math.PI * 0.72, 0.175, 0.245, 0.56);
    this.rightTailMesh = buildCurvedTailPanel(-Math.PI * 0.72, -Math.PI * 0.14, 0.175, 0.245, 0.56);
    this.backTailMesh = buildCurvedTailPanel(Math.PI * 0.72, Math.PI * 1.28, 0.175, 0.255, 0.59);
  }

  public setStyle(style: 'full' | 'half' | 'none') {
    this.capeStyle = style;
    this.capeMesh.visible = style !== 'none';
  }

  public update(input: CapeSimInput, leftLegAngle = 0, rightLegAngle = 0) {
    const dt = Math.min(0.033, Math.max(0.001, input.dt));
    const t = input.elapsed;
    const wind = input.windStrength ?? 1.0;

    // 1. Second-order spring-damper for horizontal drag & sprint billow
    const targetDrag = Math.min(1.5, Math.abs(input.forwardSpeed) / 7.0);
    const springForce = (targetDrag - this.dragSmooth) * 34 - this.dragVel * 8.2;
    this.dragVel += springForce * dt;
    this.dragSmooth = Math.max(-0.2, Math.min(1.65, this.dragSmooth + this.dragVel * dt));

    // Rotational centrifugal sway when turning sharply
    const targetTurn = THREE.MathUtils.clamp(-input.angularVel * 0.3, -0.7, 0.7);
    this.turnSmooth = THREE.MathUtils.damp(this.turnSmooth, targetTurn, 8.5, dt);

    // Jump / falling vertical trajectory lag
    const targetLift = THREE.MathUtils.clamp(-input.verticalVel * 0.09, -0.45, 0.58);
    this.liftSmooth = THREE.MathUtils.damp(this.liftSmooth, targetLift, 9.5, dt);

    // Billow energy ramps smoothly during sprinting
    const targetBillow = input.forwardSpeed > 5.5 ? 1.05 : input.forwardSpeed > 1.5 ? 0.38 : 0.12;
    this.billowEnergy = THREE.MathUtils.damp(this.billowEnergy, targetBillow, 5.5, dt);

    // 2. Update 3-panel sculpted coat tails cleanly with stride, speed, jump & turning
    const tailSweep = Math.min(0.68, this.dragSmooth * 0.38) + Math.max(0, this.liftSmooth * 0.45);
    const crouchPull = input.isCrouching ? 0.24 : 0;
    const windIdle = Math.sin(t * 2.15) * 0.038 * wind;

    this.leftTailMesh.rotation.x = THREE.MathUtils.damp(
      this.leftTailMesh.rotation.x,
      0.04 + tailSweep * 0.65 + crouchPull + Math.max(0, -leftLegAngle * 0.38) + windIdle,
      11,
      dt
    );
    this.leftTailMesh.rotation.z = THREE.MathUtils.damp(
      this.leftTailMesh.rotation.z,
      0.04 + this.dragSmooth * 0.12 + this.turnSmooth * 0.28,
      10,
      dt
    );

    this.rightTailMesh.rotation.x = THREE.MathUtils.damp(
      this.rightTailMesh.rotation.x,
      0.04 + tailSweep * 0.65 + crouchPull + Math.max(0, -rightLegAngle * 0.38) - windIdle * 0.85,
      11,
      dt
    );
    this.rightTailMesh.rotation.z = THREE.MathUtils.damp(
      this.rightTailMesh.rotation.z,
      -0.04 - this.dragSmooth * 0.12 + this.turnSmooth * 0.28,
      10,
      dt
    );

    this.backTailMesh.rotation.x = THREE.MathUtils.damp(
      this.backTailMesh.rotation.x,
      0.06 + tailSweep + crouchPull * 1.1 + windIdle * 1.15,
      10,
      dt
    );
    this.backTailMesh.rotation.z = THREE.MathUtils.damp(
      this.backTailMesh.rotation.z,
      this.turnSmooth * 0.38,
      9.5,
      dt
    );

    if (this.capeStyle === 'none') return;

    // 3. Procedural Cloth Vertex Deformation with Spring-Damper Settling & Back-Body Collision Constraint
    const lengthScale = this.capeStyle === 'half' ? 0.56 : 1.0;
    const pos = this.currPositions;
    const rest = this.restPositions;
    const prev = this.prevPositions;
    const settleRate = Math.min(1, dt * 14);

    for (let r = 0; r < this.rows; r++) {
      const v = r / (this.rows - 1);
      const flex = v * v;
      const phase = t * (3.1 + this.dragSmooth * 6.2) - v * 4.2;

      for (let c = 0; c < this.cols; c++) {
        const idx = r * this.cols + c;
        const i3 = idx * 3;
        const u = c / (this.cols - 1);
        const uCenter = u - 0.5;

        const rx = rest[i3];
        const ry = rest[i3 + 1] * lengthScale;
        const rz = rest[i3 + 2];

        if (r === 0) {
          pos[i3] = rx;
          pos[i3 + 1] = ry;
          pos[i3 + 2] = rz;
          continue;
        }

        const waveZ =
          (Math.sin(phase + uCenter * 2.9) * 0.045 + Math.cos(phase * 1.4 - uCenter * 4.0) * 0.022) *
          flex *
          (0.6 * wind + this.billowEnergy * 1.45);
        const waveX = Math.sin(phase * 0.85 + v * 2.2) * 0.03 * flex * wind;

        const backTrail = -(this.dragSmooth * 0.52 + Math.max(0, this.liftSmooth) * 0.38) * flex;
        const liftY =
          (Math.abs(backTrail) * 0.44 + this.liftSmooth * 0.32 + (input.isCrouching ? 0.14 : 0)) * flex;

        const turnShift = this.turnSmooth * 0.56 * flex;
        const flareX = uCenter * this.dragSmooth * 0.18 * flex;

        const tx = rx + waveX + turnShift + flareX;
        const ty = ry + liftY;
        let tz = rz + backTrail + waveZ;

        // Keep fabric cleanly behind torso/shoulders except on the top left-shoulder wrap
        const allowWrap = r <= 2 && u > 0.55;
        const minBackZ = allowWrap ? 0.08 : -0.145 - v * 0.045;
        if (tz > minBackZ) {
          tz = minBackZ;
        }

        const vx = (pos[i3] - prev[i3]) * 0.72;
        const vy = (pos[i3 + 1] - prev[i3 + 1]) * 0.72;
        const vz = (pos[i3 + 2] - prev[i3 + 2]) * 0.72;

        prev[i3] = pos[i3];
        prev[i3 + 1] = pos[i3 + 1];
        prev[i3 + 2] = pos[i3 + 2];

        pos[i3] += (tx - pos[i3]) * settleRate + vx * 0.12;
        pos[i3 + 1] += (ty - pos[i3 + 1]) * settleRate + vy * 0.12;
        pos[i3 + 2] += (tz - pos[i3 + 2]) * settleRate + vz * 0.12;
      }
    }

    const posAttr = this.capeGeo.getAttribute('position') as THREE.BufferAttribute;
    posAttr.needsUpdate = true;
    this.capeGeo.computeVertexNormals();
  }
}
