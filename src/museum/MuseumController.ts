import * as THREE from 'three';
import { ColliderBox, InteractableTarget } from './buildMuseum';

export interface GlideWaypoint {
  pos: THREE.Vector3;
  yaw: number;
  pitch: number;
}

export class MuseumController {
  private camera: THREE.PerspectiveCamera;
  private domElement: HTMLElement;
  private colliders: ColliderBox[];
  private interactables: THREE.Object3D[];

  public yaw = 0;
  public pitch = 0.02;
  private keys = new Set<string>();
  private touchMove = { forward: false, backward: false, left: false, right: false };

  private isDragging = false;
  private pointerDownPos = { x: 0, y: 0 };
  private lastPointerPos = { x: 0, y: 0 };
  private dragDistance = 0;

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();

  // Floor hover indicator ring
  private floorRing: THREE.Mesh;

  // Multi-waypoint smooth glide state
  private glideQueue: GlideWaypoint[] = [];
  private activeGlide: {
    startPos: THREE.Vector3;
    startYaw: number;
    startPitch: number;
    end: GlideWaypoint;
    elapsed: number;
    duration: number;
    onComplete?: () => void;
  } | null = null;

  private walkBobPhase = 0;
  public enabled = false;

  public onHoverChange?: (target: InteractableTarget | null) => void;
  public onInteract?: (target: InteractableTarget, hitPoint: THREE.Vector3) => void;

  constructor(
    camera: THREE.PerspectiveCamera,
    domElement: HTMLElement,
    scene: THREE.Scene,
    colliders: ColliderBox[],
    interactables: THREE.Object3D[]
  ) {
    this.camera = camera;
    this.domElement = domElement;
    this.colliders = colliders;
    this.interactables = interactables;

    this.camera.rotation.order = 'YXZ';
    this.camera.position.set(0, 1.72, 10.2);
    this.applyRotation();

    // Subtle brass ring on floor where user hovers to walk
    const ringGeo = new THREE.RingGeometry(0.18, 0.24, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#d9b571',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    });
    this.floorRing = new THREE.Mesh(ringGeo, ringMat);
    this.floorRing.rotation.x = -Math.PI / 2;
    this.floorRing.position.y = 0.015;
    this.floorRing.visible = false;
    scene.add(this.floorRing);

    this.bindEvents();
  }

  private bindEvents() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    this.domElement.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (!this.enabled) return;
    const code = e.code;
    if (
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(
        code
      )
    ) {
      this.keys.add(code);
      this.cancelGlide();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (!this.enabled) return;
    this.isDragging = true;
    this.dragDistance = 0;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.lastPointerPos = { x: e.clientX, y: e.clientY };
    this.domElement.classList.add('dragging');
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.enabled) return;

    if (this.isDragging) {
      const dx = e.clientX - this.lastPointerPos.x;
      const dy = e.clientY - this.lastPointerPos.y;
      this.dragDistance += Math.hypot(dx, dy);
      this.lastPointerPos = { x: e.clientX, y: e.clientY };

      if (this.dragDistance > 3) {
        this.cancelGlide();
        this.yaw += dx * 0.0036;
        this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.0032, -0.7, 0.72);
        this.applyRotation();
      }
      return;
    }

    // Hover raycast for cursor feedback & floor ring
    const rect = this.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const hits = this.raycaster.intersectObjects(this.interactables, false);
    if (hits.length > 0) {
      const hit = hits[0];
      const target = hit.object.userData.interactable as InteractableTarget | undefined;
      if (target) {
        if (target.type === 'floor') {
          this.floorRing.position.set(hit.point.x, 0.015, hit.point.z);
          this.floorRing.visible = hit.distance < 32;
          this.domElement.classList.remove('interactive-hover');
          this.onHoverChange?.(null);
        } else {
          this.floorRing.visible = false;
          this.domElement.classList.add('interactive-hover');
          this.onHoverChange?.(target);
        }
        return;
      }
    }

    this.floorRing.visible = false;
    this.domElement.classList.remove('interactive-hover');
    this.onHoverChange?.(null);
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.domElement.classList.remove('dragging');

    if (!this.enabled) return;

    // Treat short click (< 6px drag) as interact
    const totalMove = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (totalMove < 6 && this.dragDistance < 6) {
      const rect = this.domElement.getBoundingClientRect();
      this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNdc, this.camera);

