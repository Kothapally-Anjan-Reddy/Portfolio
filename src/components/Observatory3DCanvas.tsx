import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface SpatialPoseState {
  yawRad: number;       // 0 -> 3*PI/2 (Wall 1 -> Wall 4)
  windowPush: number;   // 0 (inside center) -> 1 (flown far outside window into Solar System)
  warp: number;         // scroll velocity intensity
}

export interface PointerFieldState {
  nx: number;           // -1..1 normalized pointer X
  ny: number;           // -1..1 normalized pointer Y
  vx: number;           // pointer velocity X
  vy: number;           // pointer velocity Y
  outsidePanel: boolean;
}

interface Observatory3DCanvasProps {
  poseRef: React.MutableRefObject<SpatialPoseState>;
  pointerRef: React.MutableRefObject<PointerFieldState>;
  isSuspended?: boolean;
}

const STAR_VERT = `
uniform float uTime;
uniform vec2 uPointerOffset;
uniform vec2 uStarDrift;
uniform float uWarp;
attribute float aSize;
attribute float aPhase;
attribute float aDepth;
attribute vec3 aColor;
varying vec3 vColor;
varying float vTwinkle;

void main() {
  vColor = aColor;
  vec3 pos = position;

  // Responsive multi-depth star drift when cursor sweeps across open space outside cards
  pos.x += uStarDrift.x * aDepth + uPointerOffset.x * (0.4 + aDepth * 1.1);
  pos.y += uStarDrift.y * aDepth + uPointerOffset.y * (0.4 + aDepth * 1.1);

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  float dist = max(8.0, -mvPosition.z);
  float twinkle = 0.78 + 0.22 * sin(uTime * 1.6 + aPhase);
  vTwinkle = twinkle;
  gl_PointSize = clamp((aSize * (210.0 / dist)) * (1.0 + uWarp * 0.45), 1.0, 9.0);
}
`;

const STAR_FRAG = `
varying vec3 vColor;
varying float vTwinkle;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = length(uv);
  if (d > 0.5) discard;
  float core = smoothstep(0.5, 0.06, d);
  float glow = exp(-d * 6.5) * 0.65;
  float alpha = clamp((core * 0.9 + glow) * vTwinkle, 0.0, 1.0);
  gl_FragColor = vec4(vColor, alpha);
}
`;

const ROOM_HALF = 14;
const ROOM_H = 9.5;
const FLOOR_Y = -ROOM_H * 0.5;
const CEIL_Y = ROOM_H * 0.5;

