'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Gamepad2,
  Glasses,
  Navigation,
  RotateCcw,
} from 'lucide-react';
import {
  VR_WORLD_THEMES,
  calculateVrBeaconProximity,
  clampVrPosition,
  type VrEnvironmentId,
} from '@/lib/domain-rules';
import { t } from '@/lib/i18n';
import type { VrEnvironmentSpec } from '@/lib/types';

interface Vr3DWorldStageProps {
  activeEnv: VrEnvironmentSpec;
  stepIdx: number;
  locale: 'ar' | 'en';
  onBeaconReached?: (beaconIdx: number) => void;
}

export default function Vr3DWorldStage({
  activeEnv,
  stepIdx,
  locale,
  onBeaconReached,
}: Vr3DWorldStageProps) {
  const isAr = locale === 'ar';
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [stereoMode, setStereoMode] = useState(false);
  const [webxrVrSupported, setWebxrVrSupported] = useState(false);
  const [xrPresenting, setXrPresenting] = useState(false);
  const [hudOpen, setHudOpen] = useState(true);
  const [beaconDistance, setBeaconDistance] = useState<number>(0);
  const [beaconReached, setBeaconReached] = useState<boolean>(false);
  const [vrNotice, setVrNotice] = useState<string | null>(null);

  const envIdRef = useRef<VrEnvironmentId>(activeEnv.id as VrEnvironmentId);
  const stepIdxRef = useRef(stepIdx);
  const stereoRef = useRef(stereoMode);
  const onBeaconReachedRef = useRef(onBeaconReached);

  const moveInputRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  const rebuildWorldRef = useRef<((id: VrEnvironmentId) => void) | null>(null);
  const resetExplorerRef = useRef<(() => void) | null>(null);
  const stepMoveRef = useRef<
    ((dir: 'forward' | 'backward' | 'left' | 'right') => void) | null
  >(null);
  const enterWebXrVrRef = useRef<(() => Promise<void>) | null>(null);
  const exitWebXrVrRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    onBeaconReachedRef.current = onBeaconReached;
  }, [onBeaconReached]);

  useEffect(() => {
    stepIdxRef.current = stepIdx;
  }, [stepIdx]);

  useEffect(() => {
    stereoRef.current = stereoMode;
  }, [stereoMode]);

  useEffect(() => {
    const nextId = activeEnv.id as VrEnvironmentId;
    if (envIdRef.current !== nextId) {
      envIdRef.current = nextId;
      rebuildWorldRef.current?.(nextId);
    }
  }, [activeEnv.id]);

  useEffect(() => {
    let cancelled = false;
    const xrNav = (navigator as Navigator & { xr?: XRSystem }).xr;
    if (xrNav && typeof xrNav.isSessionSupported === 'function') {
      xrNav
        .isSessionSupported('immersive-vr')
        .then((supported) => {
          if (!cancelled) setWebxrVrSupported(Boolean(supported));
        })
        .catch(() => {
          if (!cancelled) setWebxrVrSupported(false);
        });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent, pressed: boolean) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          moveInputRef.current.forward = pressed;
          break;
        case 'KeyS':
        case 'ArrowDown':
          moveInputRef.current.backward = pressed;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          moveInputRef.current.left = pressed;
          break;
        case 'KeyD':
        case 'ArrowRight':
          moveInputRef.current.right = pressed;
          break;
      }
    }
    const onDown = (e: KeyboardEvent) => handleKey(e, true);
    const onUp = (e: KeyboardEvent) => handleKey(e, false);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let width = Math.max(320, container.clientWidth);
    let height = Math.max(300, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 80);
    const stereoCamera = new THREE.StereoCamera();
    stereoCamera.aspect = 0.5;
    stereoCamera.eyeSep = 0.064;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType('local');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.7);
    keyLight.position.set(10, 16, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -14;
      keyLight.shadow.camera.right = 14;
      keyLight.shadow.camera.top = 14;
      keyLight.shadow.camera.bottom = -14;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const explorerGroup = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.35,
      metalness: 0.2,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.28,
      metalness: 0.45,
    });
    const wheelMat = new THREE.MeshStandardMaterial({
      color: 0x0f1f4b,
      roughness: 0.78,
      metalness: 0.25,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.1,
      roughness: 0.15,
    });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.32, 1.15), bodyMat);
    chassis.position.y = 0.36;
    explorerGroup.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.65), trimMat);
    cabin.position.set(0, 0.68, -0.08);
    explorerGroup.add(cabin);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.1), visorMat);
    visor.position.set(0, 0.72, -0.4);
    explorerGroup.add(visor);

    const radarDish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.05, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.65, roughness: 0.25 })
    );
    radarDish.position.set(0, 0.96, 0.05);
    explorerGroup.add(radarDish);

    const wheelGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.14, 16);
    [
      [-0.5, 0.2, -0.36],
      [0.5, 0.2, -0.36],
      [-0.5, 0.2, 0.36],
      [0.5, 0.2, 0.36],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      explorerGroup.add(wheel);
    });

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 64;
    shadowCanvas.height = 64;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
      grad.addColorStop(0, 'rgba(15,31,75,0.45)');
      grad.addColorStop(1, 'rgba(15,31,75,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 64, 64);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const explorerShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.85, 24),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    explorerShadow.rotation.x = -Math.PI / 2;
    explorerShadow.position.y = 0.015;
    explorerGroup.add(explorerShadow);
    scene.add(explorerGroup);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minDistance = 3.2;
    controls.maxDistance = 16;

    let worldGroup: THREE.Group | null = null;
    const animatedSpinners: THREE.Object3D[] = [];
    const beaconGroups: { root: THREE.Group; crystal: THREE.Mesh; ring: THREE.Mesh; x: number; z: number }[] = [];

    function disposeObject(obj: THREE.Object3D) {
      obj.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
    }

    function buildBeacons(cfg: (typeof VR_WORLD_THEMES)[VrEnvironmentId], parent: THREE.Group) {
      cfg.beaconPositions.forEach(([bx, bz], idx) => {
        const root = new THREE.Group();
        root.position.set(bx, 0, bz);

        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.7, 0.95, 32),
          new THREE.MeshBasicMaterial({
            color: idx === 0 ? 0xfacc15 : 0x38bdf8,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.03;
        root.add(ring);

        const crystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.45, 0),
          new THREE.MeshStandardMaterial({
            color: idx === 0 ? 0xfacc15 : 0x38bdf8,
            emissive: idx === 0 ? 0xf59e0b : 0x0284c7,
            emissiveIntensity: 0.9,
            roughness: 0.2,
            metalness: 0.4,
          })
        );
        crystal.position.y = 1.45;
        crystal.userData.beaconIdx = idx;
        root.add(crystal);

        const pillar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.16, 2.6, 12),
          new THREE.MeshBasicMaterial({
            color: idx === 0 ? 0xfde047 : 0x7dd3fc,
            transparent: true,
            opacity: 0.25,
          })
        );
        pillar.position.y = 1.3;
        root.add(pillar);

        parent.add(root);
        beaconGroups.push({ root, crystal, ring, x: bx, z: bz });
      });
    }

    function buildWorld(id: VrEnvironmentId) {
      if (worldGroup) {
        scene.remove(worldGroup);
        disposeObject(worldGroup);
        worldGroup = null;
      }
      animatedSpinners.length = 0;
      beaconGroups.length = 0;

      const cfg = VR_WORLD_THEMES[id] ?? VR_WORLD_THEMES.ai_lab;
      scene.background = new THREE.Color(cfg.skyHex);
      scene.fog = new THREE.Fog(cfg.fogHex, 14, 48);
      hemiLight.color.set(cfg.hemiSkyHex);
      hemiLight.groundColor.set(cfg.hemiGroundHex);
      keyLight.color.set(cfg.keyLightHex);

      const group = new THREE.Group();

      const groundMat = new THREE.MeshStandardMaterial({
        color: cfg.floorHex,
        roughness: id === 'mars_mission' ? 0.92 : 0.72,
        metalness: id === 'mars_mission' ? 0.05 : 0.15,
      });
      const ground = new THREE.Mesh(new THREE.CircleGeometry(42, 48), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = !isSoftwareGl;
      group.add(ground);

      const grid = new THREE.GridHelper(24, 24, cfg.accentHex, 0x94a3b8);
      grid.position.y = 0.01;
      group.add(grid);

      if (id === 'ai_lab') {
        const coreBase = new THREE.Mesh(
          new THREE.CylinderGeometry(1.6, 1.9, 0.35, 24),
          new THREE.MeshStandardMaterial({ color: 0x0f1f4b, roughness: 0.4, metalness: 0.6 })
        );
        coreBase.position.set(0, 0.175, -1.5);
        group.add(coreBase);

        const neuralCore = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.85, 1),
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x1d4ed8,
            emissiveIntensity: 0.85,
            roughness: 0.15,
            metalness: 0.5,
          })
        );
        neuralCore.position.set(0, 2.0, -1.5);
        group.add(neuralCore);
        animatedSpinners.push(neuralCore);

        const orbitRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.45, 0.06, 12, 40),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.2 })
        );
        orbitRing.position.set(0, 2.0, -1.5);
        group.add(orbitRing);
        animatedSpinners.push(orbitRing);

        [
          [-4.8, -4.2],
          [4.8, -4.2],
          [-5.4, 2.5],
          [5.4, 2.5],
        ].forEach(([px, pz]) => {
          const consolePod = new THREE.Group();
          consolePod.position.set(px, 0, pz);
          const stand = new THREE.Mesh(
            new THREE.CylinderGeometry(0.45, 0.55, 1.1, 16),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
          );
          stand.position.y = 0.55;
          consolePod.add(stand);
          const screen = new THREE.Mesh(
            new THREE.BoxGeometry(0.95, 0.6, 0.08),
            new THREE.MeshStandardMaterial({
              color: 0x1d4ed8,
              emissive: 0x2563eb,
              emissiveIntensity: 0.6,
            })
          );
          screen.position.set(0, 1.4, 0);
          screen.lookAt(0, 1.4, 5);
          consolePod.add(screen);
          group.add(consolePod);
        });
      } else if (id === 'humanoid_lab') {
        const rigGroup = new THREE.Group();
        rigGroup.position.set(0, 0, -2.2);
        const pad = new THREE.Mesh(
          new THREE.CylinderGeometry(1.5, 1.7, 0.2, 24),
          new THREE.MeshStandardMaterial({ color: 0x0f1f4b, roughness: 0.5 })
        );
        pad.position.y = 0.1;
        rigGroup.add(pad);
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(2.1, 0.1, 12, 32, Math.PI),
          new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.6, roughness: 0.25 })
        );
        arch.position.y = 0.2;
        rigGroup.add(arch);
        const torso = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 1.25, 0.55),
          new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.35 })
        );
        torso.position.y = 1.65;
        rigGroup.add(torso);
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.38, 20, 16),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })
        );
        head.position.y = 2.65;
        rigGroup.add(head);
        group.add(rigGroup);
      } else if (id === 'mars_mission') {
        const domeGroup = new THREE.Group();
        domeGroup.position.set(0, 0, -5.5);
        const domeBase = new THREE.Mesh(
          new THREE.CylinderGeometry(3.4, 3.8, 0.6, 24),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 })
        );
        domeBase.position.y = 0.3;
        domeGroup.add(domeBase);
        const glassDome = new THREE.Mesh(
          new THREE.SphereGeometry(3.1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshStandardMaterial({
            color: 0xbae6fd,
            roughness: 0.12,
            metalness: 0.4,
            transparent: true,
            opacity: 0.78,
          })
        );
        glassDome.position.y = 0.55;
        domeGroup.add(glassDome);
        const antenna = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.1, 2.2, 10),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.25 })
        );
        antenna.position.set(2.4, 1.5, 1.2);
        domeGroup.add(antenna);
        group.add(domeGroup);

        const rockGeo = new THREE.DodecahedronGeometry(0.75, 0);
        const rockMat = new THREE.MeshStandardMaterial({
          color: 0x9a3412,
          roughness: 0.92,
          metalness: 0.05,
        });
        const rockCount = 26;
        const rocks = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
        const dummy = new THREE.Object3D();
        const tint = new THREE.Color();
        for (let i = 0; i < rockCount; i++) {
          const angle = (i / rockCount) * Math.PI * 2;
          const radius = 11 + (i % 3) * 2.8;
          dummy.position.set(Math.cos(angle) * radius, 0.35, Math.sin(angle) * radius);
          dummy.rotation.set(i * 0.4, i * 0.9, 0);
          const s = 0.75 + (i % 4) * 0.45;
          dummy.scale.set(s * 1.2, s * 0.85, s);
          dummy.updateMatrix();
          rocks.setMatrixAt(i, dummy.matrix);
          tint.setHex(i % 2 === 0 ? 0x9a3412 : 0x7c2d12);
          rocks.setColorAt(i, tint);
        }
        rocks.instanceMatrix.needsUpdate = true;
        if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
        group.add(rocks);
      } else if (id === 'smart_factory') {
        const belt = new THREE.Mesh(
          new THREE.BoxGeometry(10.5, 0.45, 1.8),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 })
        );
        belt.position.set(0, 0.225, -2.5);
        group.add(belt);

        const scannerArch = new THREE.Mesh(
          new THREE.BoxGeometry(0.4, 2.2, 2.2),
          new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.3, metalness: 0.5 })
        );
        scannerArch.position.set(0, 1.1, -2.5);
        group.add(scannerArch);

        const armBase = new THREE.Group();
        armBase.position.set(-2.5, 0.45, -2.5);
        const pylon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.4, 1.6, 16),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.5 })
        );
        pylon.position.y = 0.8;
        armBase.add(pylon);
        const boom = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, 0.24, 0.24),
          new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.4 })
        );
        boom.position.set(0.7, 1.55, 0);
        armBase.add(boom);
        group.add(armBase);
        animatedSpinners.push(armBase);

        const crateGeo = new THREE.BoxGeometry(0.75, 0.75, 0.75);
        const crateMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4 });
        const crates = new THREE.InstancedMesh(crateGeo, crateMat, 8);
        const d = new THREE.Object3D();
        for (let i = 0; i < 8; i++) {
          d.position.set(-3.6 + i * 1.05, 0.82, -2.5);
          d.updateMatrix();
          crates.setMatrixAt(i, d.matrix);
        }
        crates.instanceMatrix.needsUpdate = true;
        group.add(crates);
      } else if (id === 'future_city') {
        [
          [-5.5, -5.5, 5.2],
          [0, -6.8, 7.0],
          [5.5, -5.5, 4.8],
        ].forEach(([tx, tz, th]) => {
          const tower = new THREE.Group();
          tower.position.set(tx, 0, tz);
          const core = new THREE.Mesh(
            new THREE.BoxGeometry(2.1, th, 2.1),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.2 })
          );
          core.position.y = th / 2;
          tower.add(core);
          const garden = new THREE.Mesh(
            new THREE.BoxGeometry(2.35, 0.35, 2.35),
            new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.8 })
          );
          garden.position.y = th * 0.55;
          tower.add(garden);
          const solarCap = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 0.25, 2.2),
            new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.7, roughness: 0.15 })
          );
          solarCap.position.y = th + 0.12;
          tower.add(solarCap);
          group.add(tower);
        });

        [-7.5, 7.5].forEach((wx) => {
          const mast = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.22, 4.5, 14),
            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
          );
          mast.position.set(wx, 2.25, -2.5);
          group.add(mast);

          const rotor = new THREE.Group();
          rotor.position.set(wx, 4.4, -2.25);
          for (let b = 0; b < 3; b++) {
            const blade = new THREE.Mesh(
              new THREE.BoxGeometry(0.16, 1.35, 0.05),
              new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 })
            );
            blade.rotation.z = (b * Math.PI * 2) / 3;
            blade.position.set(
              -Math.sin(blade.rotation.z) * 0.65,
              Math.cos(blade.rotation.z) * 0.65,
              0
            );
            rotor.add(blade);
          }
          group.add(rotor);
          animatedSpinners.push(rotor);
        });
      } else if (id === 'obstacle_course') {
        const track = new THREE.Mesh(
          new THREE.BoxGeometry(3.8, 0.04, 15.5),
          new THREE.MeshStandardMaterial({ color: 0x0f1f4b, roughness: 0.65 })
        );
        track.position.set(0, 0.02, 0);
        group.add(track);

        [-3.5, 0, -6.5].forEach((gz, gi) => {
          const gate = new THREE.Group();
          gate.position.set(0, 0, gz);
          const pillarMat = new THREE.MeshStandardMaterial({
            color: gi === 2 ? 0xfacc15 : 0x2563eb,
            roughness: 0.3,
          });
          [-1.9, 1.9].forEach((px) => {
            const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.4, 0.32), pillarMat);
            col.position.set(px, 1.2, 0);
            gate.add(col);
          });
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.35, 0.36), pillarMat);
          lintel.position.set(0, 2.4, 0);
          gate.add(lintel);
          group.add(gate);
        });

        const coneGeo = new THREE.ConeGeometry(0.28, 0.65, 14);
        const coneMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 });
        const cones = new THREE.InstancedMesh(coneGeo, coneMat, 8);
        const cd = new THREE.Object3D();
        for (let i = 0; i < 8; i++) {
          const side = i % 2 === 0 ? -1.4 : 1.4;
          cd.position.set(side, 0.325, 4.5 - i * 1.45);
          cd.updateMatrix();
          cones.setMatrixAt(i, cd.matrix);
        }
        cones.instanceMatrix.needsUpdate = true;
        group.add(cones);
      }

      buildBeacons(cfg, group);
      worldGroup = group;
      scene.add(group);

      explorerGroup.position.set(cfg.spawn[0], 0, cfg.spawn[1]);
      explorerGroup.rotation.y = 0;
      camera.position.set(cfg.spawn[0], 3.4, cfg.spawn[1] + 5.2);
      controls.target.set(cfg.spawn[0], 0.9, cfg.spawn[1] - 1.5);
      controls.update();
    }

    buildWorld(envIdRef.current);

    rebuildWorldRef.current = (id: VrEnvironmentId) => {
      buildWorld(id);
    };

    resetExplorerRef.current = () => {
      const cfg = VR_WORLD_THEMES[envIdRef.current] ?? VR_WORLD_THEMES.ai_lab;
      explorerGroup.position.set(cfg.spawn[0], 0, cfg.spawn[1]);
      explorerGroup.rotation.y = 0;
      camera.position.set(cfg.spawn[0], 3.4, cfg.spawn[1] + 5.2);
      controls.target.set(cfg.spawn[0], 0.9, cfg.spawn[1] - 1.5);
      controls.update();
    };

    stepMoveRef.current = (dir) => {
      if (disposed) return;
      if (dir === 'left') {
        explorerGroup.rotation.y += 0.25;
      } else if (dir === 'right') {
        explorerGroup.rotation.y -= 0.25;
      } else {
        const yaw = explorerGroup.rotation.y;
        const speed = dir === 'forward' ? 0.85 : -0.85;
        const nextClamped = clampVrPosition(
          explorerGroup.position.x - Math.sin(yaw) * speed,
          explorerGroup.position.z - Math.cos(yaw) * speed,
          10.5
        );
        const dxActual = nextClamped.x - explorerGroup.position.x;
        const dzActual = nextClamped.z - explorerGroup.position.z;
        explorerGroup.position.x = nextClamped.x;
        explorerGroup.position.z = nextClamped.z;
        camera.position.x += dxActual;
        camera.position.z += dzActual;
        controls.target.x += dxActual;
        controls.target.z += dzActual;
      }
      const activeIdx = Math.min(stepIdxRef.current, Math.max(0, beaconGroups.length - 1));
      const activeBeacon = beaconGroups[activeIdx];
      if (activeBeacon) {
        const prox = calculateVrBeaconProximity(
          explorerGroup.position.x,
          explorerGroup.position.z,
          activeBeacon.x,
          activeBeacon.z,
          2.4
        );
        setBeaconDistance(prox.distance);
        setBeaconReached(prox.reached);
        if (prox.reached) {
          onBeaconReachedRef.current?.(activeIdx);
        }
      }
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    function onPointerDown(e: PointerEvent) {
      downX = e.clientX;
      downY = e.clientY;
    }
    function onPointerUp(e: PointerEvent) {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const crystals = beaconGroups.map((b) => b.crystal);
      const hits = raycaster.intersectObjects(crystals, false);
      if (hits.length > 0) {
        const bIdx = hits[0].object.userData.beaconIdx as number;
        const target = beaconGroups[bIdx];
        if (target) {
          explorerGroup.position.set(target.x, 0, target.z + 1.2);
          onBeaconReachedRef.current?.(bIdx);
        }
      }
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let disposed = false;
    let activeXrSession: XRSession | null = null;
    let lastTime = performance.now();
    let lastHudSync = 0;
    let prevDist = -1;
    let prevReached = false;
    let reachedAnnouncedForStep = -1;

    const _deltaPos = new THREE.Vector3();

    function stepFrame(now: number) {
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const tSec = now * 0.001;

      for (let i = 0; i < animatedSpinners.length; i++) {
        animatedSpinners[i].rotation.y += dt * 0.85;
      }

      const inp = moveInputRef.current;
      const turnInput = (inp.left ? 1 : 0) - (inp.right ? 1 : 0);
      const driveInput = (inp.forward ? 1 : 0) - (inp.backward ? 1 : 0);
      if (turnInput !== 0) {
        explorerGroup.rotation.y += turnInput * dt * 2.4;
      }
      if (driveInput !== 0) {
        const yaw = explorerGroup.rotation.y;
        const speed = 5.2 * dt * driveInput;
        _deltaPos.set(-Math.sin(yaw) * speed, 0, -Math.cos(yaw) * speed);
        const nextClamped = clampVrPosition(
          explorerGroup.position.x + _deltaPos.x,
          explorerGroup.position.z + _deltaPos.z,
          10.5
        );
        const dxActual = nextClamped.x - explorerGroup.position.x;
        const dzActual = nextClamped.z - explorerGroup.position.z;
        explorerGroup.position.x = nextClamped.x;
        explorerGroup.position.z = nextClamped.z;
        camera.position.x += dxActual;
        camera.position.z += dzActual;
        controls.target.x += dxActual;
        controls.target.z += dzActual;
      }

      const activeIdx = Math.min(stepIdxRef.current, Math.max(0, beaconGroups.length - 1));
      beaconGroups.forEach((b, idx) => {
        b.crystal.rotation.y = tSec * 1.4 + idx;
        b.crystal.position.y = 1.45 + Math.sin(tSec * 2.5 + idx) * 0.16;
        const mat = b.crystal.material as THREE.MeshStandardMaterial;
        if (idx === activeIdx) {
          mat.emissiveIntensity = 1.15;
          b.ring.scale.setScalar(1 + Math.sin(tSec * 3.2) * 0.08);
        } else {
          mat.emissiveIntensity = 0.45;
          b.ring.scale.setScalar(1);
        }
      });

      const activeBeacon = beaconGroups[activeIdx];
      if (activeBeacon && now - lastHudSync > 180) {
        lastHudSync = now;
        const prox = calculateVrBeaconProximity(
          explorerGroup.position.x,
          explorerGroup.position.z,
          activeBeacon.x,
          activeBeacon.z,
          2.4
        );
        if (prox.distance !== prevDist) {
          prevDist = prox.distance;
          setBeaconDistance(prox.distance);
        }
        if (prox.reached !== prevReached) {
          prevReached = prox.reached;
          setBeaconReached(prox.reached);
        }
        if (prox.reached && reachedAnnouncedForStep !== activeIdx) {
          reachedAnnouncedForStep = activeIdx;
          onBeaconReachedRef.current?.(activeIdx);
        }
      }

      radarDish.rotation.y = tSec * 1.8;

      if (!renderer.xr.isPresenting) {
        controls.update();
        if (stereoRef.current) {
          camera.updateMatrixWorld();
          stereoCamera.update(camera);
          const halfW = Math.floor(width / 2);
          renderer.setScissorTest(true);

          renderer.setScissor(0, 0, halfW, height);
          renderer.setViewport(0, 0, halfW, height);
          renderer.render(scene, stereoCamera.cameraL);

          renderer.setScissor(halfW, 0, width - halfW, height);
          renderer.setViewport(halfW, 0, width - halfW, height);
          renderer.render(scene, stereoCamera.cameraR);

          renderer.setScissorTest(false);
          renderer.setViewport(0, 0, width, height);
        } else {
          renderer.setScissorTest(false);
          renderer.setViewport(0, 0, width, height);
          renderer.render(scene, camera);
        }
      } else {
        renderer.render(scene, camera);
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function scheduleTick() {
      if (disposed || renderer.xr.isPresenting) return;
      frameId = window.requestAnimationFrame((now) => {
        if (disposed || renderer.xr.isPresenting) return;
        stepFrame(now);
        if (isSoftwareGl) afterDraw(scheduleTick);
        else scheduleTick();
      });
    }

    scheduleTick();

    enterWebXrVrRef.current = async () => {
      const xrNav = (navigator as Navigator & { xr?: XRSystem }).xr;
      if (!xrNav) return;
      try {
        const session = await xrNav.requestSession('immersive-vr', {
          optionalFeatures: ['local-floor'],
        });
        activeXrSession = session;
        setXrPresenting(true);
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        session.addEventListener('end', () => {
          activeXrSession = null;
          setXrPresenting(false);
          renderer.setAnimationLoop(null);
          scheduleTick();
        });
        await renderer.xr.setSession(session);
        renderer.setAnimationLoop((time) => {
          if (!disposed) stepFrame(time);
        });
      } catch {
        setVrNotice(
          isAr
            ? 'يتطلب وضع WebXR VR نظارة واقع افتراضي متصلة — يمكنك استخدام وضع النظارة المزدوج Stereo VR فوراً!'
            : 'WebXR immersive-vr requires a connected VR headset — try Split-Screen Stereo VR Preview right here!'
        );
      }
    };

    exitWebXrVrRef.current = async () => {
      if (activeXrSession) {
        await activeXrSession.end();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed || renderer.xr.isPresenting) return;
      width = Math.max(280, container.clientWidth);
      height = Math.max(300, container.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      if (activeXrSession) {
        void activeXrSession.end().catch(() => {});
      }
      renderer.setAnimationLoop(null);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      if (worldGroup) disposeObject(worldGroup);
      disposeObject(explorerGroup);
      shadowTex.dispose();
      renderer.dispose();
    };
  }, [isAr]);

  function bindHoldMove(dir: 'forward' | 'backward' | 'left' | 'right') {
    return {
      onPointerDown: () => {
        moveInputRef.current[dir] = true;
      },
      onPointerUp: () => {
        moveInputRef.current[dir] = false;
      },
      onPointerLeave: () => {
        moveInputRef.current[dir] = false;
      },
      onPointerCancel: () => {
        moveInputRef.current[dir] = false;
      },
    };
  }

  return (
    <div
      className="relative h-[370px] sm:h-[420px] bg-[#0F1F4B] overflow-hidden"
      data-testid="vr-3d-stage"
      data-vr-world={activeEnv.id}
      data-vr-stereo={stereoMode ? 'on' : 'off'}
      data-beacon-distance={beaconDistance}
    >
      <div ref={mountRef} className="w-full h-full" />

      {stereoMode && (
        <div
          dir="ltr"
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none grid grid-cols-2"
        >
          <div
            className={`border-r-2 border-[#0F1F4B] flex items-end justify-center sm:justify-start sm:ps-4 ${
              hudOpen ? 'pb-[94px] sm:pb-3' : 'pb-3'
            }`}
          >
            <span className="px-2 py-0.5 rounded bg-[#0F1F4B]/85 text-[#FACC15] text-[10px] font-bold">
              {isAr ? 'العين اليسرى L' : 'LEFT EYE'}
            </span>
          </div>
          <div
            className={`border-l-2 border-[#0F1F4B] flex items-end justify-center sm:justify-end sm:pe-4 ${
              hudOpen ? 'pb-[94px] sm:pb-3' : 'pb-3'
            }`}
          >
            <span className="px-2 py-0.5 rounded bg-[#0F1F4B]/85 text-[#FACC15] text-[10px] font-bold">
              {isAr ? 'العين اليمنى R' : 'RIGHT EYE'}
            </span>
          </div>
        </div>
      )}

      <div className="absolute top-3 inset-x-3 flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 pointer-events-none">
        <div className="bg-[#0F1F4B]/90 text-white rounded-xl px-3 py-2 max-w-[205px] sm:max-w-[300px] xl:max-w-[340px] pointer-events-auto border border-white/15">
          <div className="flex items-center gap-1.5 text-[11px] text-[#FACC15] font-bold">
            <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {isAr
                ? `العالم 3D · الخطوة ${stepIdx + 1}/${activeEnv.tasks.length}`
                : `3D VR · Step ${stepIdx + 1}/${activeEnv.tasks.length}`}
            </span>
            <span className="text-blue-200 font-mono-tabular shrink-0">
              · {beaconDistance.toFixed(1)}m
            </span>
          </div>
          <h3 className="text-xs sm:text-sm font-bold mt-0.5 truncate">
            {t(activeEnv.title, locale)}
          </h3>
          <p className="hidden sm:line-clamp-2 text-[11px] text-blue-100 mt-0.5">
            {t(activeEnv.missionBrief, locale)}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-nowrap items-end sm:items-center gap-1.5 pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={() => setStereoMode((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold border cursor-pointer transition-colors whitespace-nowrap ${
              stereoMode
                ? 'bg-[#FACC15] text-[#0F1F4B] border-[#EAB308]'
                : 'bg-white/95 text-[#0F1F4B] border-slate-200 hover:bg-[#F0F6FF]'
            }`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" />
            <span>
              {stereoMode
                ? isAr
                  ? 'خروج من عرض النظارة VR'
                  : 'Exit Stereo VR'
                : isAr
                  ? 'وضع نظارة VR المزدوج'
                  : 'Stereo VR Goggles'}
            </span>
          </button>

          {webxrVrSupported ? (
            <button
              type="button"
              onClick={() =>
                xrPresenting
                  ? void exitWebXrVrRef.current?.()
                  : void enterWebXrVrRef.current?.()
              }
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold bg-[#1D4ED8] text-white border border-blue-400 cursor-pointer whitespace-nowrap"
            >
              <Glasses className="w-3.5 h-3.5 shrink-0" />
              <span>
                {xrPresenting
                  ? isAr
                    ? 'إنهاء نظارة WebXR'
                    : 'Exit WebXR VR'
                  : isAr
                    ? 'دخول نظارة WebXR VR'
                    : 'Enter VR Headset'}
              </span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-2 rounded-xl text-[11px] font-bold bg-[#0F1F4B]/90 text-blue-100 border border-white/15 whitespace-nowrap">
              <Compass className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
              <span>{isAr ? 'مستكشف VR 360° نشط' : '360° WebXR VR Ready'}</span>
            </span>
          )}
        </div>
      </div>

      {(beaconReached || vrNotice) && (
        <div className="absolute top-24 start-3 bg-emerald-600/95 text-white px-3 py-1.5 rounded-lg text-xs font-bold pointer-events-none">
          {vrNotice ??
            (isAr
              ? 'تم الوصول إلى منارة المهمة! أجب عن سؤال المهمة بالأسفل.'
              : 'Mission Beacon Reached! Answer the mission task below.')}
        </div>
      )}

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setHudOpen((o) => !o)}
          className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold text-[#0F1F4B] bg-white/95 border border-slate-200 rounded-lg shadow-sm cursor-pointer"
        >
          {hudOpen ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5" />
          )}
          <span>
            {hudOpen
              ? isAr
                ? 'إخفاء أزرار الحركة'
                : 'Hide VR Nav'
              : isAr
                ? 'إظهار أزرار الحركة'
                : 'Show VR Nav'}
          </span>
        </button>

        {hudOpen && (
          <div className="bg-white/95 border border-slate-200 rounded-xl px-3 py-2 shadow-md flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-[#0F1F4B] pe-2 border-e border-slate-200">
              <Navigation className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>{isAr ? 'اسحب للدوران · WASD / أزرار' : 'Drag Look · WASD / Pad'}</span>
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Turn left"
                onClick={() => stepMoveRef.current?.('left')}
                {...bindHoldMove('left')}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#E0ECFF] text-[#0F1F4B] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Drive forward"
                onClick={() => stepMoveRef.current?.('forward')}
                {...bindHoldMove('forward')}
                className="p-1.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-700 text-white cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Drive backward"
                onClick={() => stepMoveRef.current?.('backward')}
                {...bindHoldMove('backward')}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#E0ECFF] text-[#0F1F4B] cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Turn right"
                onClick={() => stepMoveRef.current?.('right')}
                {...bindHoldMove('right')}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#E0ECFF] text-[#0F1F4B] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Reset VR position"
                onClick={() => resetExplorerRef.current?.()}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F1F4B] cursor-pointer ms-1"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