      const hits = this.raycaster.intersectObjects(this.interactables, false);
      if (hits.length > 0) {
        const hit = hits[0];
        const target = hit.object.userData.interactable as InteractableTarget | undefined;
        if (target) {
          this.onInteract?.(target, hit.point);
        }
      }
    }
  };

  public setTouchDirection(dir: 'forward' | 'backward' | 'left' | 'right', active: boolean) {
    this.touchMove[dir] = active;
    if (active) this.cancelGlide();
  }

  public lookAtPoint(pos: [number, number, number], target: [number, number, number]) {
    const dx = target[0] - pos[0];
    const dy = target[1] - pos[1];
    const dz = target[2] - pos[2];
    const horizDist = Math.hypot(dx, dz) || 0.001;
    // Camera faces -Z at yaw = 0
    const yaw = Math.atan2(-dx, -dz);
    const pitch = THREE.MathUtils.clamp(Math.atan2(dy, horizDist), -0.65, 0.65);
    return { yaw, pitch };
  }

  public glideTo(
    pos: [number, number, number],
    lookAt: [number, number, number],
    onComplete?: () => void
  ) {
    const targetPos = new THREE.Vector3(pos[0], pos[1], pos[2]);
    const { yaw, pitch } = this.lookAtPoint(pos, lookAt);

    // Avoid walking straight through the Center Partition Wall at Z = -26.45 (|X| < 2.55)
    const curZ = this.camera.position.z;
    const dstZ = targetPos.z;
    const crossesPartition = (curZ > -26.1 && dstZ < -26.8) || (curZ < -26.8 && dstZ > -26.1);

    this.glideQueue = [];
    if (crossesPartition && (Math.abs(this.camera.position.x) < 2.8 || Math.abs(targetPos.x) < 2.8)) {
      const sideX = targetPos.x <= 0 ? -3.65 : 3.65;
      const wpPos = new THREE.Vector3(sideX, 1.72, -26.45);
      const wpLook = this.lookAtPoint([wpPos.x, wpPos.y, wpPos.z], [targetPos.x, 1.72, targetPos.z]);
      this.glideQueue.push({ pos: wpPos, yaw: wpLook.yaw, pitch: 0 });
    }

    this.glideQueue.push({ pos: targetPos, yaw, pitch });
    this.startNextGlideSegment(onComplete);
  }

  private startNextGlideSegment(finalCallback?: () => void) {
    const next = this.glideQueue.shift();
    if (!next) {
      finalCallback?.();
      return;
    }

    const dist = this.camera.position.distanceTo(next.pos);
    const angleDiff = Math.abs(shortestAngleDiff(this.yaw, next.yaw));
    const duration = THREE.MathUtils.clamp(dist * 0.22 + angleDiff * 0.35, 0.75, 2.3);

    this.activeGlide = {
      startPos: this.camera.position.clone(),
      startYaw: this.yaw,
      startPitch: this.pitch,
      end: next,
      elapsed: 0,
      duration,
      onComplete: this.glideQueue.length === 0 ? finalCallback : () => this.startNextGlideSegment(finalCallback),
    };
  }

  public cancelGlide() {
    this.activeGlide = null;
    this.glideQueue = [];
  }

  public isGliding(): boolean {
    return this.activeGlide !== null;
  }

  private applyRotation() {
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  public update(dt: number) {
    const clampedDt = Math.min(dt, 0.08);

    // 1. Update smooth camera glide if active
    if (this.activeGlide) {
      const g = this.activeGlide;
      g.elapsed += clampedDt;
      const t = Math.min(g.elapsed / g.duration, 1);
      // Cubic ease in-out
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      this.camera.position.lerpVectors(g.startPos, g.end.pos, ease);
      this.yaw = g.startYaw + shortestAngleDiff(g.startYaw, g.end.yaw) * ease;
      this.pitch = THREE.MathUtils.lerp(g.startPitch, g.end.pitch, ease);
      this.applyRotation();

      if (t >= 1) {
        const cb = g.onComplete;
        this.activeGlide = null;
        cb?.();
      }
      return;
    }

    if (!this.enabled) return;

    // 2. Manual WASD / Arrow walking
    const forward =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.touchMove.forward ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.touchMove.backward ? 1 : 0);
    const strafe =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touchMove.right ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touchMove.left ? 1 : 0);

    if (forward !== 0 || strafe !== 0) {
      const speed = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') ? 6.6 : 4.2;
      const sin = Math.sin(this.yaw);
      const cos = Math.cos(this.yaw);

      // Forward vector in XZ plane is (-sin(yaw), -cos(yaw))
      // Right vector in XZ plane is (cos(yaw), -sin(yaw))
      let moveX = -sin * forward + cos * strafe;
      let moveZ = -cos * forward - sin * strafe;
      const len = Math.hypot(moveX, moveZ) || 1;
      moveX = (moveX / len) * speed * clampedDt;
      moveZ = (moveZ / len) * speed * clampedDt;

      this.camera.position.x += moveX;
      this.camera.position.z += moveZ;

      this.resolveCollisions();

      // Subtle museum stroll head-bob
      this.walkBobPhase += clampedDt * (speed > 5 ? 10 : 7.5);
      this.camera.position.y = 1.72 + Math.sin(this.walkBobPhase) * 0.022;
    } else {
      // Smoothly return eye height to 1.72m
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, 1.72, 0.14);
    }
  }

  private resolveCollisions() {
    // Hard outer sanctuary envelope
    this.camera.position.x = THREE.MathUtils.clamp(this.camera.position.x, -6.2, 6.2);
    this.camera.position.z = THREE.MathUtils.clamp(this.camera.position.z, -57.3, 12.8);

    for (const box of this.colliders) {
      if (
        this.camera.position.x > box.minX &&
        this.camera.position.x < box.maxX &&
        this.camera.position.z > box.minZ &&
        this.camera.position.z < box.maxZ
      ) {
        const pushLeft = this.camera.position.x - box.minX;
        const pushRight = box.maxX - this.camera.position.x;
        const pushFront = this.camera.position.z - box.minZ;
        const pushBack = box.maxZ - this.camera.position.z;
        const minPush = Math.min(pushLeft, pushRight, pushFront, pushBack);

        if (minPush === pushLeft) this.camera.position.x = box.minX;
        else if (minPush === pushRight) this.camera.position.x = box.maxX;
        else if (minPush === pushFront) this.camera.position.z = box.minZ;
        else this.camera.position.z = box.maxZ;
      }
    }
  }

  public dispose() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
  }
}

function shortestAngleDiff(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}