export function Observatory3DCanvas({
  poseRef,
  pointerRef,
  isSuspended = false,
}: Observatory3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const suspendedRef = useRef(isSuspended);
  const resumeLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    suspendedRef.current = isSuspended;
    if (!isSuspended) {
      resumeLoopRef.current?.();
    }
  }, [isSuspended]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x05060b, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05060b, 0.0068);

    const camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      450
    );
    camera.rotation.order = 'YXZ';

    // Ambient + Solar rim illumination
    const ambientLight = new THREE.AmbientLight(0xb8c6ff, 0.55);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xffdfb0, 3.2, 220, 0.9);
    sunLight.position.set(-72, 12, -26);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
    rimLight.position.set(18, 16, 20);
    scene.add(rimLight);

    // =====================================================
    // ZONE A: 4-WALL ARCHITECTURAL SPACE OBSERVATORY CHAMBER
    // =====================================================
    const chamberGroup = new THREE.Group();
    scene.add(chamberGroup);

    // Subtle glowing floor plane & perspective coordinate grid
    const floorGeo = new THREE.PlaneGeometry(ROOM_HALF * 2, ROOM_HALF * 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x080a11,
      roughness: 0.72,
      metalness: 0.25,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = FLOOR_Y;
    chamberGroup.add(floorMesh);

    const floorGrid = new THREE.GridHelper(ROOM_HALF * 2, 16, 0x38bdf8, 0x1a2033);
    floorGrid.position.y = FLOOR_Y + 0.02;
    const gridMats = Array.isArray(floorGrid.material)
      ? floorGrid.material
      : [floorGrid.material];
    for (const gm of gridMats) {
      gm.transparent = true;
      gm.opacity = 0.28;
    }
    chamberGroup.add(floorGrid);

    // Subtle circular orbital compass inlay on the floor
    const floorRingGeo = new THREE.RingGeometry(5.6, 5.74, 72);
    const floorRingMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.34,
    });
    const floorRing = new THREE.Mesh(floorRingGeo, floorRingMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = FLOOR_Y + 0.03;
    chamberGroup.add(floorRing);

    // Ceiling skylight structural bezel (open center lets outer stars shimmer overhead)
    const ceilFrameGroup = new THREE.Group();
    ceilFrameGroup.position.y = CEIL_Y;
    const barMat = new THREE.MeshStandardMaterial({
      color: 0x0d1019,
      roughness: 0.55,
      metalness: 0.35,
    });
    const accentLineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.32,
    });
    const ceilRingGeo = new THREE.RingGeometry(7.2, 13.8, 48);
    const ceilRingMat = new THREE.MeshBasicMaterial({
      color: 0x090b12,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const ceilRing = new THREE.Mesh(ceilRingGeo, ceilRingMat);
    ceilRing.rotation.x = Math.PI / 2;
    ceilFrameGroup.add(ceilRing);
    chamberGroup.add(ceilFrameGroup);

    // 4 Corner Structural Pilasters (Visible sweeping past as room rotates 90 degrees!)
    const pillarGeo = new THREE.BoxGeometry(0.45, ROOM_H, 0.45);
    const ledGeo = new THREE.BoxGeometry(0.06, ROOM_H - 0.8, 0.06);
    const ledMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
    });

    const corners: [number, number][] = [
      [-ROOM_HALF, -ROOM_HALF],
      [ROOM_HALF, -ROOM_HALF],
      [ROOM_HALF, ROOM_HALF],
      [-ROOM_HALF, ROOM_HALF],
    ];

    for (const [cx, cz] of corners) {
      const pil = new THREE.Mesh(pillarGeo, barMat);
      pil.position.set(cx, 0, cz);
      chamberGroup.add(pil);

      const led = new THREE.Mesh(ledGeo, ledMat);
      const sx = cx > 0 ? -0.22 : 0.22;
      const sz = cz > 0 ? -0.22 : 0.22;
      led.position.set(cx + sx, 0, cz + sz);
      chamberGroup.add(led);
    }

    // Horizontal top & bottom wall cornice perimeter lines
    const buildPerimeterLoop = (y: number) => {
      const pts = [
        new THREE.Vector3(-ROOM_HALF, y, -ROOM_HALF),
        new THREE.Vector3(ROOM_HALF, y, -ROOM_HALF),
        new THREE.Vector3(ROOM_HALF, y, ROOM_HALF),
        new THREE.Vector3(-ROOM_HALF, y, ROOM_HALF),
        new THREE.Vector3(-ROOM_HALF, y, -ROOM_HALF),
      ];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      return new THREE.Line(geo, accentLineMat);
    };
    chamberGroup.add(buildPerimeterLoop(FLOOR_Y + 0.05));
    chamberGroup.add(buildPerimeterLoop(CEIL_Y - 0.05));

    // Translucent dark side panels for Walls 1 (-Z), 2 (+X), 3 (+Z) so edges anchor room depth
    const solidWallMat = new THREE.MeshStandardMaterial({
      color: 0x07080f,
      roughness: 0.8,
      metalness: 0.2,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const wallSpecs: Array<{ pos: [number, number, number]; rotY: number }> = [
      { pos: [0, 0, -ROOM_HALF], rotY: 0 },
      { pos: [ROOM_HALF, 0, 0], rotY: -Math.PI / 2 },
      { pos: [0, 0, ROOM_HALF], rotY: Math.PI },
    ];
    for (const spec of wallSpecs) {
      const wMesh = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_HALF * 2, ROOM_H), solidWallMat);
      wMesh.position.set(...spec.pos);
      wMesh.rotation.y = spec.rotY;
      chamberGroup.add(wMesh);
    }

    // WALL 4 (-X = -14): PANORAMIC OBSERVATORY WINDOW WITH OPEN CENTRAL APERTURE
    const windowWallGroup = new THREE.Group();
    windowWallGroup.position.set(-ROOM_HALF, 0, 0);
    windowWallGroup.rotation.y = Math.PI / 2;

    const winW = 19.6;
    const winH = 6.8;
    const wallSpan = ROOM_HALF * 2;
    const topBarH = (ROOM_H - winH) * 0.5;
    const sideBarW = (wallSpan - winW) * 0.5;

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x090b13,
      roughness: 0.6,
      metalness: 0.35,
    });

    // Top, Bottom, Left, Right framing segments around empty center window hole
    const topSeg = new THREE.Mesh(new THREE.BoxGeometry(wallSpan, topBarH, 0.36), frameMat);
    topSeg.position.set(0, winH * 0.5 + topBarH * 0.5, 0);
    const botSeg = new THREE.Mesh(new THREE.BoxGeometry(wallSpan, topBarH, 0.36), frameMat);
    botSeg.position.set(0, -(winH * 0.5 + topBarH * 0.5), 0);
    const leftSeg = new THREE.Mesh(new THREE.BoxGeometry(sideBarW, winH, 0.36), frameMat);
    leftSeg.position.set(-(winW * 0.5 + sideBarW * 0.5), 0, 0);
    const rightSeg = new THREE.Mesh(new THREE.BoxGeometry(sideBarW, winH, 0.36), frameMat);
    rightSeg.position.set(winW * 0.5 + sideBarW * 0.5, 0, 0);

    windowWallGroup.add(topSeg, botSeg, leftSeg, rightSeg);

    // Subtle ice-cyan architectural perimeter line inside window sill
    const winOutlinePts = [
      new THREE.Vector3(-winW * 0.5, -winH * 0.5, 0.2),
      new THREE.Vector3(winW * 0.5, -winH * 0.5, 0.2),
      new THREE.Vector3(winW * 0.5, winH * 0.5, 0.2),
      new THREE.Vector3(-winW * 0.5, winH * 0.5, 0.2),
      new THREE.Vector3(-winW * 0.5, -winH * 0.5, 0.2),
    ];
    const winOutline = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(winOutlinePts),
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.52 })
    );
    windowWallGroup.add(winOutline);
    chamberGroup.add(windowWallGroup);

    // =====================================================
    // ZONE B: CURSOR-RESPONSIVE STARFIELD & SOLAR SYSTEM OUTSIDE WINDOW (-X)
    // =====================================================
    const starCount = 2400;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const phases = new Float32Array(starCount);
    const depths = new Float32Array(starCount);

    const spectra = [
      new THREE.Color(0xc7d2fe),
      new THREE.Color(0xbae6fd),
      new THREE.Color(0xffffff),
      new THREE.Color(0xfef3c7),
      new THREE.Color(0x93c5fd),
    ];

    for (let i = 0; i < starCount; i++) {
      const r = 34 + Math.random() * 145;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) - 24; // centered nicely around deep space & window
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const col = spectra[Math.floor(Math.random() * spectra.length)];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;

      sizes[i] = 1.2 + Math.pow(Math.random(), 2.6) * 4.5;
      phases[i] = Math.random() * Math.PI * 2;
      depths[i] = 0.2 + Math.random() * 1.4;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    starGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    starGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    starGeo.setAttribute('aDepth', new THREE.BufferAttribute(depths, 1));

    const starUniforms = {
      uTime: { value: 0 },
      uPointerOffset: { value: new THREE.Vector2(0, 0) },
      uStarDrift: { value: new THREE.Vector2(0, 0) },
      uWarp: { value: 0 },
    };

    const starMat = new THREE.ShaderMaterial({
      uniforms: starUniforms,
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // Outer Solar System Assembly positioned directly outside Wall 4 Window (-X axis)
    const solarGroup = new THREE.Group();
    solarGroup.position.set(-64, 0, 0);
    scene.add(solarGroup);

    // Glowing Sun Sphere & Corona Ring
    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(4.2, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    sunMesh.position.set(-14, 4.5, -18);
    solarGroup.add(sunMesh);

    const sunGlowMesh = new THREE.Mesh(
      new THREE.SphereGeometry(6.6, 28, 28),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sunGlowMesh.position.copy(sunMesh.position);
    solarGroup.add(sunGlowMesh);

    // Visible 3D Planets floating cleanly through & beyond the Observatory Window
    const planetDefs = [
      { pos: [14, -1.8, -5.5] as const, radius: 1.5, color: 0x38bdf8 },    // Ocean world visible out window
      { pos: [6, 3.4, 7.2] as const, radius: 1.15, color: 0xfb923c },     // Terracotta inner world
      { pos: [-8, -2.5, 11.5] as const, radius: 2.35, color: 0xfde047, ringed: true }, // Ringed gas giant
      { pos: [-16, 1.8, 3.2] as const, radius: 1.8, color: 0x818cf8 },    // Deep indigo outer giant
      { pos: [20, 2.4, 3.5] as const, radius: 0.85, color: 0x94a3b8 },    // Moon/inner rock close to window
    ];

    const orbitalPlanets: THREE.Mesh[] = [];
    for (const def of planetDefs) {
      const pMesh = new THREE.Mesh(
        new THREE.SphereGeometry(def.radius, 28, 28),
        new THREE.MeshStandardMaterial({
          color: def.color,
          roughness: 0.55,
          metalness: 0.15,
        })
      );
      pMesh.position.set(def.pos[0], def.pos[1], def.pos[2]);
      solarGroup.add(pMesh);
      orbitalPlanets.push(pMesh);

      if (def.ringed) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(def.radius * 1.45, def.radius * 2.25, 48),
          new THREE.MeshBasicMaterial({
            color: 0xe2e8f0,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.6,
          })
        );
        ring.rotation.x = Math.PI * 0.42;
        ring.rotation.y = 0.28;
        pMesh.add(ring);
      }
    }

    // Smooth interpolated local states
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let starDriftX = 0;
    let starDriftY = 0;
    let rafId = 0;
    let lastNow = performance.now();
    const t0 = lastNow;

    const handleResize = () => {
      camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    };

    const tick = (now: number) => {
      if (document.hidden || suspendedRef.current) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      const elapsed = (now - t0) * 0.001;

      const pose = poseRef.current;
      const ptr = pointerRef.current;

      // Subtle camera parallax tilt & continuous star movement across pointer when outside slides
      smoothPtrX += (ptr.nx - smoothPtrX) * 0.08;
      smoothPtrY += (ptr.ny - smoothPtrY) * 0.08;

      if (ptr.outsidePanel) {
        starDriftX += ptr.vx * 18.0 * dt;
        starDriftY -= ptr.vy * 18.0 * dt;
      }
      // Keep drift subtly oscillating so stars glide gracefully across open sky
      starDriftX = Math.max(-16, Math.min(16, starDriftX * 0.992));
      starDriftY = Math.max(-12, Math.min(12, starDriftY * 0.992));

      starUniforms.uTime.value = elapsed;
      starUniforms.uPointerOffset.value.set(-smoothPtrX * 2.8, smoothPtrY * 2.1);
      starUniforms.uStarDrift.value.set(starDriftX, starDriftY);
      starUniforms.uWarp.value = pose.warp + pose.windowPush * 0.9;

      // Camera starts at room center (0,0,0), turns right (0 -> -3*PI/2), then pushes straight through Wall 4 Window along -X!
      const breachDistance = pose.windowPush * 38.0;
      camera.position.set(-breachDistance, -smoothPtrY * 0.25, 0);
      camera.rotation.y = -pose.yawRad - smoothPtrX * 0.032;
      camera.rotation.x = smoothPtrY * 0.024;

      const targetFov = 58 + Math.sin(pose.windowPush * Math.PI) * 11;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      // Gently spin outer planets visible outside the window
      for (let i = 0; i < orbitalPlanets.length; i++) {
        orbitalPlanets[i].rotation.y += dt * (0.14 + i * 0.03);
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!document.hidden && !suspendedRef.current && rafId === 0) {
        lastNow = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };
    resumeLoopRef.current = startLoop;

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };

    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    startLoop();

    return () => {
      resumeLoopRef.current = null;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [poseRef, pointerRef]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#05060B]"
      aria-hidden="true"
    />
  );
}
