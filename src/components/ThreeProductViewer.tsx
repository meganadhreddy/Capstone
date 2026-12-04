import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw, Sparkles, Layers, SunMedium, ChevronDown, ChevronUp } from 'lucide-react';
import { Model3DType } from '../types/index.ts';

interface ThreeProductViewerProps {
  modelType: Model3DType;
  productName?: string;
  fallbackImage?: string;
  heightClass?: string;
  showControlsDock?: boolean;
  onModelSelect?: (type: Model3DType) => void;
  allowModelSwitch?: boolean;
}

function createHeroHoneyLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm parchment paper texture matching the Hero Page HIVEN Jar
  ctx.fillStyle = '#FBF6EE';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle paper grain specks
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42,33,24,0.025)' : 'rgba(199,154,103,0.03)';
    ctx.fillRect((i * 73) % 1024, (i * 137) % 512, 2, 2);
  }

  // Subtle inner hairline frame
  ctx.strokeStyle = 'rgba(199, 154, 103, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

  // Brand title: HIVEN
  ctx.fillStyle = '#2A2118';
  ctx.textAlign = 'center';
  ctx.font = '500 108px "Playfair Display", Georgia, serif';
  ctx.fillText('H I V E N', canvas.width / 2, 162);

  // Subtitle: RAW HONEY
  ctx.fillStyle = '#3B2C1D';
  ctx.font = '500 32px "Outfit", sans-serif';
  ctx.fillText('R A W   H O N E Y', canvas.width / 2, 224);

  // Delicate Bee Emblem in center
  ctx.save();
  ctx.translate(canvas.width / 2, 305);
  ctx.strokeStyle = '#2A2118';
  ctx.fillStyle = '#2A2118';
  ctx.lineWidth = 3.2;

  // Wings
  ctx.beginPath();
  ctx.ellipse(-28, -10, 26, 12, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(28, -10, 26, 12, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-22, 8, 18, 9, 0.25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(22, 8, 18, 9, -0.25, 0, Math.PI * 2);
  ctx.stroke();

  // Body & Stripes
  ctx.beginPath();
  ctx.ellipse(0, 6, 11, 24, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -22, 8, 0, Math.PI * 2);
  ctx.fill();
  // Antennae
  ctx.beginPath();
  ctx.moveTo(-3, -28);
  ctx.quadraticCurveTo(-12, -40, -18, -36);
  ctx.moveTo(3, -28);
  ctx.quadraticCurveTo(12, -40, 18, -36);
  ctx.stroke();
  // Stripes across abdomen
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(9, 0);
  ctx.moveTo(-9, 10);
  ctx.lineTo(9, 10);
  ctx.moveTo(-7, 20);
  ctx.lineTo(7, 20);
  ctx.stroke();
  ctx.restore();

  // Footer slogan: PURE / NATURAL / REAL
  ctx.fillStyle = '#3B2C1D';
  ctx.font = '400 24px "Outfit", sans-serif';
  ctx.fillText('P U R E   /   N A T U R A L   /   R E A L', canvas.width / 2, 424);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createWoodLidTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#CFA372');
  grad.addColorStop(0.25, '#C49461');
  grad.addColorStop(0.5, '#D7AC7B');
  grad.addColorStop(0.75, '#BD8B57');
  grad.addColorStop(1, '#CFA372');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle vertical & curved beechwood grain fibers
  for (let i = 0; i < 120; i++) {
    const x = (i * 512) / 120;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(92, 56, 26, 0.14)' : 'rgba(255, 232, 200, 0.12)';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + Math.sin(i) * 8, 85, x - Math.cos(i) * 8, 170, x, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createLabelTexture(title: string, subtitle: string, accentHex: string, darkBg = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = darkBg ? '#2B1F14' : '#FAF4EC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, canvas.width - 76, canvas.height - 76);

  ctx.fillStyle = darkBg ? '#C79A67' : '#8A5F33';
  ctx.font = '600 28px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('H I V E N   A P O T H E C A R Y', canvas.width / 2, 125);

  ctx.fillStyle = darkBg ? '#FAF4EC' : '#2A2118';
  ctx.font = '500 68px "Playfair Display", Georgia, serif';
  ctx.fillText(title, canvas.width / 2, 245);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 140, 290);
  ctx.lineTo(canvas.width / 2 + 140, 290);
  ctx.stroke();

  ctx.fillStyle = darkBg ? '#EDE3D4' : '#4A3D30';
  ctx.font = '400 30px "Outfit", sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 355);

  ctx.fillStyle = accentHex;
  ctx.font = '500 22px "Outfit", sans-serif';
  ctx.fillText('SMALL BATCH · ARTISANAL · PURE', canvas.width / 2, 425);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(42, 33, 24, 0.42)');
  grad.addColorStop(0.55, 'rgba(42, 33, 24, 0.14)');
  grad.addColorStop(1, 'rgba(42, 33, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const ThreeProductViewer: React.FC<ThreeProductViewerProps> = ({
  modelType,
  productName = 'HIVEN Artisan Reserve',
  fallbackImage,
  heightClass = 'h-[420px] md:h-[520px]',
  showControlsDock = true,
  onModelSelect,
  allowModelSwitch = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [dripActive, setDripActive] = useState(true);
  const [warmLight, setWarmLight] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );

  const stateRef = useRef({
    autoRotate: true,
    exploded: false,
    dripActive: true,
    warmLight: true,
    resetRequested: false,
    cursorX: 0,
    cursorY: 0,
    dragging: false,
  });

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate && !reducedMotion;
    stateRef.current.exploded = exploded;
    stateRef.current.dripActive = dripActive && !reducedMotion;
    stateRef.current.warmLight = warmLight;
  }, [autoRotate, exploded, dripActive, warmLight, reducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    let frameId = 0;
    let disposed = false;

    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 480;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      stateRef.current.cursorX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      stateRef.current.cursorY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
    };
    const onPointerLeave = () => {
      stateRef.current.cursorX = 0;
      stateRef.current.cursorY = 0;
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    const scene = new THREE.Scene();
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 1.5, 4.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.6;
    controls.maxDistance = 6.8;
    controls.minPolarAngle = Math.PI * 0.18;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 0.55, 0);

    controls.addEventListener('start', () => {
      stateRef.current.dragging = true;
    });
    controls.addEventListener('end', () => {
      stateRef.current.dragging = false;
    });

    const hemiLight = new THREE.HemisphereLight(0xfff8ed, 0x6b4c35, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe7c2, 2.25);
    keyLight.position.set(3.5, 5.5, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -2.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9e8ff, 1.1);
    rimLight.position.set(-4, 3, -3.5);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [envTexture];
    const shadowTex = createContactShadowTexture();
    disposables.push(shadowTex);
    const shadowPlaneGeo = new THREE.PlaneGeometry(3.2, 3.2);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.005;
    scene.add(shadowPlane);
    disposables.push(shadowPlaneGeo, shadowPlaneMat);

    const plinthGeo = new THREE.CylinderGeometry(1.45, 1.55, 0.14, 48);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0xeadcc9,
      roughness: 0.88,
      metalness: 0.04,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.07;
    plinth.receiveShadow = true;
    scene.add(plinth);
    disposables.push(plinthGeo, plinthMat);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    let lidPart: THREE.Object3D | null = null;
    let dipperPart: THREE.Object3D | null = null;
    let dripDrop: THREE.Mesh | null = null;
    let dripStrand: THREE.Mesh | null = null;
    const floaters: { mesh: THREE.Object3D; baseY: number; phase: number; speed: number }[] = [];

    const addFloatingChocolates = (count: number, radiusBase: number) => {
      const chocGeo = new THREE.BoxGeometry(0.24, 0.08, 0.24);
      const chocMat = new THREE.MeshPhysicalMaterial({
        color: 0x3b1f14,
        roughness: 0.28,
        metalness: 0.05,
        clearcoat: 0.5,
        clearcoatRoughness: 0.2,
      });
      const almondGeo = new THREE.SphereGeometry(0.11, 20, 16);
      almondGeo.scale(0.85, 1.35, 0.65);
      const almondMat = new THREE.MeshPhysicalMaterial({
        color: 0xc7893b,
        roughness: 0.22,
        clearcoat: 0.85,
      });
      disposables.push(chocGeo, chocMat, almondGeo, almondMat);

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const isChoc = i % 2 === 0;
        const m = new THREE.Mesh(isChoc ? chocGeo : almondGeo, isChoc ? chocMat : almondMat);
        const r = radiusBase + (i % 3) * 0.14;
        const baseY = 0.35 + (i % 3) * 0.38;
        m.position.set(Math.cos(angle) * r, baseY, Math.sin(angle) * r);
        m.rotation.set(i * 0.7, angle, i * 0.4);
        m.castShadow = true;
        rootGroup.add(m);
        floaters.push({ mesh: m, baseY, phase: i * 1.1, speed: 1.1 + (i % 3) * 0.25 });
      }
    };

    if (modelType === 'honey-jar') {
      // Iconic Hero Page HIVEN Honey Jar silhouette (wide-shouldered apothecary glass + wooden lid + bee label)
      const jarProfile = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.58, 0),
        new THREE.Vector2(0.68, 0.08),
        new THREE.Vector2(0.68, 0.94),
        new THREE.Vector2(0.64, 1.04),
        new THREE.Vector2(0.62, 1.1),
        new THREE.Vector2(0.62, 1.18),
      ];
      const glassGeo = new THREE.LatheGeometry(jarProfile, 56);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xfff8eb,
        metalness: 0,
        roughness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.9,
        transparent: true,
        opacity: isSoftwareGl ? 0.36 : 1,
        ior: 1.52,
        thickness: 0.35,
        clearcoat: 1,
        depthWrite: false,
      });
      const glassMesh = new THREE.Mesh(glassGeo, glassMat);
      glassMesh.renderOrder = 3;
      glassMesh.castShadow = true;
      rootGroup.add(glassMesh);
      disposables.push(glassGeo, glassMat);

      // Rich glowing amber honey interior matching the hero jar glow
      const honeyProfile = [
        new THREE.Vector2(0, 0.05),
        new THREE.Vector2(0.59, 0.05),
        new THREE.Vector2(0.62, 0.14),
        new THREE.Vector2(0.62, 0.92),
        new THREE.Vector2(0.56, 0.99),
        new THREE.Vector2(0, 0.99),
      ];
      const honeyGeo = new THREE.LatheGeometry(honeyProfile, 44);
      const honeyMat = new THREE.MeshPhysicalMaterial({
        color: 0xd9840c,
        emissive: 0x8a4500,
        emissiveIntensity: 0.42,
        roughness: 0.1,
        metalness: 0.04,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
      });
      const honeyMesh = new THREE.Mesh(honeyGeo, honeyMat);
      honeyMesh.renderOrder = 1;
      rootGroup.add(honeyMesh);
      disposables.push(honeyGeo, honeyMat);

      // Exact Hero Page HIVEN RAW HONEY paper label with Bee Emblem
      const labelTex = createHeroHoneyLabelTexture();
      labelTex.anisotropy = maxAniso;
      const labelGeo = new THREE.CylinderGeometry(0.686, 0.686, 0.64, 48, 1, true, -Math.PI * 0.45, Math.PI * 0.9);
      const labelMat = new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.72,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.y = 0.51;
      labelMesh.renderOrder = 4;
      rootGroup.add(labelMesh);
      disposables.push(labelTex, labelGeo, labelMat);

      // Warm Beechwood Cap matching the Hero Jar lid
      const woodTex = createWoodLidTexture();
      woodTex.anisotropy = maxAniso;
      const capGroup = new THREE.Group();
      const capGeo = new THREE.CylinderGeometry(0.65, 0.66, 0.25, 56);
      const capMat = new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.52,
        metalness: 0.04,
      });
      const capBevelGeo = new THREE.TorusGeometry(0.63, 0.028, 16, 56);
      const capMesh = new THREE.Mesh(capGeo, capMat);
      capMesh.castShadow = true;
      const capRim = new THREE.Mesh(capBevelGeo, capMat);
      capRim.rotation.x = Math.PI / 2;
      capRim.position.y = 0.115;
      capGroup.add(capMesh, capRim);
      capGroup.position.y = 1.18;
      rootGroup.add(capGroup);
      lidPart = capGroup;
      disposables.push(woodTex, capGeo, capMat, capBevelGeo);

      // Hand-carved wooden honey dipper + animated honey drip
      const dipperGroup = new THREE.Group();
      const woodMat = new THREE.MeshStandardMaterial({ color: 0xb2814d, roughness: 0.58, metalness: 0.04 });
      const handleGeo = new THREE.CylinderGeometry(0.032, 0.04, 1.32, 16);
      const handleMesh = new THREE.Mesh(handleGeo, woodMat);
      handleMesh.position.y = 0.5;
      dipperGroup.add(handleMesh);
      for (let i = 0; i < 4; i++) {
        const ringGeo = new THREE.TorusGeometry(0.095 - Math.abs(i - 1.5) * 0.012, 0.025, 12, 24);
        const ringMesh = new THREE.Mesh(ringGeo, woodMat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.position.y = -0.18 - i * 0.06;
        dipperGroup.add(ringMesh);
        disposables.push(ringGeo);
      }
      dipperGroup.position.set(1.02, 1.0, 0.15);
      dipperGroup.rotation.z = -0.42;
      rootGroup.add(dipperGroup);
      dipperPart = dipperGroup;
      disposables.push(woodMat, handleGeo);

      const strandGeo = new THREE.CylinderGeometry(0.016, 0.008, 0.44, 16);
      const dripMat = new THREE.MeshPhysicalMaterial({
        color: 0xe69b1c,
        emissive: 0x6b3500,
        emissiveIntensity: 0.25,
        roughness: 0.08,
        clearcoat: 1,
      });
      dripStrand = new THREE.Mesh(strandGeo, dripMat);
      dripStrand.position.set(0.83, 0.48, 0.15);
      rootGroup.add(dripStrand);

      const dropGeo = new THREE.SphereGeometry(0.038, 16, 16);
      dropGeo.scale(0.85, 1.3, 0.85);
      dripDrop = new THREE.Mesh(dropGeo, dripMat);
      dripDrop.position.set(0.83, 0.32, 0.15);
      rootGroup.add(dripDrop);
      disposables.push(strandGeo, dropGeo, dripMat);

      const hexGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.05, 6);
      const hexMat = new THREE.MeshStandardMaterial({ color: 0xdfb15b, roughness: 0.45, metalness: 0.1 });
      for (let i = 0; i < 3; i++) {
        const hex = new THREE.Mesh(hexGeo, hexMat);
        const ang = i * 2.1 + 0.8;
        const by = 0.45 + i * 0.3;
        hex.position.set(Math.cos(ang) * 1.12, by, Math.sin(ang) * 1.12);
        hex.rotation.set(0.6, ang, 0.3);
        rootGroup.add(hex);
        floaters.push({ mesh: hex, baseY: by, phase: i * 1.4, speed: 1.2 });
      }
      disposables.push(hexGeo, hexMat);
    } else if (modelType === 'spread-jar') {
      const profile = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.58, 0),
        new THREE.Vector2(0.66, 0.1),
        new THREE.Vector2(0.66, 0.88),
        new THREE.Vector2(0.56, 1.05),
        new THREE.Vector2(0.56, 1.18),
      ];
      const glassGeo = new THREE.LatheGeometry(profile, 48);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.08,
        transmission: isSoftwareGl ? 0 : 0.85,
        transparent: true,
        opacity: isSoftwareGl ? 0.3 : 1,
        ior: 1.5,
        clearcoat: 1,
        depthWrite: false,
      });
      const glassMesh = new THREE.Mesh(glassGeo, glassMat);
      glassMesh.renderOrder = 3;
      rootGroup.add(glassMesh);

      const spreadGeo = new THREE.CylinderGeometry(0.6, 0.58, 0.88, 40);
      const spreadMat = new THREE.MeshPhysicalMaterial({
        color: 0x3f2012,
        roughness: 0.24,
        metalness: 0.05,
        clearcoat: 0.85,
        clearcoatRoughness: 0.15,
      });
      const spreadMesh = new THREE.Mesh(spreadGeo, spreadMat);
      spreadMesh.position.y = 0.48;
      spreadMesh.castShadow = true;
      rootGroup.add(spreadMesh);

      const labelTex = createLabelTexture('HAZELNUT & COCOA', 'Stone-Ground Spread · 350g', '#C79A67');
      labelTex.anisotropy = maxAniso;
      const labelGeo = new THREE.CylinderGeometry(0.665, 0.665, 0.54, 40, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
      const labelMat = new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.6,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.position.y = 0.49;
      labelMesh.renderOrder = 4;
      rootGroup.add(labelMesh);

      const capGeo = new THREE.CylinderGeometry(0.59, 0.6, 0.24, 48);
      const capMat = new THREE.MeshStandardMaterial({ color: 0x2b1f14, roughness: 0.48, metalness: 0.12 });
      const capMesh = new THREE.Mesh(capGeo, capMat);
      capMesh.position.y = 1.24;
      capMesh.castShadow = true;
      rootGroup.add(capMesh);
      lidPart = capMesh;

      const nutGeo = new THREE.SphereGeometry(0.12, 20, 16);
      const nutMat = new THREE.MeshStandardMaterial({ color: 0x9b6434, roughness: 0.52 });
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + 0.3;
        const nut = new THREE.Mesh(nutGeo, nutMat);
        nut.scale.set(1, 0.88, 1.05);
        nut.position.set(Math.cos(ang) * 0.96, 0.11, Math.sin(ang) * 0.96);
        nut.castShadow = true;
        rootGroup.add(nut);
      }
      addFloatingChocolates(4, 1.08);
      disposables.push(glassGeo, glassMat, spreadGeo, spreadMat, labelTex, labelGeo, labelMat, capGeo, capMat, nutGeo, nutMat);
    } else {
      const baseGeo = new THREE.BoxGeometry(1.55, 0.22, 1.15);
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x2b1f14, roughness: 0.6, metalness: 0.1 });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.y = 0.12;
      baseMesh.castShadow = true;
      rootGroup.add(baseMesh);

      const goldTrayGeo = new THREE.BoxGeometry(1.42, 0.06, 1.02);
      const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xc79a67, metalness: 0.88, roughness: 0.22 });
      const goldTray = new THREE.Mesh(goldTrayGeo, goldMat);
      goldTray.position.y = 0.25;
      rootGroup.add(goldTray);

      const chocMat = new THREE.MeshPhysicalMaterial({
        color: 0x361b10,
        roughness: 0.24,
        metalness: 0.04,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18,
      });
      const sqShape = new THREE.Shape();
      sqShape.moveTo(-0.18, -0.18);
      sqShape.lineTo(0.18, -0.18);
      sqShape.lineTo(0.18, 0.18);
      sqShape.lineTo(-0.18, 0.18);
      sqShape.closePath();
      const sqGeo = new THREE.ExtrudeGeometry(sqShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 3,
      });
      sqGeo.rotateX(-Math.PI / 2);

      const chocGroup = new THREE.Group();
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          const sq = new THREE.Mesh(sqGeo, chocMat);
          sq.position.set((c - 1) * 0.42, 0.3, (r - 0.5) * 0.42);
          sq.castShadow = true;
          chocGroup.add(sq);
        }
      }
      rootGroup.add(chocGroup);
      lidPart = chocGroup;

      const labelTex = createLabelTexture('GRAND CRU 70%', productName.slice(0, 28), '#C79A67', true);
      labelTex.anisotropy = maxAniso;
      const plaqueGeo = new THREE.PlaneGeometry(1.3, 0.18);
      const plaqueMat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.4 });
      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(0, 0.12, 0.58);
      rootGroup.add(plaque);

      addFloatingChocolates(6, 1.05);
      disposables.push(baseGeo, baseMat, goldTrayGeo, goldMat, chocMat, sqGeo, labelTex, plaqueGeo, plaqueMat);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let explodeProgress = 0;
    let smoothCurX = 0;
    let smoothCurY = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const defaultCamPos = new THREE.Vector3(0, 1.5, 4.4);
    const defaultTarget = new THREE.Vector3(0, 0.55, 0);

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      if (st.resetRequested) {
        camera.position.lerp(defaultCamPos, 0.15);
        controls.target.lerp(defaultTarget, 0.15);
        if (camera.position.distanceTo(defaultCamPos) < 0.03) {
          camera.position.copy(defaultCamPos);
          controls.target.copy(defaultTarget);
          st.resetRequested = false;
        }
      }

      if (st.autoRotate && !st.dragging) {
        rootGroup.rotation.y += delta * 0.36;
      }

      // Passive cursor tilt & studio spotlight shimmer
      smoothCurX = THREE.MathUtils.damp(smoothCurX, st.cursorX, 7, delta);
      smoothCurY = THREE.MathUtils.damp(smoothCurY, st.cursorY, 7, delta);
      rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, smoothCurY * 0.16, 7, delta);
      rootGroup.rotation.z = THREE.MathUtils.damp(rootGroup.rotation.z, -smoothCurX * 0.12, 7, delta);

      keyLight.position.x = 3.5 + smoothCurX * 2.2;
      keyLight.position.y = 5.5 - smoothCurY * 1.4;

      const targetExplode = st.exploded ? 1 : 0;
      explodeProgress = THREE.MathUtils.damp(explodeProgress, targetExplode, 6, delta);
      if (lidPart) {
        const baseLidY = modelType === 'honey-jar' ? 1.18 : modelType === 'spread-jar' ? 1.24 : 0;
        lidPart.position.y = baseLidY + explodeProgress * 0.48;
      }
      if (dipperPart) {
        dipperPart.position.y = 1.0 + explodeProgress * 0.28 + (st.dripActive ? Math.sin(elapsed * 1.4) * 0.03 : 0);
      }

      if (dripDrop && dripStrand && st.dripActive) {
        const cycle = (elapsed * 0.55) % 1;
        dripDrop.position.y = 0.48 - cycle * 0.42;
        dripDrop.scale.setScalar(0.75 + Math.sin(cycle * Math.PI) * 0.4);
        dripStrand.scale.y = 0.85 + Math.sin(cycle * Math.PI) * 0.25;
      }

      for (let i = 0; i < floaters.length; i++) {
        const f = floaters[i];
        f.mesh.position.y = f.baseY + Math.sin(elapsed * f.speed + f.phase) * 0.08 + explodeProgress * 0.22;
        f.mesh.rotation.y += delta * 0.5;
      }

      keyLight.color.setHex(st.warmLight ? 0xffe7c2 : 0xf4f7ff);
      keyLight.intensity = st.warmLight ? 2.25 : 1.95;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [modelType, productName, reducedMotion]);

  if (webglFailed || reducedMotion) {
    return (
      <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-[#F2E6D3] border border-[#2A2118]/10 flex items-center justify-center p-6`}>
        <div className="css-3d-card max-w-sm w-full text-center">
          <div className="css-3d-inner rounded-xl overflow-hidden shadow-lg bg-[#FAF4EC] p-3 border border-[#C79A67]/30">
            {fallbackImage ? (
              <img
                src={fallbackImage}
                alt={productName}
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover rounded-lg"
              />
            ) : (
              <div className="w-full aspect-[4/3] rounded-lg bg-gradient-to-br from-[#F2E6D3] to-[#C79A67]/30 flex items-center justify-center">
                <span className="font-serif-display text-2xl text-[#2A2118]">HIVEN 3D Reserve</span>
              </div>
            )}
            <p className="mt-3 text-xs tracking-wider uppercase text-[#5E4E3E]">Interactive 3D Preview</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-gradient-to-b from-[#FAF4EC] via-[#F2E6D3] to-[#E9D8BE] border border-[#2A2118]/12`}>
      {/* Dedicated WebGL mount ref container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top minimal spec caption */}
      <div className="pointer-events-none absolute top-4 left-5 flex items-center gap-3 text-xs text-[#5E4E3E]">
        <span className="font-serif-display text-sm text-[#2A2118] font-medium">{productName}</span>
        <span aria-hidden="true">·</span>
        <span>Move cursor or drag 360°</span>
      </div>

      {allowModelSwitch && onModelSelect && (
        <div className="absolute top-3.5 right-4 z-10 flex items-center gap-1 bg-[#FAF4EC]/95 border border-[#2A2118]/15 rounded-lg p-1 shadow-sm">
          {(
            [
              { id: 'honey-jar', label: 'Honey Jar' },
              { id: 'spread-jar', label: 'Nutella Spread' },
              { id: 'chocolate-bar', label: 'Chocolate' },
            ] as { id: Model3DType; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onModelSelect(tab.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                modelType === tab.id ? 'bg-[#2B1F14] text-[#FAF4EC]' : 'text-[#2A2118] hover:bg-[#F2E6D3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Collapsible Bottom Control Dock (solid/rgba surface — no backdrop-blur over WebGL) */}
      {showControlsDock && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[94%]">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="mb-1.5 px-3 py-1 rounded-full bg-[#2B1F14]/90 text-[#FAF4EC] text-[11px] font-medium flex items-center gap-1 shadow-sm hover:bg-[#2B1F14] cursor-pointer"
          >
            {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
          </button>

          {!dockCollapsed && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF4EC]/95 border border-[#2A2118]/15 shadow-lg">
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  autoRotate ? 'bg-[#2B1F14] text-[#FAF4EC]' : 'text-[#2A2118] hover:bg-[#F2E6D3]'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rotate</span>
              </button>

              {modelType === 'honey-jar' && (
                <button
                  type="button"
                  onClick={() => setDripActive((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    dripActive ? 'bg-[#C79A67] text-[#2A2118]' : 'text-[#2A2118] hover:bg-[#F2E6D3]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Honey Drip</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setExploded((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  exploded ? 'bg-[#2B1F14] text-[#FAF4EC]' : 'text-[#2A2118] hover:bg-[#F2E6D3]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Exploded</span>
              </button>

              <button
                type="button"
                onClick={() => setWarmLight((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  warmLight ? 'bg-[#F2E6D3] text-[#2A2118] border border-[#C79A67]/50' : 'text-[#2A2118] hover:bg-[#F2E6D3]'
                }`}
              >
                <SunMedium className="w-3.5 h-3.5" />
                <span>{warmLight ? 'Golden Hour' : 'Daylight'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stateRef.current.resetRequested = true;
                  setExploded(false);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#5E4E3E] hover:text-[#2A2118] hover:bg-[#F2E6D3] whitespace-nowrap cursor-pointer"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
