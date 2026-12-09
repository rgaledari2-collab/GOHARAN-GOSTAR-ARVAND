import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { Product3DShowcaseType } from '../data/tradingData';

export type CameraPresetId = 'globe' | 'vessel' | 'corridor';

export interface Hub3DTelemetry {
  id: string;
  persianName: string;
  latinCode: string;
  corridorId: string;
  transitSummary: string;
  volumeMetric: string;
  coordinatesLabel: string;
  targetGlobeRotY: number;
  targetGlobeRotX: number;
}

export const HUB_3D_LIST: Hub3DTelemetry[] = [
  {
    id: 'bandar-abbas',
    persianName: 'مجتمع بندری شهید رجایی و انبار تهران',
    latinCode: 'IRBND / THR · READY WAREHOUSE & GREEN LANE',
    corridorId: 'east-asia-maritime',
    transitSummary: 'موجودی آماده تحویل فوری در انبار شورآباد تهران و بندرعباس + ترخیص ۹۰ درصدی',
    volumeMetric: '۱۷۵+ تن موجودی آماده',
    coordinatesLabel: '27.18° N, 56.26° E',
    targetGlobeRotY: -1.96,
    targetGlobeRotX: 0.24,
  },
  {
    id: 'jebel-ali',
    persianName: 'هاب منطقه آزاد جبل‌علی (دبی)',
    latinCode: 'AEJEA · JAFZA BONDED STOCK',
    corridorId: 'east-asia-maritime',
    transitSummary: 'انبار باندد کالای ترانزیتی، محموله‌های روی آب و تامین فوری قطعات از دبی',
    volumeMetric: '۴ روز تا بندرعباس',
    coordinatesLabel: '25.01° N, 55.06° E',
    targetGlobeRotY: -1.92,
    targetGlobeRotX: 0.21,
  },
  {
    id: 'shanghai',
    persianName: 'هاب شانگهای، شنژن و بوسان (شرق آسیا)',
    latinCode: 'CNSHA / KRPUS · FACTORY OEM SUPPLY',
    corridorId: 'east-asia-maritime',
    transitSummary: 'تامین مستقیم کویل استنلس استیل، پلیمر، TiO2 و خطوط تولید از کارخانجات مبدا',
    volumeMetric: '۱۸ روز دریایی FCL',
    coordinatesLabel: '31.23° N, 121.47° E',
    targetGlobeRotY: -2.85,
    targetGlobeRotX: 0.28,
  },
  {
    id: 'hamburg-istanbul',
    persianName: 'کریدور صنعتی هامبورگ، استانبول و مرسین',
    latinCode: 'DEHAM / TRMER · EURO OEM BRANDS',
    corridorId: 'europe-mersin-land',
    transitSummary: 'عرضه درایو، PLC، شیرآلات و ماشین‌آلات اورجینال اروپا با گارانتی اصالت',
    volumeMetric: '۱۲ تا ۱۶ روز ترانزیت',
    coordinatesLabel: '53.55° N, 09.99° E',
    targetGlobeRotY: -1.38,
    targetGlobeRotX: 0.42,
  },
  {
    id: 'astrakhan',
    persianName: 'کریدور شمال-جنوب و بنادر دریای خزر',
    latinCode: 'RUASF · CASPIAN COMMODITIES',
    corridorId: 'caspian-north-south',
    transitSummary: 'عرضه مستقیم فروآلیاژها، شمش فلزی، چوب و نهاده‌های استراتژیک اوراسیا',
    volumeMetric: '۸ روز تا انزلی/امیرآباد',
    coordinatesLabel: '46.35° N, 48.04° E',
    targetGlobeRotY: -1.82,
    targetGlobeRotX: 0.38,
  },
];

interface Mola3DTradeStageProps {
  cameraPreset: CameraPresetId;
  explodedFactor: number; // 0 to 1
  activeIncoterm: 'EXW' | 'FOB' | 'CFR' | 'CIF' | 'DAP' | 'DDP';
  selectedHubId: string;
  finishMode: 'alabaster-gold' | 'royal-navy' | 'titanium-brass';
  activeProduct3D?: Product3DShowcaseType;
  onSelectHub: (hub: Hub3DTelemetry) => void;
}

// Pre-allocated module-scope math helpers (Zero GC in render loop)
const _camTargetPos = new THREE.Vector3();
const _camLookAtTarget = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 0.15, 0);
const _shipPoint = new THREE.Vector3();
const _shipTangent = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _lookMat = new THREE.Matrix4();

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Procedural 2048x1024 Haute Horlogerie World Relief & Bathymetry Texture
 */
function createLuxuryWorldTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Deep abyssal navy ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  oceanGrad.addColorStop(0, '#070C18');
  oceanGrad.addColorStop(0.5, '#0B1325');
  oceanGrad.addColorStop(1, '#070C18');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle bathymetric rings & navigation rhumb lines
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.13)';
  ctx.lineWidth = 1.2;
  for (let x = 0; x <= canvas.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Equator & Tropic of Cancer golden astrolabe tracks
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.42)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.moveTo(0, canvas.height * 0.5);
  ctx.lineTo(canvas.width, canvas.height * 0.5);
  ctx.moveTo(0, canvas.height * 0.37);
  ctx.lineTo(canvas.width, canvas.height * 0.37);
  ctx.stroke();
  ctx.setLineDash([]);

  // Bump canvas
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 1024;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#111111';
  bCtx.fillRect(0, 0, 1024, 512);

  // High-detail continent polygons (warm champagne ivory & brushed gold coast rims)
  const continents: [number, number][][] = [
    // Europe & Scandinavia
    [
      [468, 72], [512, 62], [548, 70], [562, 105], [545, 138],
      [522, 152], [492, 162], [462, 156], [452, 128], [460, 98],
    ],
    // Anatolia, Caucasus, Iran Plateau & Central Asia
    [
      [535, 148], [585, 138], [645, 132], [692, 155], [678, 198],
      [642, 212], [612, 204], [588, 185], [552, 178], [532, 162],
    ],
    // Arabian Peninsula
    [
      [558, 188], [596, 198], [614, 232], [588, 258], [564, 244], [552, 210],
    ],
    // Russia, Siberia & East Asia (China, Korea, India, SE Asia)
    [
      [565, 68], [685, 58], [815, 68], [895, 105], [882, 165],
      [855, 212], [812, 248], [768, 272], [742, 235], [702, 258],
      [672, 212], [635, 145], [575, 132],
    ],
    // Japan & Maritime Archipelagos
    [
      [888, 152], [906, 168], [895, 198], [878, 185],
    ],
    // Africa
    [
      [448, 175], [515, 178], [552, 202], [588, 268], [568, 345],
      [532, 402], [498, 392], [482, 325], [442, 258], [435, 205],
    ],
    // North America
    [
      [105, 72], [245, 65], [312, 118], [285, 182], [232, 232],
      [182, 205], [125, 145],
    ],
    // South America
    [
      [252, 248], [322, 278], [342, 338], [305, 425], [272, 418], [248, 320],
    ],
    // Australia
    [
      [772, 322], [858, 315], [878, 378], [812, 398], [768, 372],
    ],
  ];

  ctx.fillStyle = '#E5E0D5';
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3.0;

  bCtx.fillStyle = '#EEEEEE';
  bCtx.strokeStyle = '#FFFFFF';
  bCtx.lineWidth = 2.0;

  continents.forEach((poly) => {
    ctx.beginPath();
    bCtx.beginPath();
    poly.forEach(([px, py], idx) => {
      const x = (px / 1000) * canvas.width;
      const y = (py / 500) * canvas.height;
      const bx = (px / 1000) * bumpCanvas.width;
      const by = (py / 500) * bumpCanvas.height;
      if (idx === 0) {
        ctx.moveTo(x, y);
        bCtx.moveTo(bx, by);
      } else {
        ctx.lineTo(x, y);
        bCtx.lineTo(bx, by);
      }
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    bCtx.closePath();
    bCtx.fill();
    bCtx.stroke();
  });

  const colorMap = new THREE.CanvasTexture(canvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  return { colorMap, bumpMap };
}

/**
 * Procedural 2048x2048 Architectural Astrolabe & Compass Rotunda Floor Dial
 */
function createAstrolabeFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d')!;
  const cx = 1024;
  const cy = 1024;

  ctx.clearRect(0, 0, 2048, 2048);

  // Soft radial shadow + ivory marble medallion
  const radial = ctx.createRadialGradient(cx, cy, 80, cx, cy, 980);
  radial.addColorStop(0, 'rgba(11, 17, 30, 0.18)');
  radial.addColorStop(0.55, 'rgba(212, 175, 55, 0.06)');
  radial.addColorStop(1, 'rgba(247, 245, 240, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, 2048, 2048);

  // Concentric precision rings
  const radii = [280, 460, 640, 820, 910, 950];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? 'rgba(180, 138, 30, 0.42)' : 'rgba(15, 23, 42, 0.16)';
    ctx.lineWidth = idx === 4 ? 3.5 : 1.8;
    ctx.stroke();
  });

  // 360 degree fine horology ticks around outer ring
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMed = deg % 10 === 0;
    const rInner = isMajor ? 865 : isMed ? 885 : 896;
    const rOuter = 910;

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
    ctx.lineTo(cx + Math.cos(rad) * rOuter, cy + Math.sin(rad) * rOuter);
    ctx.strokeStyle = isMajor
      ? 'rgba(180, 138, 30, 0.75)'
      : 'rgba(15, 23, 42, 0.24)';
    ctx.lineWidth = isMajor ? 3 : 1.4;
    ctx.stroke();
  }

  // Crosshair axes
  ctx.strokeStyle = 'rgba(180, 138, 30, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 950, cy);
  ctx.lineTo(cx + 950, cy);
  ctx.moveTo(cx, cy - 950);
  ctx.lineTo(cx, cy + 950);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Procedural Corrugated ISO Container Texture with MOLA Branding
 */
