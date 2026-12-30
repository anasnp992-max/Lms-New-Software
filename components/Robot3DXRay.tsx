'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Download,
  Eye,
  Glasses,
  Layers,
  RotateCcw,
  Scan,
  Sparkles,
  Video,
  VideoOff,
  Volume2,
} from 'lucide-react';
import { ROBOT_COMPONENTS } from '@/lib/curriculum-data';
import { clampArTransform, type ArSpatialTransform } from '@/lib/domain-rules';
import { t } from '@/lib/i18n';
import type { RobotComponentSpec } from '@/lib/types';
import { usePlatform } from './PlatformContext';

type ArMode = 'xray' | 'ar_vision' | 'ar_story';
type ArBackdropMode = 'studio' | 'room_sim' | 'camera';

const COMPONENT_SHORT_LABELS: Record<
  RobotComponentSpec['id'],
  { ar: string; en: string }
> = {
  head: { ar: 'الرأس', en: 'Head' },
  camera: { ar: 'الكاميرا', en: 'Camera' },
  microphone: { ar: 'الميكروفون', en: 'Microphone' },
  sensors: { ar: 'الحساسات', en: 'Sensors' },
  motors: { ar: 'المحركات', en: 'Motors' },
  arms: { ar: 'الأذرع', en: 'Arms' },
  legs: { ar: 'الأرجل', en: 'Legs' },
  body: { ar: 'الجسم', en: 'Body' },
  battery: { ar: 'البطارية', en: 'Battery' },
};

const AR_DETECTED_OBJECTS = [
  {
    id: 'obj-1',
    componentId: 'head' as RobotComponentSpec['id'],
    label: { ar: 'وحدة المعالجة البصرية', en: 'AI Neural Cranium' },
    distance: '0.85m',
    confidence: 97,
    box: { top: '10%', left: '8%', width: '34%', height: '22%' },
  },
  {
    id: 'obj-2',
    componentId: 'camera' as RobotComponentSpec['id'],
    label: { ar: 'عدسة كاميرا RGB-D', en: 'Stereo Vision Lens' },
    distance: '0.78m',
    confidence: 99,
    box: { top: '10%', left: '53%', width: '37%', height: '22%' },
  },
  {
    id: 'obj-3',
    componentId: 'sensors' as RobotComponentSpec['id'],
    label: { ar: 'حساس المسافة', en: 'Ultrasonic Depth Array' },
    distance: '0.82m',
    confidence: 95,
    box: { top: '44%', left: '32%', width: '36%', height: '20%' },
  },
];

