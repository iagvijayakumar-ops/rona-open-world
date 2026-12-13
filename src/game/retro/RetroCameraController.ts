import * as THREE from 'three';
import {
  computeUnitsPerPixel,
  RetroPixelConfig,
  snapCameraToPixelGrid,
} from './retroConfig';

const _camDir = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _camUp = new THREE.Vector3();
const _camForward = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);
const _smoothCamPos = new THREE.Vector3();
const _snappedCamPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _rotMatrix = new THREE.Matrix4();
const _camQuat = new THREE.Quaternion();

/**
 * Independent 2.5D Angled Orthographic Camera Controller with Pixel-Grid Quantization.
 * Does NOT destroy or replace NagaraWorld's original PerspectiveCamera; players can switch
 * freely between Original 3D Camera and Retro 2.5D Orthographic Camera during gameplay.
 */
export class RetroCameraController {
  public readonly camera: THREE.OrthographicCamera;

  private followTarget = new THREE.Vector3();
  private followInitialized = false;
  private subpixelOffsetX = 0;
  private subpixelOffsetY = 0;
  private unitsPerPixel = 0.1;

  constructor() {
    this.camera = new THREE.OrthographicCamera(-16, 16, 10, -10, 1, 680);
  }

  public resetFollow(): void {
    this.followInitialized = false;
  }

  public getSubpixelOffset(): { x: number; y: number } {
    return { x: this.subpixelOffsetX, y: this.subpixelOffsetY };
  }

  public getUnitsPerPixel(): number {
    return this.unitsPerPixel;
  }

  public getYawRadians(config: RetroPixelConfig): number {
    return THREE.MathUtils.degToRad(config.cameraYawDeg);
  }

  private dynamicHalfH = 13.5;
  private lookAheadX = 0;
  private lookAheadZ = 0;

  /**
   * Updates the orthographic camera's frustum, smooth follow position, driving look-ahead,
   * gentle dynamic speed zoom, and world-space pixel-grid snapping.
   */
  public update(
    config: RetroPixelConfig,
    lowW: number,
    lowH: number,
    targetX: number,
    targetY: number,
    targetZ: number,
    dt: number,
    inInterior: boolean,
    inVehicle: boolean,
    camShake = 0,
    drivingOpts?: {
      lookAheadX?: number;
      lookAheadZ?: number;
      speedRatio?: number;
      distanceMultiplier?: number;
      smoothingOverride?: number;
    }
  ): void {
    const safeDt = Math.min(dt, 0.1);
    const pitchRad = THREE.MathUtils.degToRad(config.cameraPitchDeg);
    const yawRad = THREE.MathUtils.degToRad(config.cameraYawDeg);

    const aspect = lowW / Math.max(1, lowH);
    const distMult = drivingOpts?.distanceMultiplier ?? 1.0;
    const speedRatio = Math.max(0, Math.min(1, drivingOpts?.speedRatio ?? 0));
    // Subtle dynamic zoom-out on acceleration so turns and road intersections stay clearly visible
    const speedZoomBoost = inVehicle && !inInterior ? 1 + speedRatio * 0.16 : 1.0;
    const desiredHalfH = inInterior
      ? Math.min(config.orthoHalfHeight, 5.4)
      : inVehicle
        ? config.orthoHalfHeight * 1.24 * distMult * speedZoomBoost
        : config.orthoHalfHeight * distMult;

    if (!this.followInitialized) {
      this.dynamicHalfH = desiredHalfH;
    } else {
      const zoomAlpha = 1 - Math.exp(-3.8 * safeDt);
      this.dynamicHalfH += (desiredHalfH - this.dynamicHalfH) * zoomAlpha;
    }
    const baseHalfH = this.dynamicHalfH;

    // Cutaway near-plane inside interiors cleanly removes ceilings while preserving characters & furniture
    const orthoDist = inInterior ? 28 : 185;
    const nearPlane = inInterior ? 22.8 : 1.0;
    const farPlane = inInterior ? 95 : 680;

    if (
      Math.abs(this.camera.top - baseHalfH) > 0.0005 ||
      Math.abs(this.camera.right - baseHalfH * aspect) > 0.0005 ||
      Math.abs(this.camera.near - nearPlane) > 0.01 ||
      Math.abs(this.camera.far - farPlane) > 0.01
    ) {
      this.camera.left = -baseHalfH * aspect;
      this.camera.right = baseHalfH * aspect;
      this.camera.top = baseHalfH;
      this.camera.bottom = -baseHalfH;
      this.camera.near = nearPlane;
      this.camera.far = farPlane;
      this.camera.updateProjectionMatrix();
    }

    // Smoothly interpolate look-ahead so direction changes never snap the framing
    const wantLeadX = !inInterior && inVehicle ? (drivingOpts?.lookAheadX ?? 0) : 0;
    const wantLeadZ = !inInterior && inVehicle ? (drivingOpts?.lookAheadZ ?? 0) : 0;
    const leadAlpha = 1 - Math.exp(-3.6 * safeDt);
    this.lookAheadX += (wantLeadX - this.lookAheadX) * leadAlpha;
    this.lookAheadZ += (wantLeadZ - this.lookAheadZ) * leadAlpha;

    _desiredTarget.set(targetX + this.lookAheadX, targetY, targetZ + this.lookAheadZ);
    if (!this.followInitialized) {
      this.followTarget.copy(_desiredTarget);
      this.followInitialized = true;
    } else {
      const followRate = drivingOpts?.smoothingOverride ?? config.cameraFollowSmoothing;
      const alpha = 1 - Math.exp(-followRate * safeDt);
      this.followTarget.lerp(_desiredTarget, alpha);
    }

    const cosPitch = Math.cos(pitchRad);
    const sinPitch = Math.sin(pitchRad);
    const sinYaw = Math.sin(yawRad);
    const cosYaw = Math.cos(yawRad);

    _camDir.set(sinYaw * cosPitch, sinPitch, cosYaw * cosPitch).normalize();
    _smoothCamPos.copy(this.followTarget).addScaledVector(_camDir, orthoDist);

    if (camShake > 0.001) {
      _smoothCamPos.x += (Math.random() - 0.5) * camShake * 0.55;
      _smoothCamPos.y += (Math.random() - 0.5) * camShake * 0.55;
    }

    _camForward.copy(_camDir).negate().normalize();
    _camRight.crossVectors(_camForward, _worldUp).normalize();
    _camUp.crossVectors(_camRight, _camForward).normalize();

    _rotMatrix.makeBasis(_camRight, _camUp, _camDir);
    _camQuat.setFromRotationMatrix(_rotMatrix);

    const upp = computeUnitsPerPixel(baseHalfH, lowH);
    this.unitsPerPixel = upp;

    if (config.texelSnapping) {
      const snap = snapCameraToPixelGrid(
        _smoothCamPos,
        _camRight,
        _camUp,
        _camForward,
        upp,
        _snappedCamPos
      );
      this.camera.position.copy(snap.snappedPosition);
      this.subpixelOffsetX = config.subpixelStabilization ? snap.subpixelOffsetX : 0;
      this.subpixelOffsetY = config.subpixelStabilization ? snap.subpixelOffsetY : 0;
    } else {
      this.camera.position.copy(_smoothCamPos);
      this.subpixelOffsetX = 0;
      this.subpixelOffsetY = 0;
    }

    this.camera.quaternion.copy(_camQuat);
    this.camera.updateMatrixWorld();
  }
}