function createCorrugatedContainerTexture(
  maxAnisotropy: number,
  bgHex: string,
  accentHex: string,
  codeText: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 1024, 512);

  // Vertical corrugated ribs
  for (let x = 24; x < 1000; x += 28) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, 28, 10, 456);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 10, 28, 6, 456);
  }

  // Structural frame border
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1010, 498);

  // ISO Serial & MOLA plaque
  ctx.fillStyle = accentHex;
  ctx.font = 'bold 54px "JetBrains Mono", monospace';
  ctx.fillText(`MOLA · ${codeText}`, 64, 150);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 30px "JetBrains Mono", monospace';
  ctx.fillText('SGS INSPECTED · ICC 2020 · AEO GREEN LANE', 64, 215);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const Mola3DTradeStage: React.FC<Mola3DTradeStageProps> = ({
  cameraPreset,
  explodedFactor,
  activeIncoterm,
  selectedHubId,
  finishMode,
  activeProduct3D = 'steel-coils',
  onSelectHub,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    cameraPreset,
    explodedFactor,
    activeIncoterm,
    selectedHubId,
    finishMode,
    activeProduct3D,
    onSelectHub,
    userInteracting: false,
    transitionActive: true,
  });

  useEffect(() => {
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.explodedFactor = explodedFactor;
    stateRef.current.activeIncoterm = activeIncoterm;
    stateRef.current.selectedHubId = selectedHubId;
    stateRef.current.finishMode = finishMode;
    stateRef.current.activeProduct3D = activeProduct3D;
    stateRef.current.onSelectHub = onSelectHub;
    stateRef.current.transitionActive = true;
  }, [
    cameraPreset,
    explodedFactor,
    activeIncoterm,
    selectedHubId,
    finishMode,
    activeProduct3D,
    onSelectHub,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL detection from GPU renderer string
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const bgHex = 0xf5f3ee; // Warm Architectural Travertine / Ivory
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.018);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 140);
    camera.position.set(0.4, 2.55, 9.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // Studio Environment Map (Mandatory for high-metalness 24K gold & obsidian lacquer)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Lighting + RectAreaLight Softboxes
    const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0xcbd5e1, 0.9);
    hemiLight.position.set(0, 18, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.35);
    keyLight.position.set(8, 13, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    const d = 8.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.95);
    fillLight.position.set(-9, 6, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfde68a, 1.45);
    rimLight.position.set(0, 7, -10);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxRight = new THREE.RectAreaLight(0xfffbeb, 4.0, 7, 3.5);
      softboxRight.position.set(5, 6.5, 5.5);
      softboxRight.lookAt(0, 0.3, 0);
      scene.add(softboxRight);

      const softboxLeft = new THREE.RectAreaLight(0xe0f2fe, 2.5, 6, 3);
      softboxLeft.position.set(-6, 5, -4);
      softboxLeft.lookAt(0, 0.3, 0);
      scene.add(softboxLeft);
    }

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.minDistance = 4.0;
    controls.maxDistance = 15.0;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 0.2, 0);

    controls.addEventListener('start', () => {
      stateRef.current.userInteracting = true;
      stateRef.current.transitionActive = false;
    });
    controls.addEventListener('end', () => {
      stateRef.current.userInteracting = false;
    });

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Shared Luxury PBR Materials
    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      metalness: 0.94,
      roughness: 0.16,
      anisotropy: 0.85,
      clearcoat: 0.5,
      clearcoatRoughness: 0.12,
    });

    const deepNavyMat = new THREE.MeshPhysicalMaterial({
      color: 0x090f1d,
      metalness: 0.42,
      roughness: 0.36,
      clearcoat: 0.75,
      clearcoatRoughness: 0.15,
    });

    const travertineIvoryMat = new THREE.MeshStandardMaterial({
      color: 0xfbf9f5,
      metalness: 0.05,
      roughness: 0.24,
    });

    const darkBronzeMat = new THREE.MeshStandardMaterial({
      color: 0x273244,
      metalness: 0.82,
      roughness: 0.28,
    });

    const luminousGoldMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xd4af37,
      emissiveIntensity: 0.75,
      metalness: 0.85,
      roughness: 0.12,
    });

    const crystalShieldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef9c3,
      metalness: 0,
      roughness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.9,
      transparent: true,
      opacity: isSoftwareGl ? 0.3 : 1,
      ior: 1.56,
      thickness: 1.1,
      depthWrite: false,
    });

    // =========================================================================
    // ARCHITECTURAL ROTUNDA FLOOR DIAL & 72-INSTANCE GOLD DEGREE COLONNADE
    // =========================================================================
    const rotundaGroup = new THREE.Group();
    rotundaGroup.position.y = -2.25;
    scene.add(rotundaGroup);

    const floorDialTex = createAstrolabeFloorTexture(maxAniso);
    const floorDialMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(14.5, 14.5),
      new THREE.MeshBasicMaterial({
        map: floorDialTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    floorDialMesh.rotation.x = -Math.PI / 2;
    rotundaGroup.add(floorDialMesh);

    // 72 Instanced Gold Degree Pillars around the Rotunda Perimeter
    const pillarCount = 72;
    const pillarGeo = new THREE.CylinderGeometry(0.018, 0.024, 0.18, 12);
    const pillarInstanced = new THREE.InstancedMesh(pillarGeo, brushedGoldMat, pillarCount);
    const dummyPillar = new THREE.Object3D();
    const colonnadeRadius = 5.45;
    for (let i = 0; i < pillarCount; i++) {
      const angle = (i / pillarCount) * Math.PI * 2;
      const isCardinal = i % 9 === 0;
      dummyPillar.position.set(
        Math.cos(angle) * colonnadeRadius,
        isCardinal ? 0.14 : 0.09,
        Math.sin(angle) * colonnadeRadius
      );
      dummyPillar.scale.set(1, isCardinal ? 1.65 : 1.0, 1);
      dummyPillar.updateMatrix();
      pillarInstanced.setMatrixAt(i, dummyPillar.matrix);
    }
    pillarInstanced.instanceMatrix.needsUpdate = true;
    pillarInstanced.computeBoundingSphere();
    rotundaGroup.add(pillarInstanced);

    // =========================================================================
    // HERO GROUP 1: HAUTE HORLOGERIE EURASIA ASTROLABE GLOBE (-1.45 X)
    // =========================================================================
    const astrolabeGroup = new THREE.Group();
    astrolabeGroup.position.set(-1.45, 0.35, 0);
    scene.add(astrolabeGroup);

    // Stepped Obsidian & 24K Gold Architectural Plinth
    const plinthStep1 = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.58, 0.22, 64),
      deepNavyMat
    );
    plinthStep1.position.y = -2.48;
    plinthStep1.castShadow = !isSoftwareGl;
    plinthStep1.receiveShadow = !isSoftwareGl;
    astrolabeGroup.add(plinthStep1);

    const plinthGoldBezel = new THREE.Mesh(
      new THREE.CylinderGeometry(1.32, 1.38, 0.08, 64),
      brushedGoldMat
    );
    plinthGoldBezel.position.y = -2.33;
    astrolabeGroup.add(plinthGoldBezel);

    // Cradle Yoke Arm holding the Globe
    const cradleArc = new THREE.Mesh(
      new THREE.TorusGeometry(2.12, 0.045, 24, 96, Math.PI),
      darkBronzeMat
    );
    cradleArc.rotation.z = Math.PI;
    cradleArc.position.y = -0.12;
    astrolabeGroup.add(cradleArc);

    // Planetary Globe with Relief & Bump Map
    const globeRadius = 1.88;
    const { colorMap: worldColorTex, bumpMap: worldBumpTex } =
      createLuxuryWorldTextures(maxAniso);

    const globeMat = new THREE.MeshStandardMaterial({
      map: worldColorTex,
      bumpMap: worldBumpTex,
      bumpScale: 0.035,
      roughness: 0.28,
      metalness: 0.28,
    });

    const globeCoreGroup = new THREE.Group();
    globeCoreGroup.rotation.y = -1.96;
    globeCoreGroup.rotation.x = 0.24;
    astrolabeGroup.add(globeCoreGroup);

    const globeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(globeRadius, 64, 64),
      globeMat
    );
    globeMesh.castShadow = !isSoftwareGl;
    globeMesh.receiveShadow = !isSoftwareGl;
    globeCoreGroup.add(globeMesh);

    // Counter-Rotating Geodesic Gold Wireframe Lattice Sphere
    const geodesicCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(globeRadius + 0.05, 3),
      new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      })
    );
    astrolabeGroup.add(geodesicCage);

    // Three Precision Horology Gimbal Rings with Orbital Micro-Nodes
    const outerGimbal = new THREE.Mesh(
      new THREE.TorusGeometry(globeRadius + 0.34, 0.032, 24, 120),
      brushedGoldMat
    );
    outerGimbal.rotation.x = Math.PI / 3.1;
    astrolabeGroup.add(outerGimbal);

    const midGimbal = new THREE.Mesh(
      new THREE.TorusGeometry(globeRadius + 0.2, 0.02, 20, 120),
      darkBronzeMat
    );
    midGimbal.rotation.y = Math.PI / 4;
    astrolabeGroup.add(midGimbal);

    const horizonRing = new THREE.Mesh(
      new THREE.TorusGeometry(globeRadius + 0.48, 0.022, 20, 120),
      brushedGoldMat
    );
    horizonRing.rotation.x = Math.PI / 2;
    astrolabeGroup.add(horizonRing);

    // Clickable 3D Hub Beacons on the Globe (Layer 1)
    const clickableBeacons: THREE.Mesh[] = [];
    const hubCoords: { id: string; lat: number; lon: number; isPrimary?: boolean }[] = [
      { id: 'bandar-abbas', lat: 27.18, lon: 56.26, isPrimary: true },
      { id: 'jebel-ali', lat: 25.01, lon: 55.06 },
      { id: 'shanghai', lat: 31.23, lon: 121.47 },
      { id: 'hamburg-istanbul', lat: 53.55, lon: 9.99 },
      { id: 'astrakhan', lat: 46.35, lon: 48.04 },
    ];

    const hubVectors: Record<string, THREE.Vector3> = {};
    hubCoords.forEach((hc) => {
      const pos = latLonToVector3(hc.lat, hc.lon, globeRadius + 0.025);
      hubVectors[hc.id] = pos;

      // Sculpted Beacon Spire
      const beaconMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(hc.isPrimary ? 0.095 : 0.072, 2),
        hc.isPrimary ? luminousGoldMat : brushedGoldMat.clone()
      );
      beaconMesh.position.copy(pos);
      beaconMesh.layers.enable(1);
      beaconMesh.userData = { hubId: hc.id };
      globeCoreGroup.add(beaconMesh);
      clickableBeacons.push(beaconMesh);

      // Double Concentric Gold Target Halos on the Globe Surface
      const haloRing = new THREE.Mesh(
        new THREE.RingGeometry(0.1, 0.145, 32),
        new THREE.MeshBasicMaterial({
          color: hc.isPrimary ? 0xfef08a : 0xd4af37,
          side: THREE.DoubleSide,
        })
      );
      haloRing.position.copy(pos.clone().multiplyScalar(1.004));
      haloRing.lookAt(pos.clone().multiplyScalar(2));
      globeCoreGroup.add(haloRing);
    });

    // 3D Gold Trade Spline Tubes + Moving Vessel Capsules
    const routePairs: [string, string, number][] = [
      ['shanghai', 'jebel-ali', 0.44],
      ['jebel-ali', 'bandar-abbas', 0.14],
      ['hamburg-istanbul', 'bandar-abbas', 0.38],
      ['astrakhan', 'bandar-abbas', 0.24],
    ];

    const animatedCapsules: {
      mesh: THREE.Mesh;
      curve: THREE.CatmullRomCurve3;
      speed: number;
      offset: number;
    }[] = [];

    routePairs.forEach(([fromId, toId, archHeight], idx) => {
      const pStart = hubVectors[fromId];
      const pEnd = hubVectors[toId];
      if (!pStart || !pEnd) return;

      const pMid = pStart
        .clone()
        .add(pEnd)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(globeRadius + archHeight);

      const curve = new THREE.CatmullRomCurve3([pStart, pMid, pEnd]);
      const tubeGeo = new THREE.TubeGeometry(curve, 52, 0.018, 12, false);
      const tubeMesh = new THREE.Mesh(tubeGeo, luminousGoldMat);
      globeCoreGroup.add(tubeMesh);

      const capsuleMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.03, 0.08, 8, 16),
        travertineIvoryMat
      );
      globeCoreGroup.add(capsuleMesh);
      animatedCapsules.push({
        mesh: capsuleMesh,
        curve,
        speed: 0.16 + idx * 0.035,
        offset: idx * 0.25,
      });
    });

    // =========================================================================
    // HERO GROUP 2: 16-PART 3D CONTAINER VESSEL & PORT GANTRY TERMINAL (+2.25 X)
    // =========================================================================
    const vesselGroup = new THREE.Group();
    vesselGroup.position.set(2.25, -0.82, 0.3);
    vesselGroup.rotation.y = -0.52;
    scene.add(vesselGroup);

    // 1. Two-Tier Marble & Brass Drydock Platform
    const dockBase = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.24, 1.85),
      travertineIvoryMat
    );
    dockBase.position.y = -1.28;
    dockBase.receiveShadow = !isSoftwareGl;
    dockBase.castShadow = !isSoftwareGl;
    vesselGroup.add(dockBase);

    const dockBrassTrim = new THREE.Mesh(
      new THREE.BoxGeometry(3.86, 0.05, 1.91),
      brushedGoldMat
    );
    dockBrassTrim.position.y = -1.15;
    vesselGroup.add(dockBrassTrim);

    // 2. Sculpted Beveled Ship Hull + Bulbous Bow
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-1.45, -0.28);
    hullShape.lineTo(1.25, -0.28);
    hullShape.lineTo(1.58, 0.24);
    hullShape.lineTo(-1.52, 0.24);
    hullShape.closePath();

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      steps: 1,
      depth: 0.92,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 4,
    });
    hullGeo.center();
    const shipHullMesh = new THREE.Mesh(hullGeo, deepNavyMat);
    shipHullMesh.position.set(0, -0.78, 0);
    shipHullMesh.castShadow = !isSoftwareGl;
    shipHullMesh.receiveShadow = !isSoftwareGl;
    vesselGroup.add(shipHullMesh);

    const bulbousBow = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.14, 0.28, 12, 24),
      brushedGoldMat
    );
    bulbousBow.rotation.z = Math.PI / 2;
    bulbousBow.position.set(1.42, -0.94, 0);
    vesselGroup.add(bulbousBow);

    // 3. Waterline Gold Plimsoll Stripe & Coaming Deck
    const waterlineStripe = new THREE.Mesh(
      new THREE.BoxGeometry(3.04, 0.045, 1.04),
      brushedGoldMat
    );
    waterlineStripe.position.set(0, -0.89, 0);
    vesselGroup.add(waterlineStripe);

    // 4. Multi-Deck Aft Superstructure, Bridge Wings & Funnel
    const bridgeBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.82, 0.84),
      travertineIvoryMat
    );
    bridgeBlock.position.set(-1.12, -0.18, 0);
    bridgeBlock.castShadow = !isSoftwareGl;
    vesselGroup.add(bridgeBlock);

    const bridgeWindows = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.14, 0.92),
      deepNavyMat
    );
    bridgeWindows.position.set(-1.1, 0.12, 0);
    vesselGroup.add(bridgeWindows);

    const exhaustFunnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.12, 0.36, 16),
      brushedGoldMat
    );
    exhaustFunnel.position.set(-1.22, 0.38, 0);
    vesselGroup.add(exhaustFunnel);

    // 5. Architectural Port Gantry Crane Portal Framing the Cargo Hold
    const gantryPortalGroup = new THREE.Group();
    vesselGroup.add(gantryPortalGroup);

    const pillarPositions: [number, number][] = [
      [-0.45, 0.72],
      [-0.45, -0.72],
      [1.05, 0.72],
      [1.05, -0.72],
    ];
    pillarPositions.forEach(([px, pz]) => {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.028, 2.35, 12),
        darkBronzeMat
      );
      leg.position.set(px, -0.05, pz);
      gantryPortalGroup.add(leg);
    });

    // 4 Precision Brass Guide Rods for Exploded-View Levitation
    const guideRodPositions: [number, number][] = [
      [-0.38, 0.36],
      [-0.38, -0.36],
      [0.92, 0.36],
      [0.92, -0.36],
    ];
    guideRodPositions.forEach(([rx, rz]) => {
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, 2.15, 8),
        brushedGoldMat
      );
      rod.position.set(rx, 0.45, rz);
      vesselGroup.add(rod);
    });

    // 6. Four Switchable 3D Product & Cargo Assemblies on the Pedestal Deck
    const texEXW = createCorrugatedContainerTexture(maxAniso, '#1E293B', '#D4AF37', '01 EXW ORIGIN');
    const texFOB = createCorrugatedContainerTexture(maxAniso, '#0F172A', '#D4AF37', '02 FOB DECK');
    const texCFR = createCorrugatedContainerTexture(maxAniso, '#9A7209', '#FFFFFF', '03 CFR FREIGHT');
    const texDAP = createCorrugatedContainerTexture(maxAniso, '#0B111E', '#D4AF37', '05 AEO CUSTOMS');

    const brushedSteelMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18,
      anisotropy: 0.85,
      clearcoat: 0.35,
    });

    interface ExplodingLayer {
      mesh: THREE.Object3D;
      baseY: number;
      targetYOffset: number;
      stageIndex: number;
    }
    const explodingLayers: ExplodingLayer[] = [];

    // Shared Stage 0: EXW Origin Export Pallet & Sub-base
    const layer0Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.16, 0.8),
      new THREE.MeshStandardMaterial({ map: texEXW, roughness: 0.35, metalness: 0.45 })
    );
    layer0Mesh.position.set(0.26, -0.42, 0);
    layer0Mesh.castShadow = !isSoftwareGl;
    vesselGroup.add(layer0Mesh);
    explodingLayers.push({ mesh: layer0Mesh, baseY: -0.42, targetYOffset: 0.0, stageIndex: 0 });

    // -------------------------------------------------------------------------
    // MODE A: ISO CONTAINERS & INCOTERMS STACK ('iso-containers')
    // -------------------------------------------------------------------------
    const isoContainersGroup = new THREE.Group();
    vesselGroup.add(isoContainersGroup);

    const layer1Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 0.26, 0.76),
      new THREE.MeshStandardMaterial({ map: texFOB, roughness: 0.3, metalness: 0.5 })
    );
    layer1Mesh.position.set(0.26, -0.18, 0);
    layer1Mesh.castShadow = !isSoftwareGl;
    isoContainersGroup.add(layer1Mesh);
    explodingLayers.push({ mesh: layer1Mesh, baseY: -0.18, targetYOffset: 0.38, stageIndex: 1 });

    const layer2Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 0.26, 0.76),
      new THREE.MeshStandardMaterial({ map: texCFR, roughness: 0.25, metalness: 0.65 })
    );
    layer2Mesh.position.set(0.26, 0.1, 0);
    layer2Mesh.castShadow = !isSoftwareGl;
    isoContainersGroup.add(layer2Mesh);
    explodingLayers.push({ mesh: layer2Mesh, baseY: 0.1, targetYOffset: 0.78, stageIndex: 2 });

    // -------------------------------------------------------------------------
    // MODE B: 3D STAINLESS STEEL COILS & SEAMLESS TUBES ('steel-coils')
    // -------------------------------------------------------------------------
    const steelCoilsGroup = new THREE.Group();
    vesselGroup.add(steelCoilsGroup);

    const coilRowBottom = new THREE.Group();
    coilRowBottom.position.set(0.26, -0.14, 0);
    [-0.45, 0, 0.45].forEach((cx) => {
      const coilOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.21, 0.62, 32),
        brushedSteelMat
      );
      coilOuter.rotation.x = Math.PI / 2;
      coilOuter.position.set(cx, 0, 0);
      coilOuter.castShadow = !isSoftwareGl;
      coilRowBottom.add(coilOuter);

      const goldStrap = new THREE.Mesh(
        new THREE.TorusGeometry(0.212, 0.014, 12, 32),
        brushedGoldMat
      );
      goldStrap.position.set(cx, 0, 0);
      coilRowBottom.add(goldStrap);
    });
    steelCoilsGroup.add(coilRowBottom);
    explodingLayers.push({ mesh: coilRowBottom, baseY: -0.14, targetYOffset: 0.38, stageIndex: 1 });

    const coilRowTop = new THREE.Group();
    coilRowTop.position.set(0.26, 0.16, 0);
    [-0.24, 0.24].forEach((cx) => {
      const topCoil = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.58, 32),
        brushedGoldMat
      );
      topCoil.rotation.x = Math.PI / 2;
      topCoil.position.set(cx, 0, 0);
      topCoil.castShadow = !isSoftwareGl;
      coilRowTop.add(topCoil);
    });
    steelCoilsGroup.add(coilRowTop);
    explodingLayers.push({ mesh: coilRowTop, baseY: 0.16, targetYOffset: 0.78, stageIndex: 2 });

    // -------------------------------------------------------------------------
    // MODE C: 3D PETROCHEMICAL DRUMS & POLYMER SILOS ('petro-drums')
    // -------------------------------------------------------------------------
    const petroDrumsGroup = new THREE.Group();
    vesselGroup.add(petroDrumsGroup);

    const drumPalletRow = new THREE.Group();
    drumPalletRow.position.set(0.26, -0.14, 0);
    const drumOffsets: [number, number][] = [
      [-0.52, -0.18],
      [-0.52, 0.18],
      [0.0, -0.18],
      [0.0, 0.18],
      [0.52, -0.18],
      [0.52, 0.18],
    ];
    drumOffsets.forEach(([dx, dz]) => {
      const drum = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.34, 24),
        deepNavyMat
      );
      drum.position.set(dx, 0, dz);
      drum.castShadow = !isSoftwareGl;
      drumPalletRow.add(drum);

      const drumRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.146, 0.146, 0.04, 24),
        brushedGoldMat
      );
      drumRing.position.set(dx, 0.06, dz);
      drumPalletRow.add(drumRing);
    });
    petroDrumsGroup.add(drumPalletRow);
    explodingLayers.push({ mesh: drumPalletRow, baseY: -0.14, targetYOffset: 0.38, stageIndex: 1 });

    const isoTankCapsuleGroup = new THREE.Group();
    isoTankCapsuleGroup.position.set(0.26, 0.18, 0);
    const isoTankBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.2, 1.05, 16, 32),
      travertineIvoryMat
    );
    isoTankBody.rotation.z = Math.PI / 2;
    isoTankBody.castShadow = !isSoftwareGl;
    isoTankCapsuleGroup.add(isoTankBody);

    [-0.42, 0, 0.42].forEach((bx) => {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.205, 0.016, 12, 32),
        brushedGoldMat
      );
      band.rotation.y = Math.PI / 2;
      band.position.set(bx, 0, 0);
      isoTankCapsuleGroup.add(band);
    });
    petroDrumsGroup.add(isoTankCapsuleGroup);
    explodingLayers.push({ mesh: isoTankCapsuleGroup, baseY: 0.18, targetYOffset: 0.78, stageIndex: 2 });

    // -------------------------------------------------------------------------
    // MODE D: 3D INDUSTRIAL MACHINERY & PRECISION TURBINE ('machinery-core')
    // -------------------------------------------------------------------------
    const machineryCoreGroup = new THREE.Group();
    vesselGroup.add(machineryCoreGroup);

    const statorBaseGroup = new THREE.Group();
    statorBaseGroup.position.set(0.26, -0.15, 0);
    const statorHousing = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.24, 0.68),
      darkBronzeMat
    );
    statorHousing.castShadow = !isSoftwareGl;
    statorBaseGroup.add(statorHousing);
    machineryCoreGroup.add(statorBaseGroup);
    explodingLayers.push({ mesh: statorBaseGroup, baseY: -0.15, targetYOffset: 0.38, stageIndex: 1 });

    const turbineRotorGroup = new THREE.Group();
    turbineRotorGroup.position.set(0.26, 0.16, 0);
    const rotorShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 1.48, 24),
      brushedSteelMat
    );
    rotorShaft.rotation.z = Math.PI / 2;
    turbineRotorGroup.add(rotorShaft);

    [-0.4, 0, 0.4].forEach((tx) => {
      const impellerWheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.045, 16, 36),
        brushedGoldMat
      );
      impellerWheel.rotation.y = Math.PI / 2;
      impellerWheel.position.set(tx, 0, 0);
      turbineRotorGroup.add(impellerWheel);
    });
    machineryCoreGroup.add(turbineRotorGroup);
    explodingLayers.push({ mesh: turbineRotorGroup, baseY: 0.16, targetYOffset: 0.78, stageIndex: 2 });

    // Shared Stage 3: CIF Clause-A Marine Insurance & SGS Crystal Shield Vault
    const layer3Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.82, 0.22, 0.86),
      crystalShieldMat
    );
    layer3Mesh.position.set(0.26, 0.38, 0);
    layer3Mesh.renderOrder = 5;
    vesselGroup.add(layer3Mesh);
    explodingLayers.push({ mesh: layer3Mesh, baseY: 0.38, targetYOffset: 1.18, stageIndex: 3 });

    // Shared Stage 4: DAP Green-Corridor Customs Spreader Assembly
    const layer4Mesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.76, 0.16, 0.8),
      new THREE.MeshStandardMaterial({ map: texDAP, roughness: 0.28, metalness: 0.6 })
    );
    layer4Mesh.position.set(0.26, 0.62, 0);
    vesselGroup.add(layer4Mesh);
    explodingLayers.push({ mesh: layer4Mesh, baseY: 0.62, targetYOffset: 1.56, stageIndex: 4 });

    // Shared Stage 5: DDP Door-to-Door Gantry Crown Bridge
    const gantryCrownGroup = new THREE.Group();
    const crownBeam1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.1, 1.56),
      brushedGoldMat
    );
    gantryCrownGroup.add(crownBeam1);
    gantryCrownGroup.position.set(0.28, 1.12, 0);
    vesselGroup.add(gantryCrownGroup);
    explodingLayers.push({ mesh: gantryCrownGroup, baseY: 1.12, targetYOffset: 0.85, stageIndex: 5 });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting for 3D Hub Beacons
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableBeacons, false);
      if (hits.length > 0) {
        const hitHubId = hits[0].object.userData?.hubId;
        const matched = HUB_3D_LIST.find((h) => h.id === hitHubId);
        if (matched) {
          stateRef.current.onSelectHub(matched);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let frameId = 0;
    let isDisposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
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

    const incotermMolaMaxStage: Record<string, number> = {
      EXW: 0,
      FOB: 1,
      CFR: 2,
      CIF: 3,
      DAP: 4,
      DDP: 5,
    };

    function tick() {
      if (isDisposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // 1. Astrolabe Gimbal & Geodesic Counter-Rotation + Smooth Hub Targeting
      outerGimbal.rotation.z += delta * 0.12;
      midGimbal.rotation.x += delta * 0.15;
      geodesicCage.rotation.y -= delta * 0.06;

      const activeHubObj =
        HUB_3D_LIST.find((h) => h.id === stateRef.current.selectedHubId) ||
        HUB_3D_LIST[0];

      if (!stateRef.current.userInteracting) {
        globeCoreGroup.rotation.y = THREE.MathUtils.damp(
          globeCoreGroup.rotation.y,
          activeHubObj.targetGlobeRotY + Math.sin(elapsed * 0.3) * 0.08,
          3.2,
          delta
        );
        globeCoreGroup.rotation.x = THREE.MathUtils.damp(
          globeCoreGroup.rotation.x,
          activeHubObj.targetGlobeRotX,
          3.2,
          delta
        );
      }

      // 2. Move 3D Cargo Capsules along their CatmullRom spline trade curves
      for (let i = 0; i < animatedCapsules.length; i++) {
        const cap = animatedCapsules[i];
        const t = (elapsed * cap.speed + cap.offset) % 1;
        cap.curve.getPointAt(t, _shipPoint);
        cap.curve.getTangentAt(t, _shipTangent);
        cap.mesh.position.copy(_shipPoint);
        _lookTarget.copy(_shipPoint).add(_shipTangent);
        _lookMat.lookAt(_shipPoint, _lookTarget, _upVec);
        cap.mesh.quaternion.setFromRotationMatrix(_lookMat);
      }

      // 3. Sync Studio Finish Palette
      const fm = stateRef.current.finishMode;
      if (fm === 'alabaster-gold') {
        brushedGoldMat.color.setHex(0xd4af37);
        deepNavyMat.color.setHex(0x090f1d);
      } else if (fm === 'royal-navy') {
        brushedGoldMat.color.setHex(0xf59e0b);
        deepNavyMat.color.setHex(0x172554);
      } else {
        brushedGoldMat.color.setHex(0xcbd5e1);
        deepNavyMat.color.setHex(0x334155);
      }

      // 4. Toggle Active 3D Product Sculpture on Pedestal & Smoothly Damp Layers
      const prodMode = stateRef.current.activeProduct3D || 'steel-coils';
      isoContainersGroup.visible = prodMode === 'iso-containers';
      steelCoilsGroup.visible = prodMode === 'steel-coils';
      petroDrumsGroup.visible = prodMode === 'petro-drums';
      machineryCoreGroup.visible = prodMode === 'machinery-core';

      if (prodMode === 'machinery-core') {
        turbineRotorGroup.rotation.x += delta * 0.85;
      }

      const exp = stateRef.current.explodedFactor;
      const maxStage = incotermMolaMaxStage[stateRef.current.activeIncoterm] ?? 3;

      for (let i = 0; i < explodingLayers.length; i++) {
        const layer = explodingLayers[i];
        const targetY = layer.baseY + layer.targetYOffset * exp;
        layer.mesh.position.y = THREE.MathUtils.damp(
          layer.mesh.position.y,
          targetY,
          6.0,
          delta
        );

        if (layer.mesh instanceof THREE.Mesh && layer.stageIndex !== 3) {
          const mat = layer.mesh.material as THREE.MeshStandardMaterial;
          if (mat && mat.emissive) {
            const isMolaCovered = layer.stageIndex <= maxStage;
            mat.emissive.setHex(isMolaCovered ? 0x9a7209 : 0x000000);
            mat.emissiveIntensity = isMolaCovered ? 0.22 : 0;
          }
        }
      }

      // 5. Camera Choreography Damping
      if (stateRef.current.transitionActive && !stateRef.current.userInteracting) {
        if (stateRef.current.cameraPreset === 'globe') {
          _camTargetPos.set(-1.1, 1.65, 6.8);
          _camLookAtTarget.set(-1.4, 0.25, 0);
        } else if (stateRef.current.cameraPreset === 'vessel') {
          _camTargetPos.set(2.3, 1.35, 5.2);
          _camLookAtTarget.set(2.2, 0.1, 0.2);
        } else {
          _camTargetPos.set(0.4, 2.55, 9.4);
          _camLookAtTarget.set(0.25, 0.1, 0);
        }

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 4.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 4.2, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 4.2, delta);

        _currentLookAt.x = THREE.MathUtils.damp(_currentLookAt.x, _camLookAtTarget.x, 4.5, delta);
        _currentLookAt.y = THREE.MathUtils.damp(_currentLookAt.y, _camLookAtTarget.y, 4.5, delta);
        _currentLookAt.z = THREE.MathUtils.damp(_currentLookAt.z, _camLookAtTarget.z, 4.5, delta);
        controls.target.copy(_currentLookAt);

        if (camera.position.distanceTo(_camTargetPos) < 0.04) {
          stateRef.current.transitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      worldColorTex.dispose();
      worldBumpTex.dispose();
      floorDialTex.dispose();
      texEXW.dispose();
      texFOB.dispose();
      texCFR.dispose();
      texDAP.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative overflow-hidden cursor-grab active:cursor-grabbing"
      aria-label="صحنه سه‌بعدی اسطرلاب تجارت جهانی و ترمینال کانتینری هلدینگ بازرگانی ملا"
    />
  );
};