export default function Robot3DXRay() {
  const { locale } = usePlatform();
  const isAr = locale === 'ar';

  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [selectedId, setSelectedId] = useState<RobotComponentSpec['id']>('head');
  const [xrayLevel, setXrayLevel] = useState<number>(0.25);
  const [exploded, setExploded] = useState<boolean>(false);
  const [arMode, setArMode] = useState<ArMode>('xray');
  const [arBackdrop, setArBackdrop] = useState<ArBackdropMode>('room_sim');
  const [arTransform, setArTransform] = useState<ArSpatialTransform>(() =>
    clampArTransform(0, 0, 1, 0)
  );
  const [placeOnFloorMode, setPlaceOnFloorMode] = useState<boolean>(false);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [scannedObjects, setScannedObjects] = useState<string[]>(['obj-2']);
  const [webxrArSupported, setWebxrArSupported] = useState<boolean>(false);
  const [xrPresenting, setXrPresenting] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [arNotice, setArNotice] = useState<string | null>(null);

  const selectedRef = useRef(selectedId);
  const xrayRef = useRef(xrayLevel);
  const explodedRef = useRef(exploded);
  const arBackdropRef = useRef(arBackdrop);
  const arTransformRef = useRef(arTransform);
  const placeOnFloorRef = useRef(placeOnFloorMode);
  const triggerRenderRef = useRef<(() => void) | null>(null);
  const resetCameraRef = useRef<(() => void) | null>(null);
  const captureSnapshotRef = useRef<(() => void) | null>(null);
  const enterWebXrArRef = useRef<(() => Promise<void>) | null>(null);
  const exitWebXrArRef = useRef<(() => Promise<void>) | null>(null);

  const activeComponent =
    ROBOT_COMPONENTS.find((c) => c.id === selectedId) ?? ROBOT_COMPONENTS[0];
  const quizAnswer = quizAnswers[selectedId] ?? null;

  useEffect(() => {
    selectedRef.current = selectedId;
    triggerRenderRef.current?.();
  }, [selectedId]);

  useEffect(() => {
    xrayRef.current = xrayLevel;
    triggerRenderRef.current?.();
  }, [xrayLevel]);

  useEffect(() => {
    explodedRef.current = exploded;
    triggerRenderRef.current?.();
  }, [exploded]);

  useEffect(() => {
    arBackdropRef.current = arBackdrop;
    triggerRenderRef.current?.();
  }, [arBackdrop]);

  useEffect(() => {
    arTransformRef.current = arTransform;
    triggerRenderRef.current?.();
  }, [arTransform]);

  useEffect(() => {
    placeOnFloorRef.current = placeOnFloorMode;
  }, [placeOnFloorMode]);

  useEffect(() => {
    let cancelled = false;
    const xrNav = (navigator as Navigator & { xr?: XRSystem }).xr;
    if (xrNav && typeof xrNav.isSessionSupported === 'function') {
      xrNav
        .isSessionSupported('immersive-ar')
        .then((supported) => {
          if (!cancelled) setWebxrArSupported(Boolean(supported));
        })
        .catch(() => {
          if (!cancelled) setWebxrArSupported(false);
        });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    let cancelled = false;
    const videoEl = videoRef.current;

    if (arBackdrop !== 'camera') {
      if (videoEl) {
        videoEl.srcObject = null;
      }
      Promise.resolve().then(() => {
        if (!cancelled) setCameraActive(false);
      });
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setCameraActive(false);
          setArBackdrop('room_sim');
          setArNotice(
            isAr
              ? 'الكاميرا غير متاحة في هذا المتصفح — تم تفعيل محاكي غرفة AR التفاعلي.'
              : 'Camera API unavailable on this device — AR Room Simulator active.'
          );
        }
      });
      return;
    }

    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        activeStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
        setCameraActive(true);
        setArNotice(null);
      })
      .catch(() => {
        if (cancelled) return;
        setCameraActive(false);
        setArBackdrop('room_sim');
        setArNotice(
          isAr
            ? 'تعذّر الوصول للكاميرا — تم التحويل إلى محاكي مكتب الواقع المعزز التلقائي.'
            : 'Camera permission unavailable — switched to interactive AR Classroom Desk Simulator.'
        );
      });

    return () => {
      cancelled = true;
      if (activeStream) {
        activeStream.getTracks().forEach((tr) => tr.stop());
      }
      if (videoEl) {
        videoEl.srcObject = null;
      }
    };
  }, [arBackdrop, isAr]);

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

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(360, container.clientHeight);

    const studioBgColor = new THREE.Color('#EEF4FF');
    const studioFog = new THREE.Fog('#EEF4FF', 7, 18);

    const scene = new THREE.Scene();
    scene.background = studioBgColor;
    scene.fog = studioFog;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0.35, 1.55, 5.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType('local');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.8);
    keyLight.position.set(3.5, 5.5, 4.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.9);
    rimLight.position.set(-3.0, 3.0, -3.5);
    scene.add(rimLight);

    const pedestalGeo = new THREE.CylinderGeometry(1.15, 1.28, 0.1, 32);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.45,
      metalness: 0.1,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.set(0, -0.05, 0);
    pedestal.receiveShadow = !isSoftwareGl;
    scene.add(pedestal);

    const arAnchorGroup = new THREE.Group();
    scene.add(arAnchorGroup);

    const ringGeo = new THREE.RingGeometry(1.02, 1.14, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x1d4ed8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.42,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    arAnchorGroup.add(ring);

    const arReticleGroup = new THREE.Group();
    const reticleOuter = new THREE.Mesh(
      new THREE.RingGeometry(0.72, 0.8, 48),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    reticleOuter.rotation.x = -Math.PI / 2;
    reticleOuter.position.y = 0.018;
    arReticleGroup.add(reticleOuter);

    const reticleInner = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.36, 36),
      new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
      })
    );
    reticleInner.rotation.x = -Math.PI / 2;
    reticleInner.position.y = 0.02;
    arReticleGroup.add(reticleInner);
    arAnchorGroup.add(arReticleGroup);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
      grad.addColorStop(0, 'rgba(15,31,75,0.45)');
      grad.addColorStop(1, 'rgba(15,31,75,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const contactShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 32),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = 0.016;
    arAnchorGroup.add(contactShadow);

    const robot = new THREE.Group();
    arAnchorGroup.add(robot);

    const outerShellMats: THREE.MeshStandardMaterial[] = [];
    const clickableMeshes: THREE.Object3D[] = [];
    const partGroups: Record<
      string,
      { group: THREE.Object3D; basePos: THREE.Vector3; explodeOffset: THREE.Vector3 }
    > = {};

    const whiteShellMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.3,
      metalness: 0.15,
      transparent: true,
      opacity: 1,
    });
    const royalArmorMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.28,
      metalness: 0.35,
      transparent: true,
      opacity: 1,
    });
    const navyFrameMat = new THREE.MeshStandardMaterial({
      color: 0x0f1f4b,
      roughness: 0.55,
      metalness: 0.5,
    });
    const servoGoldMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.22,
      metalness: 0.8,
      emissive: 0x713f12,
      emissiveIntensity: 0.15,
    });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x0b1633,
      roughness: 0.1,
      metalness: 0.65,
    });
    const lensGlowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.2,
      roughness: 0.15,
    });
    const batteryCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.1,
      roughness: 0.2,
      metalness: 0.3,
    });
    outerShellMats.push(whiteShellMat, royalArmorMat);

    function registerPart(
      id: RobotComponentSpec['id'],
      obj: THREE.Object3D,
      explodeOffset: THREE.Vector3
    ) {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.userData.componentId = id;
          clickableMeshes.push(child);
        }
      });
      partGroups[id] = {
        group: obj,
        basePos: obj.position.clone(),
        explodeOffset,
      };
      robot.add(obj);
    }

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.25, 0);
    const cranium = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 28, 20),
      whiteShellMat
    );
    cranium.scale.set(1.05, 0.94, 0.98);
    headGroup.add(cranium);
    const crest = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.08, 0.36),
      royalArmorMat
    );
    crest.position.set(0, 0.25, -0.02);
    headGroup.add(crest);
    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.11, 0.18, 16),
      navyFrameMat
    );
    neck.position.set(0, -0.26, 0);
    headGroup.add(neck);
    registerPart('head', headGroup, new THREE.Vector3(0, 0.32, 0));

    const camGroup = new THREE.Group();
    camGroup.position.set(0, 2.26, 0.21);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.17, 0.12),
      visorMat
    );
    camGroup.add(visor);
    [-0.1, 0.1].forEach((x) => {
      const eye = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.04, 18),
        lensGlowMat
      );
      eye.rotation.x = Math.PI / 2;
      eye.position.set(x, 0.01, 0.06);
      camGroup.add(eye);
    });
    registerPart('camera', camGroup, new THREE.Vector3(0, 0.34, 0.32));

    const micGroup = new THREE.Group();
    micGroup.position.set(0, 2.25, 0);
    [-0.31, 0.31].forEach((x) => {
      const ear = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.085, 0.06, 20),
        servoGoldMat
      );
      ear.rotation.z = Math.PI / 2;
      ear.position.set(x, 0, 0);
      micGroup.add(ear);
    });
    registerPart('microphone', micGroup, new THREE.Vector3(0, 0.32, -0.15));

    const bodyGroup = new THREE.Group();
    bodyGroup.position.set(0, 1.5, 0);
    const chestArmor = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.72, 0.42),
      royalArmorMat
    );
    chestArmor.position.set(0, 0.08, 0);
    bodyGroup.add(chestArmor);
    const waist = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.28, 20),
      whiteShellMat
    );
    waist.position.set(0, -0.34, 0);
    bodyGroup.add(waist);
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.68, 0.12),
      navyFrameMat
    );
    spine.position.set(0, 0.05, -0.22);
    bodyGroup.add(spine);
    registerPart('body', bodyGroup, new THREE.Vector3(0, 0.05, -0.12));

    const batteryGroup = new THREE.Group();
    batteryGroup.position.set(0, 1.48, 0);
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.36, 20),
      batteryCoreMat
    );
    batteryGroup.add(core);
    const capTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.145, 0.145, 0.05, 20),
      navyFrameMat
    );
    capTop.position.y = 0.19;
    batteryGroup.add(capTop);
    const capBot = capTop.clone();
    capBot.position.y = -0.19;
    batteryGroup.add(capBot);
    registerPart('battery', batteryGroup, new THREE.Vector3(0, 0.04, 0.25));

    const sensorGroup = new THREE.Group();
    sensorGroup.position.set(0, 1.66, 0.23);
    const sensorHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.14, 0.06),
      navyFrameMat
    );
    sensorGroup.add(sensorHousing);
    [-0.1, 0.1].forEach((x) => {
      const transducer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.04, 16),
        lensGlowMat
      );
      transducer.rotation.x = Math.PI / 2;
      transducer.position.set(x, 0, 0.03);
      sensorGroup.add(transducer);
    });
    registerPart('sensors', sensorGroup, new THREE.Vector3(0, 0.1, 0.4));

    const motorsGroup = new THREE.Group();
    const jointCoords: [number, number, number][] = [
      [-0.44, 1.78, 0],
      [0.44, 1.78, 0],
      [-0.5, 1.38, 0],
      [0.5, 1.38, 0],
      [-0.2, 1.04, 0],
      [0.2, 1.04, 0],
      [-0.22, 0.56, 0],
      [0.22, 0.56, 0],
    ];
    jointCoords.forEach(([x, y, z]) => {
      const joint = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.14, 18),
        servoGoldMat
      );
      joint.rotation.z = Math.PI / 2;
      joint.position.set(x, y, z);
      motorsGroup.add(joint);
    });
    registerPart('motors', motorsGroup, new THREE.Vector3(0, 0, 0));

    const armsGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const upperArm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.085, 0.24, 8, 16),
        whiteShellMat
      );
      upperArm.position.set(side * 0.48, 1.58, 0);
      armsGroup.add(upperArm);

      const forearm = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.24, 8, 16),
        royalArmorMat
      );
      forearm.position.set(side * 0.52, 1.18, 0.05);
      armsGroup.add(forearm);

      const hand = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.14, 0.09),
        navyFrameMat
      );
      hand.position.set(side * 0.53, 0.94, 0.07);
      armsGroup.add(hand);
    });
    registerPart('arms', armsGroup, new THREE.Vector3(0.24, 0.05, 0));

    const legsGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const thigh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.105, 0.3, 8, 16),
        whiteShellMat
      );
      thigh.position.set(side * 0.21, 0.8, 0);
      legsGroup.add(thigh);

      const shin = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.09, 0.3, 8, 16),
        royalArmorMat
      );
      shin.position.set(side * 0.22, 0.32, 0);
      legsGroup.add(shin);

      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.21, 0.1, 0.34),
        navyFrameMat
      );
      foot.position.set(side * 0.22, 0.05, 0.05);
      legsGroup.add(foot);
    });
    registerPart('legs', legsGroup, new THREE.Vector3(0, -0.15, 0));

    const focusRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.018, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    focusRing.position.set(0, 2.25, 0);
    robot.add(focusRing);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.15, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.2;
    controls.maxDistance = 7.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.update();

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let activeXrSession: XRSession | null = null;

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

    function applyVisualState() {
      const isTransparentAr = arBackdropRef.current !== 'studio' || renderer.xr.isPresenting;
      if (isTransparentAr) {
        scene.background = null;
        scene.fog = null;
        renderer.setClearColor(0x000000, 0);
        pedestal.visible = false;
        arReticleGroup.visible = true;
      } else {
        scene.background = studioBgColor;
        scene.fog = studioFog;
        renderer.setClearColor(0xEEF4FF, 1);
        pedestal.visible = true;
        arReticleGroup.visible = false;
      }

      const tf = arTransformRef.current;
      if (renderer.xr.isPresenting) {
        arAnchorGroup.position.set(0, -0.75, -1.7);
        arAnchorGroup.scale.setScalar(tf.scale * 0.55);
      } else {
        arAnchorGroup.position.set(tf.offsetX, 0, tf.offsetZ);
        arAnchorGroup.scale.setScalar(tf.scale);
      }
      arAnchorGroup.rotation.y = THREE.MathUtils.degToRad(tf.yawDeg);

      const xr = xrayRef.current;
      const shellOpacity = Math.max(0.18, 1 - xr * 0.82);
      outerShellMats.forEach((mat) => {
        mat.opacity = shellOpacity;
        mat.depthWrite = shellOpacity > 0.85;
      });
      batteryCoreMat.emissiveIntensity = 0.8 + xr * 1.4;
      servoGoldMat.emissiveIntensity = 0.15 + xr * 0.85;

      const factor = explodedRef.current ? 1 : 0;
      Object.values(partGroups).forEach(({ group, basePos, explodeOffset }) => {
        group.position.set(
          basePos.x + explodeOffset.x * factor,
          basePos.y + explodeOffset.y * factor,
          basePos.z + explodeOffset.z * factor
        );
      });

      const comp =
        ROBOT_COMPONENTS.find((c) => c.id === selectedRef.current) ??
        ROBOT_COMPONENTS[0];
      focusRing.position.set(
        comp.cameraFocus[0],
        comp.cameraFocus[1],
        comp.cameraFocus[2]
      );
    }

    function requestRender() {
      if (disposed || renderer.xr.isPresenting) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed || renderer.xr.isPresenting) return;
        renderDirty = false;
        applyVisualState();
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    triggerRenderRef.current = requestRender;
    resetCameraRef.current = () => {
      camera.position.set(0.35, 1.55, 5.2);
      controls.target.set(0, 1.15, 0);
      controls.update();
      setArTransform(clampArTransform(0, 0, 1, 0));
      requestRender();
    };

    captureSnapshotRef.current = () => {
      if (disposed) return;
      applyVisualState();
      controls.update();
      renderer.render(scene, camera);

      const glCanvas = renderer.domElement;
      const out = document.createElement('canvas');
      out.width = glCanvas.width;
      out.height = glCanvas.height;
      const ctx = out.getContext('2d');
      if (!ctx) return;

      if (
        arBackdropRef.current === 'camera' &&
        videoRef.current &&
        videoRef.current.readyState >= 2
      ) {
        ctx.drawImage(videoRef.current, 0, 0, out.width, out.height);
      } else if (arBackdropRef.current === 'room_sim') {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, out.height);
        bgGrad.addColorStop(0, '#E2E8F0');
        bgGrad.addColorStop(0.58, '#CBD5E1');
        bgGrad.addColorStop(0.581, '#94A3B8');
        bgGrad.addColorStop(1, '#F1F5F9');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, out.width, out.height);
      } else {
        ctx.fillStyle = '#EEF4FF';
        ctx.fillRect(0, 0, out.width, out.height);
      }

      ctx.drawImage(glCanvas, 0, 0, out.width, out.height);
      const dataUrl = out.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `fyntric-ar-robot-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setArNotice(
        isAr
          ? 'تم التقاط وحفظ صورة الروبوت بالواقع المعزز بنجاح!'
          : 'AR Robot snapshot captured and downloaded!'
      );
    };

    enterWebXrArRef.current = async () => {
      const xrNav = (navigator as Navigator & { xr?: XRSystem }).xr;
      if (!xrNav) return;
      try {
        const session = await xrNav.requestSession('immersive-ar', {
          optionalFeatures: ['local-floor', 'hit-test'],
        });
        activeXrSession = session;
        setXrPresenting(true);
        session.addEventListener('end', () => {
          activeXrSession = null;
          setXrPresenting(false);
          renderer.setAnimationLoop(null);
          requestRender();
        });
        await renderer.xr.setSession(session);
        renderer.setAnimationLoop(() => {
          if (disposed) return;
          applyVisualState();
          renderer.render(scene, camera);
        });
      } catch {
        setArNotice(
          isAr
            ? 'يتطلب وضع WebXR AR جهاز هاتف أو نظارة داعمة للواقع المعزز.'
            : 'WebXR immersive-ar requires a compatible mobile AR browser or AR headset.'
        );
      }
    };

    exitWebXrArRef.current = async () => {
      if (activeXrSession) {
        await activeXrSession.end();
      }
    };

    controls.addEventListener('change', requestRender);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const groundHit = new THREE.Vector3();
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

      if (placeOnFloorRef.current && arBackdropRef.current !== 'studio') {
        if (raycaster.ray.intersectPlane(groundPlane, groundHit)) {
          setArTransform((prev) =>
            clampArTransform(groundHit.x, groundHit.z, prev.scale, prev.yawDeg)
          );
          setPlaceOnFloorMode(false);
          return;
        }
      }

      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const compId = hits[0].object.userData
          .componentId as RobotComponentSpec['id'];
        if (compId) {
          setSelectedId(compId);
        }
      }
    }

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed || renderer.xr.isPresenting) return;
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(360, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      if (activeXrSession) {
        void activeXrSession.end().catch(() => {});
      }
      renderer.setAnimationLoop(null);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      shadowTex.dispose();
      pedestalGeo.dispose();
      pedestalMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, [isAr]);

  function speakComponent(comp: RobotComponentSpec) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `${t(comp.name, locale)}. ${t(comp.summary, locale)} ${t(comp.howItWorks, locale)}`
    );
    utter.lang = isAr ? 'ar-SA' : 'en-US';
    window.speechSynthesis.speak(utter);
  }

  return (
    <div className="space-y-6">
      {/* Mode & AR Integration Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0F1F4B]">
              {isAr
                ? 'استوديو الواقع المعزز AR والأشعة السينية 3D (WebXR + الكاميرا)'
                : '3D Humanoid X-Ray, Live Camera AR & WebXR Studio'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAr
                ? 'ضع الروبوت في غرفتك عبر الكاميرا أو محاكي المكتب، غيّر الحجم، والتقط صورة AR'
                : 'Place the humanoid robot in your room via live camera or AR desk simulator, scale it, and capture AR snapshots'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
            {[
              { id: 'xray', label: isAr ? 'الأشعة السينية 3D' : '3D X-Ray Anatomy', icon: Layers },
              { id: 'ar_vision', label: isAr ? 'AR التعرف البصري' : 'AR Object Vision', icon: Scan },
              { id: 'ar_story', label: isAr ? 'AR قصة الروبوت' : 'AR Robot Story', icon: Sparkles },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setArMode(m.id as ArMode)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    arMode === m.id
                      ? 'bg-[#1D4ED8] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0F1F4B]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* AR Environment & WebXR Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500">
              {isAr ? 'بيئة الواقع المعزز:' : 'AR Surface:'}
            </span>
            <button
              type="button"
              onClick={() => {
                setArBackdrop('room_sim');
                setArNotice(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                arBackdrop === 'room_sim'
                  ? 'bg-[#0F1F4B] text-white border-[#0F1F4B]'
                  : 'bg-[#F8FAFC] text-[#0F1F4B] border-slate-200 hover:border-[#1D4ED8]'
              }`}
            >
              <Glasses className="w-3.5 h-3.5" />
              <span>{isAr ? 'محاكي مكتب AR' : 'AR Desk Simulator'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setArBackdrop((prev) => (prev === 'camera' ? 'room_sim' : 'camera'))
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                arBackdrop === 'camera'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-[#F8FAFC] text-[#0F1F4B] border-slate-200 hover:border-emerald-600'
              }`}
            >
              {arBackdrop === 'camera' ? (
                <Video className="w-3.5 h-3.5" />
              ) : (
                <VideoOff className="w-3.5 h-3.5" />
              )}
              <span>
                {arBackdrop === 'camera'
                  ? isAr
                    ? 'إيقاف كاميرا AR'
                    : 'Stop AR Camera'
                  : isAr
                    ? 'تشغيل كاميرا AR الحية'
                    : 'Live Camera AR'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setArBackdrop('studio');
                setPlaceOnFloorMode(false);
                setArNotice(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                arBackdrop === 'studio'
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-[#F8FAFC] text-[#0F1F4B] border-slate-200 hover:border-[#1D4ED8]'
              }`}
            >
              <span>{isAr ? 'استوديو 3D' : '3D Studio'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {arBackdrop !== 'studio' && (
              <button
                type="button"
                onClick={() => setPlaceOnFloorMode((p) => !p)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                  placeOnFloorMode
                    ? 'bg-[#FACC15] text-[#0F1F4B] border-[#EAB308]'
                    : 'bg-white text-[#0F1F4B] border-slate-200 hover:border-[#1D4ED8]'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>
                  {placeOnFloorMode
                    ? isAr
                      ? 'اضغط على الأرضية للتثبيت'
                      : 'Tap Floor in 3D View'
                    : isAr
                      ? 'تثبيت بالمكان'
                      : 'Tap-to-Place'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => captureSnapshotRef.current?.()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F0F6FF] hover:bg-[#E0ECFF] text-[#1D4ED8] border border-blue-200 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isAr ? 'التقاط صورة AR' : 'Capture AR Photo'}</span>
            </button>

            {webxrArSupported ? (
              <button
                type="button"
                onClick={() =>
                  xrPresenting
                    ? void exitWebXrArRef.current?.()
                    : void enterWebXrArRef.current?.()
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#0F1F4B] text-[#FACC15] cursor-pointer"
              >
                <Glasses className="w-3.5 h-3.5" />
                <span>
                  {xrPresenting
                    ? isAr
                      ? 'إنهاء WebXR AR'
                      : 'Exit WebXR AR'
                    : isAr
                      ? 'دخول نظارة/هاتف WebXR AR'
                      : 'Enter WebXR AR'}
                </span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-600">
                <Glasses className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>
                  {cameraActive
                    ? isAr
                      ? 'كاميرا AR نشطة'
                      : 'Live Camera AR Active'
                    : isAr
                      ? 'محاكي WebXR AR جاهز'
                      : 'WebXR AR Ready'}
                </span>
              </span>
            )}
          </div>
        </div>

        {arNotice && (
          <div className="px-3.5 py-2 rounded-xl bg-[#F0F6FF] border border-blue-200 text-xs font-semibold text-[#0F1F4B]">
            {arNotice}
          </div>
        )}
      </div>

      {/* Main Split: Unobstructed 3D/AR Viewport + Side Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div
          className="lg:col-span-7 relative rounded-2xl border border-slate-200 overflow-hidden bg-[#EEF4FF] min-h-[540px]"
          data-testid="robot-3d-viewport"
          data-selected-component={selectedId}
          data-xray-level={xrayLevel.toFixed(2)}
          data-ar-backdrop={arBackdrop}
          data-ar-scale={arTransform.scale.toFixed(2)}
        >
          {arBackdrop === 'room_sim' && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, #DDE7F5 0%, #E2E8F0 46%, #94A3B8 46.5%, #CBD5E1 68%, #E2E8F0 100%)',
              }}
            >
              <div
                className="absolute inset-x-0 bottom-0 h-[53.5%] opacity-40"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(15,31,75,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,31,75,0.22) 1px, transparent 1px)',
                  backgroundSize: '44px 44px',
                  transform: 'perspective(480px) rotateX(55deg)',
                  transformOrigin: 'top center',
                }}
              />
              <div className="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-[#0F1F4B]/85 text-[#FACC15] text-[11px] font-bold">
                {isAr ? 'سطح AR المعاير: طاولة الفصل' : 'AR Surface Locked: Classroom Lab Desk'}
              </div>
            </div>
          )}

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
              arBackdrop === 'camera' && cameraActive ? 'block' : 'hidden'
            }`}
          />

          <div ref={mountRef} className="relative z-10 w-full h-full min-h-[540px]" />

          {arMode === 'ar_vision' && (
            <div dir="ltr" className="absolute inset-0 z-20 pointer-events-none p-4">
              {AR_DETECTED_OBJECTS.map((obj) => {
                const scanned = scannedObjects.includes(obj.id);
                return (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => {
                      setScannedObjects((prev) =>
                        prev.includes(obj.id) ? prev : [...prev, obj.id]
                      );
                      setSelectedId(obj.componentId);
                    }}
                    style={{
                      top: obj.box.top,
                      left: obj.box.left,
                      width: obj.box.width,
                      height: obj.box.height,
                    }}
                    className={`pointer-events-auto absolute rounded-xl border-2 p-1.5 text-start transition-colors cursor-pointer ${
                      scanned
                        ? 'border-[#1D4ED8] bg-[#1D4ED8]/15'
                        : 'border-[#EAB308] bg-[#FACC15]/15'
                    }`}
                  >
                    <span className="inline-block max-w-full px-1.5 py-0.5 text-[10px] sm:text-[11px] leading-tight font-bold bg-[#0F1F4B] text-white rounded">
                      {t(obj.label, locale)} · {obj.confidence}% · {obj.distance}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {arMode === 'ar_story' && (
            <div className="absolute top-12 z-20 inset-x-4 bg-[#0F1F4B]/90 text-white rounded-xl p-4 text-xs leading-relaxed">
              <div className="font-bold text-[#FACC15] mb-1">
                {isAr
                  ? 'مشهد قصة الواقع المعزز: الروبوت نور على طاولتك'
                  : 'AR Robot Story Scene: Noor on Your Classroom Desk'}
              </div>
              <p>
                {isAr
                  ? '«مرحباً يا أصدقاء! أنا الآن في عالمكم الواقعي — حرّكوني على الطاولة أو غيّروا حجمي واضغطوا على أجزائي لاكتشاف أسراري!»'
                  : '“Hello young inventors! I am standing in your real room now — scale my size, tap the floor to place me, and inspect my glowing AI sensors!”'}
              </p>
            </div>
          )}

          <div className="absolute bottom-3 z-20 left-1/2 -translate-x-1/2 w-[94%] max-w-[660px] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockOpen((o) => !o)}
              className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold text-[#0F1F4B] bg-white/95 border border-slate-200 rounded-lg shadow-sm cursor-pointer"
            >
              {dockOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
              <span>
                {dockOpen
                  ? isAr
                    ? 'إخفاء شريط التحكم'
                    : 'Hide Controls'
                  : isAr
                    ? 'إظهار شريط التحكم'
                    : 'Show Controls'}
              </span>
            </button>

            {dockOpen && (
              <div className="w-full bg-white/95 border border-slate-200 rounded-xl p-2.5 sm:p-3 shadow-md">
                <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-between gap-2 sm:gap-3">
                  <div className="flex items-center gap-2 min-w-0 sm:flex-1 sm:min-w-[150px]">
                    <Eye className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                    <label
                      htmlFor="xray-slider"
                      className="text-[11px] sm:text-xs font-bold text-[#0F1F4B] whitespace-nowrap shrink-0"
                    >
                      {isAr ? 'أشعة X-Ray' : 'X-Ray'} ({Math.round(xrayLevel * 100)}%)
                    </label>
                    <input
                      id="xray-slider"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={xrayLevel}
                      onChange={(e) => setXrayLevel(parseFloat(e.target.value))}
                      className="w-full min-w-0 flex-1 accent-[#1D4ED8] cursor-pointer"
                    />
                  </div>

                  {arBackdrop !== 'studio' && (
                    <div className="flex items-center gap-2 min-w-0 sm:flex-1 sm:min-w-[150px]">
                      <label
                        htmlFor="ar-scale-slider"
                        className="text-[11px] sm:text-xs font-bold text-[#0F1F4B] whitespace-nowrap shrink-0"
                      >
                        {isAr ? 'حجم AR' : 'AR Scale'} ({arTransform.scale.toFixed(1)}x)
                      </label>
                      <input
                        id="ar-scale-slider"
                        type="range"
                        min={0.5}
                        max={1.5}
                        step={0.05}
                        value={arTransform.scale}
                        onChange={(e) => {
                          const nextScale = parseFloat(e.target.value);
                          setArTransform((prev) =>
                            clampArTransform(
                              prev.offsetX,
                              prev.offsetZ,
                              nextScale,
                              prev.yawDeg
                            )
                          );
                        }}
                        className="w-full min-w-0 flex-1 accent-emerald-600 cursor-pointer"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExploded((v) => !v)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        exploded
                          ? 'bg-[#1D4ED8] text-white'
                          : 'bg-slate-100 text-[#0F1F4B] hover:bg-slate-200'
                      }`}
                    >
                      {isAr ? 'تفكيك الأجزاء' : 'Explode View'}
                    </button>

                    <button
                      type="button"
                      onClick={() => resetCameraRef.current?.()}
                      aria-label="Reset 3D camera"
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F1F4B] cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Component Explorer & Mini-Quiz Panel */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-bold text-slate-500 mb-2.5">
                {isAr
                  ? 'اختر أحد مكونات الروبوت التسعة'
                  : 'Select Any of the 9 Humanoid Components'}
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {ROBOT_COMPONENTS.map((comp) => (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => setSelectedId(comp.id)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer truncate ${
                      selectedId === comp.id
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-[#F8FAFC] text-[#0F1F4B] border-slate-200 hover:border-[#1D4ED8]'
                    }`}
                  >
                    {t(COMPONENT_SHORT_LABELS[comp.id], locale)}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0F1F4B]">
                    {t(activeComponent.name, locale)}
                  </h3>
                  <p className="text-xs text-[#1D4ED8] font-semibold mt-0.5">
                    {t(activeComponent.humanAnalogy, locale)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakComponent(activeComponent)}
                  aria-label="Play audio explanation"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#F0F6FF] hover:bg-[#E0ECFF] text-[#1D4ED8] rounded-lg cursor-pointer shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'استمع' : 'Audio'}</span>
                </button>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                {t(activeComponent.summary, locale)}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed bg-[#F8FAFC] p-3 rounded-xl border border-slate-100">
                <strong className="text-[#0F1F4B]">
                  {isAr ? 'كيف يعمل؟ ' : 'How it works: '}
                </strong>
                {t(activeComponent.howItWorks, locale)}
              </p>
              <div className="text-xs text-amber-900 bg-[#FFFBEB] border border-[#FDE68A] p-3 rounded-xl">
                <strong>{isAr ? 'معلومة ممتعة: ' : 'Fun Fact: '}</strong>
                {t(activeComponent.funFact, locale)}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="text-xs font-bold text-[#0F1F4B]">
                {isAr ? 'اختبار سريع لهذا المكون:' : 'Quick Component Check:'}
              </div>
              <p className="text-xs font-semibold text-slate-700">
                {t(activeComponent.quiz.prompt, locale)}
              </p>
              <div className="space-y-1.5">
                {activeComponent.quiz.options.map((opt, idx) => {
                  const chosen = quizAnswer === idx;
                  const correct = idx === activeComponent.quiz.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setQuizAnswers((prev) => ({ ...prev, [selectedId]: idx }))
                      }
                      className={`w-full text-start px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        chosen
                          ? correct
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                            : 'bg-red-50 border-red-300 text-red-800'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {t(opt, locale)}
                    </button>
                  );
                })}
              </div>
              {quizAnswer !== null && (
                <div className="flex items-start gap-2 text-xs text-[#1D4ED8] font-semibold pt-1">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{t(activeComponent.quiz.explanation, locale)}</span>
                </div>
              )}
            </div>
          </div>

          {arMode === 'ar_vision' && (
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F1F4B]">
                <Camera className="w-4 h-4 text-[#1D4ED8]" />
                {isAr ? 'الأجسام الممسوحة في AR:' : 'AR Scanned Objects:'}
              </span>
              <span className="font-mono-tabular font-bold text-[#1D4ED8]">
                {scannedObjects.length} / {AR_DETECTED_OBJECTS.length}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
