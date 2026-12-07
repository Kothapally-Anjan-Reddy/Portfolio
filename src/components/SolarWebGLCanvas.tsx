import { useEffect, useRef, useState } from 'react';
import { SOLAR_MILESTONES, type PlanetId, type SolarMilestone } from '../data/portfolioData';

export interface CameraPose {
  x: number;
  y: number;
  z: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  roll: number;
  fovBoost: number;
}

export interface ProjectedHitPlanet {
  milestone: SolarMilestone;
  screenX: number;
  screenY: number;
  screenR: number;
  dz: number;
}

interface SolarWebGLCanvasProps {
  camPoseRef: React.MutableRefObject<CameraPose>;
  velocityRef: React.MutableRefObject<number>;
  pointerTiltRef: React.MutableRefObject<{ x: number; y: number }>;
  dockedId: PlanetId | null;
  hoveredId: PlanetId | null;
  projectedHitsRef: React.MutableRefObject<ProjectedHitPlanet[]>;
  onPointerMoveCanvas: (e: React.PointerEvent<HTMLCanvasElement>) => void;
  onClickCanvas: (e: React.MouseEvent<HTMLCanvasElement>) => void;
  cursorPointer: boolean;
  theme: 'dark' | 'light';
}

const PLANET_TYPE_MAP: Record<PlanetId, number> = {
  mercury: 0,
  venus: 1,
  earth: 2,
  mars: 3,
  jupiter: 4,
  saturn: 5,
  uranus: 6,
  neptune: 7,
  pluto: 8,
};

// Sun world position illuminating the stretched orbital chain from behind/left of Mercury
const WORLD_SUN = { x: -780, y: -95, z: -60 };

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

function computeCameraBasis(
  pose: CameraPose,
  tiltX: number,
  tiltY: number
): {
  right: [number, number, number];
  up: [number, number, number];
  fwd: [number, number, number];
} {
  let fwd = normalize3(pose.lookX - pose.x, pose.lookY - pose.y, pose.lookZ - pose.z);
  const sinR = Math.sin(pose.roll);
  const cosR = Math.cos(pose.roll);
  const worldUp: [number, number, number] = [sinR, cosR, 0];

  // right = normalize(worldUp x fwd)
  let rx = worldUp[1] * fwd[2] - worldUp[2] * fwd[1];
  let ry = worldUp[2] * fwd[0] - worldUp[0] * fwd[2];
  let rz = worldUp[0] * fwd[1] - worldUp[1] * fwd[0];
  let right = normalize3(rx, ry, rz);

  // up = fwd x right
  let ux = fwd[1] * right[2] - fwd[2] * right[1];
  let uy = fwd[2] * right[0] - fwd[0] * right[2];
  let uz = fwd[0] * right[1] - fwd[1] * right[0];
  let up = normalize3(ux, uy, uz);

  // Apply gentle cockpit pointer look without breaking orthonormality
  if (tiltX !== 0 || tiltY !== 0) {
    fwd = normalize3(
      fwd[0] + right[0] * tiltX + up[0] * tiltY,
      fwd[1] + right[1] * tiltX + up[1] * tiltY,
      fwd[2] + right[2] * tiltX + up[2] * tiltY
    );
    rx = up[1] * fwd[2] - up[2] * fwd[1];
    ry = up[2] * fwd[0] - up[0] * fwd[2];
    rz = up[0] * fwd[1] - up[1] * fwd[0];
    right = normalize3(rx, ry, rz);
    ux = fwd[1] * right[2] - fwd[2] * right[1];
    uy = fwd[2] * right[0] - fwd[0] * right[2];
    uz = fwd[0] * right[1] - fwd[1] * right[0];
    up = normalize3(ux, uy, uz);
  }

  return { right, up, fwd };
}

const BG_VERT = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// 3D rotated deep-space skybox with natural Milky Way dust, irrational star shells & physical solar glow
const BG_FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;

uniform vec2 uRes;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform vec3 uCamFwd;
uniform vec3 uSunDir;
uniform float uFocalNorm;
uniform float uTime;
uniform float uSpeed;
uniform float uLightMode;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise2(p);
    p = p * 2.05 + vec2(3.1, 7.4);
    a *= 0.5;
  }
  return v;
}

vec3 starLayer(vec2 coord, float densityThreshold, float speedStreak, vec2 radialDir, float time, float seed) {
  vec2 id = floor(coord);
  vec2 gv = fract(coord) - 0.5;
  float h = hash21(id + seed);
  if (h < densityThreshold) return vec3(0.0);

  vec2 jitter = (vec2(hash21(id + seed + 11.3), hash21(id + seed + 27.9)) - 0.5) * 0.80;
  vec2 p = gv - jitter;

  float along = dot(p, radialDir);
  float perp = length(p - radialDir * along);
  float streakFactor = 1.0 + speedStreak;
  float d = length(vec2(perp, along / streakFactor));

  float mag = pow(hash21(id + seed + 41.7), 4.2);
  float coreSize = mix(0.011, 0.038, mag);
  float core = smoothstep(coreSize, coreSize * 0.14, d);

  float glow = exp(-d * mix(46.0, 18.0, mag)) * (0.22 + 0.52 * mag);
  float flare = 0.0;
  if (mag > 0.78 && speedStreak < 0.22) {
    float fx = exp(-abs(p.y) * 105.0) * exp(-abs(p.x) * 16.0);
    float fy = exp(-abs(p.x) * 105.0) * exp(-abs(p.y) * 16.0);
    flare = (fx + fy) * 0.36 * mag;
  }

  float twinkle = 0.85 + 0.15 * sin(time * (1.1 + h * 2.3) + h * 60.0);
  float intensity = (core * 1.12 + glow + flare) * twinkle;

  float spec = hash21(id + seed + 88.2);
  vec3 tint = spec > 0.78
    ? vec3(0.74, 0.87, 1.0)
    : (spec > 0.25 ? vec3(0.97, 0.98, 1.0) : vec3(1.0, 0.89, 0.72));

  return tint * intensity;
}

void main() {
  vec2 pxOffset = (gl_FragCoord.xy - 0.5 * uRes) / (uRes.y * uFocalNorm);
  vec3 viewDir = normalize(uCamFwd + pxOffset.x * uCamRight + pxOffset.y * uCamUp);

  // Continuous forward-hemisphere celestial sphere coords
  float lon = atan(viewDir.x, max(viewDir.z, -0.35));
  float lat = asin(clamp(viewDir.y, -0.985, 0.985));
  vec2 skyCoord = vec2(lon, lat);

  vec2 radialDir = normalize(pxOffset + vec2(0.0001));
  float speedWarp = clamp(abs(uSpeed) * 0.085, 0.0, 3.0);

  // Astronomical void vs bright Daytime Sun Observatory gradient
  vec3 nightVoid = vec3(0.011, 0.012, 0.018);
  vec3 dayZenith = vec3(0.75, 0.87, 0.99);
  vec3 dayHorizon = vec3(0.95, 0.97, 1.0);
  float horizonMix = clamp(1.0 - abs(viewDir.y) * 1.15, 0.0, 1.0);
  vec3 col = mix(nightVoid, mix(dayZenith, dayHorizon, horizonMix * 0.72), uLightMode);

  if (uLightMode < 0.5) {
    // 3D Milky Way dust lane & cool indigo star clouds
    float galPlane = (lat - lon * 0.44 + 0.14);
    float bandProfile = exp(-galPlane * galPlane * 7.8);
    float dust = fbm2(skyCoord * 3.8 + vec2(1.4, 2.7));
    float darkRift = smoothstep(0.42, 0.68, fbm2(skyCoord * 6.9 + 5.1));
    vec3 milkyCol = mix(vec3(0.018, 0.024, 0.048), vec3(0.045, 0.056, 0.115), dust);
    col += milkyCol * bandProfile * (0.45 + 0.55 * dust) * (1.0 - 0.52 * darkRift);
  } else {
    // High-altitude sunlit atmospheric scatter wisps
    float wisps = fbm2(skyCoord * 2.4 + vec2(uTime * 0.008, 1.9));
    col += vec3(0.04, 0.05, 0.06) * smoothstep(0.42, 0.78, wisps);
  }

  // True 3D Sun photosphere & coronal flare glow when viewing toward the inner solar quadrant
  float sunCos = dot(viewDir, normalize(uSunDir));
  float sunAng = acos(clamp(sunCos, -1.0, 1.0));
  if (sunAng < mix(0.75, 1.15, uLightMode)) {
    float coronaWide = exp(-sunAng * mix(7.5, 3.8, uLightMode)) * mix(0.42, 0.24, uLightMode);
    float coronaInner = exp(-sunAng * 24.0) * mix(0.85, 0.42, uLightMode);
    float photosphere = smoothstep(0.026, 0.007, sunAng) * mix(1.45, 0.95, uLightMode);
    col += vec3(1.0, 0.72, 0.28) * coronaWide;
    col += vec3(1.0, 0.88, 0.62) * coronaInner;
    col += vec3(1.0, 0.98, 0.92) * photosphere;
  }

  // Four irrational-angle spherical skybox star shells (dimmed in daylight except brightest markers)
  mat2 r1 = mat2(0.9089, -0.4169, 0.4169, 0.9089);
  mat2 r2 = mat2(0.3717, -0.9284, 0.9284, 0.3717);
  mat2 r3 = mat2(-0.7165, -0.6976, 0.6976, -0.7165);
  mat2 r4 = mat2(0.6448, 0.7643, -0.7643, 0.6448);

  float starAtten = mix(1.0, 0.08, uLightMode);
  col += starLayer((r1 * skyCoord) * 112.0, 0.81, speedWarp * 0.15, r1 * radialDir, uTime, 1.3) * vec3(0.60, 0.65, 0.75) * starAtten;
  col += starLayer((r2 * skyCoord) * 62.0,  0.86, speedWarp * 0.45, r2 * radialDir, uTime, 19.7) * vec3(0.84, 0.88, 0.95) * starAtten;
  col += starLayer((r3 * skyCoord) * 32.0,  0.91, speedWarp * 0.92, r3 * radialDir, uTime, 53.1) * vec3(1.04, 1.01, 0.96) * (starAtten * 1.4);
  col += starLayer((r4 * skyCoord) * 17.0,  0.945, speedWarp * 1.40, r4 * radialDir, uTime, 97.4) * vec3(1.12, 1.16, 1.24) * mix(1.0, 0.24, uLightMode);

  col = mix(col / (1.0 + col * 0.18), min(col, vec3(0.995)), uLightMode);
  fragColor = vec4(col, 1.0);
}
`;

const PLANET_VERT = `#version 300 es
in vec2 aQuad;
uniform vec2 uCenter;
uniform float uQuadRadius;
uniform vec2 uRes;
out vec2 vOffsetPx;

void main() {
  vOffsetPx = aQuad * uQuadRadius;
  vec2 pxPos = uCenter + vOffsetPx;
  vec2 ndc = (pxPos / uRes) * 2.0 - 1.0;
  ndc.y = -ndc.y;
  gl_Position = vec4(ndc, 0.0, 1.0);
}
`;

// Photorealistic GPU 3D ray-traced spherical planets with surface bump mapping, night-side city lights & world Sun lighting
const PLANET_FRAG = `#version 300 es
precision highp float;
in vec2 vOffsetPx;
out vec4 fragColor;

uniform vec3 uCamRel;
uniform vec3 uLightDir;
uniform vec3 uRingN;
uniform float uRad;
uniform float uFocal;
uniform int uType;
uniform float uTime;
uniform float uHovered;
uniform float uLightMode;

float hash3(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i + vec3(0.0,0.0,0.0)), hash3(i + vec3(1.0,0.0,0.0)), f.x),
        mix(hash3(i + vec3(0.0,1.0,0.0)), hash3(i + vec3(1.0,1.0,0.0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0.0,0.0,1.0)), hash3(i + vec3(1.0,0.0,1.0)), f.x),
        mix(hash3(i + vec3(0.0,1.0,1.0)), hash3(i + vec3(1.0,1.0,1.0)), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise3(p);
    p = p * 2.07 + vec3(1.7, 9.2, 4.3);
    a *= 0.5;
  }
  return v;
}

vec3 rotY(vec3 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

void evaluateSurface(
  int pType,
  vec3 n,
  out vec3 albedo,
  out float heightVal,
  out float specMask,
  out vec3 atmosCol,
  out float nightGlow
) {
  specMask = 0.0;
  heightVal = 0.0;
  nightGlow = 0.0;
  atmosCol = vec3(0.45, 0.65, 0.95);
  vec3 sn = rotY(n, uTime * (pType == 4 ? 0.14 : 0.055));

  if (pType == 0) {
    float baseTex = fbm(sn * 5.0);
    float c1 = abs(noise3(sn * 11.0) - 0.5);
    float c2 = abs(noise3(sn * 23.0 + 4.1) - 0.5);
    float craterRim = smoothstep(0.14, 0.05, c1) * 0.45 + smoothstep(0.12, 0.04, c2) * 0.25;
    heightVal = baseTex * 0.65 - craterRim * 0.8;
    atmosCol = vec3(0.62, 0.67, 0.75);
    albedo = mix(vec3(0.24, 0.26, 0.30), vec3(0.76, 0.77, 0.79), clamp(baseTex * 0.85 + craterRim * 0.4, 0.0, 1.0));
    return;
  }
  if (pType == 1) {
    float warp = fbm(sn * 3.5);
    float swirl = fbm(vec3(sn.x * 2.6 + warp * 1.4, sn.y * 5.8, sn.z * 2.6));
    heightVal = swirl * 0.25;
    atmosCol = vec3(1.0, 0.82, 0.44);
    albedo = mix(vec3(0.62, 0.37, 0.12), vec3(0.99, 0.91, 0.68), swirl);
    return;
  }
  if (pType == 2) {
    float landNoise = fbm(sn * 3.2 + vec3(0.4, -0.3, 1.1));
    float isLand = smoothstep(0.485, 0.525, landNoise);
    float mtn = fbm(sn * 12.0) * isLand;

    vec3 shallowSea = vec3(0.05, 0.45, 0.78);
    vec3 deepSea = vec3(0.02, 0.11, 0.38);
    vec3 ocean = mix(deepSea, shallowSea, smoothstep(0.35, 0.49, landNoise));

    vec3 lush = mix(vec3(0.09, 0.42, 0.18), vec3(0.36, 0.48, 0.22), fbm(sn * 8.0));
    vec3 desert = vec3(0.72, 0.60, 0.38);
    float arid = smoothstep(0.1, 0.55, 1.0 - abs(sn.y) * 1.8) * smoothstep(0.55, 0.75, fbm(sn * 4.5 + 3.0));
    vec3 land = mix(lush, desert, arid * 0.65);

    vec3 base = mix(ocean, land, isLand);
    float ice = smoothstep(0.76, 0.90, abs(n.y) + (landNoise - 0.5) * 0.1);
    base = mix(base, vec3(0.95, 0.98, 1.0), ice);

    vec3 cloudN = rotY(n, uTime * 0.095);
    float cloudFbm = fbm(cloudN * 4.8 + vec3(fbm(cloudN * 2.4), 2.1, 0.7));
    float clouds = smoothstep(0.50, 0.74, cloudFbm);
    base = mix(base, vec3(0.99, 0.995, 1.0), clouds * 0.84);

    float cityClusters = smoothstep(0.68, 0.84, noise3(sn * 26.0)) * smoothstep(0.58, 0.78, noise3(sn * 10.0));
    nightGlow = cityClusters * isLand * (1.0 - ice) * (1.0 - clouds * 0.85);

    heightVal = isLand * (0.35 + mtn * 0.65) + clouds * 0.25;
    specMask = (1.0 - isLand) * (1.0 - clouds * 0.9) * 0.92;
    atmosCol = vec3(0.22, 0.74, 1.0);
    albedo = base;
    return;
  }
  if (pType == 3) {
    float terrain = fbm(sn * 4.8);
    float canyon = smoothstep(0.18, 0.02, abs(noise3(sn * 7.5 + 1.2) - 0.5));
    heightVal = terrain * 0.7 - canyon * 0.75;
    vec3 darkBasalt = vec3(0.29, 0.10, 0.05);
    vec3 brightDust = vec3(0.90, 0.42, 0.18);
    vec3 marsCol = mix(darkBasalt, brightDust, terrain);
    marsCol = mix(marsCol, vec3(0.22, 0.08, 0.04), canyon * 0.5);
    float polar = smoothstep(0.83, 0.93, abs(n.y) + (terrain - 0.5) * 0.08);
    atmosCol = vec3(0.96, 0.52, 0.28);
    albedo = mix(marsCol, vec3(0.97, 0.96, 0.95), polar);
    return;
  }
  if (pType == 4) {
    float eddy = fbm(sn * 5.6 + vec3(fbm(sn * 3.0) * 0.8));
    float lat = sn.y + (eddy - 0.5) * 0.22;
    float belt1 = sin(lat * 21.0) * 0.5 + 0.5;
    float belt2 = sin(lat * 48.0 + eddy * 4.0) * 0.5 + 0.5;
    vec3 cream = vec3(0.96, 0.88, 0.76);
    vec3 ochre = vec3(0.76, 0.45, 0.23);
    vec3 rust = vec3(0.45, 0.21, 0.10);
    vec3 col = mix(ochre, cream, belt1);
    col = mix(col, rust, belt2 * 0.36);

    vec3 spotCenter = normalize(vec3(0.32, -0.32, -0.89));
    vec3 dSpot = (sn - spotCenter) * vec3(1.0, 1.85, 1.0);
    float spotDist = length(dSpot);
    float spot = smoothstep(0.25, 0.06, spotDist);
    float spotSwirl = sin(spotDist * 38.0 + eddy * 3.0) * 0.5 + 0.5;
    vec3 spotCol = mix(vec3(0.76, 0.18, 0.10), vec3(0.95, 0.46, 0.24), spotSwirl);
    col = mix(col, spotCol, spot * 0.92);

    heightVal = eddy * 0.15;
    atmosCol = vec3(0.96, 0.76, 0.48);
    albedo = col;
    return;
  }
  if (pType == 5) {
    float eddy = fbm(sn * 4.2) * 0.08;
    float lat = sn.y + eddy;
    float band = sin(lat * 20.0) * 0.5 + 0.5;
    float bandFine = sin(lat * 44.0) * 0.5 + 0.5;
    heightVal = band * 0.08;
    atmosCol = vec3(0.98, 0.90, 0.60);
    vec3 col = mix(vec3(0.70, 0.56, 0.31), vec3(0.98, 0.91, 0.68), band * 0.78 + 0.14);
    albedo = mix(col, vec3(0.58, 0.45, 0.24), bandFine * 0.14);
    return;
  }
  if (pType == 6) {
    float band = smoothstep(-0.7, 0.8, sn.y) * 0.22 + fbm(sn * 3.2) * 0.1;
    atmosCol = vec3(0.45, 0.94, 0.99);
    albedo = mix(vec3(0.20, 0.72, 0.84), vec3(0.82, 0.98, 1.0), band + 0.34);
    return;
  }
  if (pType == 7) {
    float storm = fbm(vec3(sn.x * 3.6, sn.y * 8.6, sn.z * 3.6));
    float streak = smoothstep(0.66, 0.82, storm);
    vec3 darkSpot = vec3(-0.22, -0.18, -0.95);
    float vortex = smoothstep(0.24, 0.08, length((sn - darkSpot) * vec3(1.0, 1.6, 1.0)));
    atmosCol = vec3(0.30, 0.58, 1.0);
    vec3 deepBlue = mix(vec3(0.06, 0.20, 0.66), vec3(0.24, 0.50, 0.98), fbm(sn * 4.2));
    deepBlue = mix(deepBlue, vec3(0.03, 0.08, 0.35), vortex * 0.7);
    albedo = mix(deepBlue, vec3(0.88, 0.95, 1.0), streak * 0.72);
    return;
  }
  float iceTex = fbm(sn * 4.8);
  heightVal = iceTex * 0.45;
  vec3 heartCenter = normalize(vec3(0.16, -0.04, -0.98));
  float heart = smoothstep(0.42, 0.16, length(sn - heartCenter));
  atmosCol = vec3(0.75, 0.79, 0.84);
  albedo = mix(vec3(0.42, 0.36, 0.33), vec3(0.94, 0.92, 0.89), iceTex * 0.5 + heart * 0.68);
}

void main() {
  vec2 camCenterScreen = vec2(uCamRel.x, uCamRel.y) * (uFocal / uCamRel.z);
  vec2 rayXY = (camCenterScreen + vOffsetPx) / uFocal;
  vec3 rd = normalize(vec3(rayXY.x, -rayXY.y, 1.0));
  vec3 C = vec3(uCamRel.x, -uCamRel.y, uCamRel.z);

  vec3 lightDir = normalize(uLightDir);
  float screenR = uRad * (uFocal / uCamRel.z);

  vec3 oc = -C;
  float b = dot(oc, rd);
  float c = dot(oc, oc) - uRad * uRad;
  float h = b * b - c;

  float tSphere = 1e9;
  float sphereAlpha = 0.0;
  vec3 sphereCol = vec3(0.0);
  vec3 atmosTint = vec3(0.3, 0.7, 1.0);

  if (h >= 0.0) {
    float t = -b - sqrt(h);
    if (t > 0.0) {
      tSphere = t;
      float pxEdge = max(0.001, (uRad / max(screenR, 1.0)) * 2.2);
      sphereAlpha = smoothstep(0.0, pxEdge, sqrt(h) / max(uRad, 1.0) * 3.0);

      vec3 P = t * rd;
      vec3 N = normalize(P - C);

      vec3 albedo;
      float heightC, specMask, nightGlow;
      evaluateSurface(uType, N, albedo, heightC, specMask, atmosTint, nightGlow);

      vec3 bumpedN = N;
      if (screenR > 48.0 && (uType == 0 || uType == 2 || uType == 3 || uType == 8)) {
        float eps = 0.015;
        vec3 dummyCol, dummyAtmos;
        float hX, hY, dS, dN;
        evaluateSurface(uType, normalize(N + vec3(eps, 0.0, 0.0)), dummyCol, hX, dS, dummyAtmos, dN);
        evaluateSurface(uType, normalize(N + vec3(0.0, eps, 0.0)), dummyCol, hY, dS, dummyAtmos, dN);
        vec3 grad = vec3(hX - heightC, hY - heightC, 0.0) * 1.35;
        bumpedN = normalize(N - grad);
      }

      float ndotl = dot(bumpedN, lightDir);
      float macroNdotL = dot(N, lightDir);
      float diff = smoothstep(-0.18, 0.90, ndotl);

      float ringShadowOnBody = 1.0;
      if (uType == 5) {
        vec3 ringN = normalize(uRingN);
        float denomL = dot(lightDir, ringN);
        if (abs(denomL) > 0.001) {
          float tl = -dot(P - C, ringN) / denomL;
          if (tl > 0.0) {
            vec3 hitR = (P - C) + tl * lightDir;
            float dr = length(hitR) / uRad;
            if (dr > 1.24 && dr < 2.28) {
              float cassini = smoothstep(0.03, 0.08, abs(dr - 1.84));
              ringShadowOnBody = mix(1.0, 0.34, cassini * 0.72);
            }
          }
        }
      }

      vec3 V = -rd;
      vec3 H = normalize(lightDir + V);
      float spec = pow(max(dot(bumpedN, H), 0.0), 48.0) * specMask;
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);

      vec3 ambient = mix(albedo * 0.10, mix(albedo * 0.34, vec3(0.76, 0.85, 0.96) * albedo, 0.38), uLightMode);
      vec3 lit = albedo * diff * ringShadowOnBody * mix(1.22, 1.10, uLightMode) + vec3(1.0, 0.96, 0.88) * spec * 0.92;
      vec3 rim = atmosTint * fresnel * (mix(0.24, 0.35, uLightMode) + 0.60 * max(macroNdotL + 0.38, 0.0));
      vec3 cityLights = vec3(1.0, 0.78, 0.38) * nightGlow * smoothstep(0.06, -0.32, macroNdotL) * mix(1.50, 0.35, uLightMode);

      sphereCol = ambient + lit + rim + cityLights;
    }
  }

  // Ray-Ring intersection for Saturn (5) & Uranus (6)
  float tRing = 1e9;
  bool hitRing = false;
  vec4 ringCol = vec4(0.0);

  if (uType == 5 || uType == 6) {
    vec3 ringN = normalize(uRingN);
    float denom = dot(rd, ringN);
    if (abs(denom) > 0.001) {
      float tr = dot(C, ringN) / denom;
      if (tr > 0.0) {
        vec3 Pr = tr * rd;
        float distR = length(Pr - C) / uRad;
        float innerR = uType == 5 ? 1.24 : 1.38;
        float outerR = uType == 5 ? 2.30 : 1.72;
        if (distR > innerR && distR < outerR) {
          hitRing = true;
          tRing = tr;

          float fineRing = sin(distR * 95.0) * 0.25 + sin(distR * 36.0) * 0.35 + 0.4;
          float cassini = uType == 5 ? smoothstep(0.025, 0.065, abs(distR - 1.84)) : 1.0;
          float encke = uType == 5 ? smoothstep(0.012, 0.032, abs(distR - 2.15)) : 1.0;
          float cRingFade = uType == 5 ? smoothstep(1.24, 1.48, distR) * 0.55 + 0.45 : 1.0;
          float edgeFade = smoothstep(innerR, innerR + 0.05, distR) * smoothstep(outerR, outerR - 0.06, distR);

          float alpha = (uType == 5 ? (0.48 + 0.42 * fineRing) * cRingFade : 0.36) * cassini * encke * edgeFade;

          vec3 ocShadow = Pr - C;
          float bs = dot(ocShadow, lightDir);
          float cs = dot(ocShadow, ocShadow) - uRad * uRad;
          float hs = bs * bs - cs;
          float ringShadow = (hs > 0.0 && bs < 0.0) ? 0.16 : 1.0;
          float sunFace = mix(0.65, 1.15, abs(dot(lightDir, ringN)));

          vec3 baseR = uType == 5
            ? mix(vec3(0.70, 0.60, 0.42), vec3(0.99, 0.94, 0.78), fineRing)
            : vec3(0.64, 0.93, 0.99);
          ringCol = vec4(baseR * ringShadow * sunFace, alpha);
        }
      }
    }
  }

  float pxDist = length(vOffsetPx);
  float halo = 0.0;
  if (screenR > 2.0) {
    float dNorm = pxDist / screenR;
    halo = exp(-max(dNorm - 0.97, 0.0) * 4.8) * 0.36;
    if (uHovered > 0.5) {
      float ringHighlight = smoothstep(0.055, 0.0, abs(dNorm - 1.16));
      halo += ringHighlight * 0.48;
      atmosTint = mix(atmosTint, mix(vec3(0.28, 0.80, 1.0), vec3(0.31, 0.27, 0.90), uLightMode), 0.78);
    }
  }

  vec3 finalRgb = vec3(0.0);
  float finalAlpha = 0.0;

  if (sphereAlpha > 0.01 && (!hitRing || tSphere < tRing)) {
    vec3 bgHalo = hitRing ? ringCol.rgb : atmosTint * halo;
    finalRgb = mix(bgHalo, sphereCol, sphereAlpha);
    finalAlpha = max(sphereAlpha, hitRing ? ringCol.a : halo);
  } else if (hitRing && sphereAlpha <= 0.01) {
    finalRgb = ringCol.rgb + atmosTint * halo * 0.25;
    finalAlpha = max(ringCol.a, halo * 0.4);
  } else if (hitRing && sphereAlpha > 0.01 && tRing < tSphere) {
    finalRgb = mix(sphereCol, ringCol.rgb, ringCol.a);
    finalAlpha = max(sphereAlpha, ringCol.a);
  } else if (halo > 0.01) {
    finalRgb = atmosTint;
    finalAlpha = halo;
  } else {
    discard;
  }

  fragColor = vec4(finalRgb, finalAlpha);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const v = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const f = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!v || !f) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.deleteProgram(p);
    return null;
  }
  return p;
}

export function SolarWebGLCanvas({
  camPoseRef,
  velocityRef,
  pointerTiltRef,
  dockedId,
  hoveredId,
  projectedHitsRef,
  onPointerMoveCanvas,
  onClickCanvas,
  cursorPointer,
  theme,
}: SolarWebGLCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dockedRef = useRef<PlanetId | null>(dockedId);
  const hoveredRef = useRef<PlanetId | null>(hoveredId);
  const themeRef = useRef<'dark' | 'light'>(theme);
  const [useFallback2D, setUseFallback2D] = useState(false);

  useEffect(() => {
    dockedRef.current = dockedId;
  }, [dockedId]);

  useEffect(() => {
    hoveredRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    if (useFallback2D) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
    if (!gl) {
      setUseFallback2D(true);
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setUseFallback2D(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const bgProg = createProgram(gl, BG_VERT, BG_FRAG);
    const planetProg = createProgram(gl, PLANET_VERT, PLANET_FRAG);
    if (!bgProg || !planetProg) {
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      setUseFallback2D(true);
      return;
    }

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const bgVao = gl.createVertexArray();
    gl.bindVertexArray(bgVao);
    const bgPosLoc = gl.getAttribLocation(bgProg, 'aPos');
    if (bgPosLoc >= 0) {
      gl.enableVertexAttribArray(bgPosLoc);
      gl.vertexAttribPointer(bgPosLoc, 2, gl.FLOAT, false, 0, 0);
    }

    const pVao = gl.createVertexArray();
    gl.bindVertexArray(pVao);
    const pQuadLoc = gl.getAttribLocation(planetProg, 'aQuad');
    if (pQuadLoc >= 0) {
      gl.enableVertexAttribArray(pQuadLoc);
      gl.vertexAttribPointer(pQuadLoc, 2, gl.FLOAT, false, 0, 0);
    }

    const bgLocs = {
      res: gl.getUniformLocation(bgProg, 'uRes'),
      camRight: gl.getUniformLocation(bgProg, 'uCamRight'),
      camUp: gl.getUniformLocation(bgProg, 'uCamUp'),
      camFwd: gl.getUniformLocation(bgProg, 'uCamFwd'),
      sunDir: gl.getUniformLocation(bgProg, 'uSunDir'),
      focalNorm: gl.getUniformLocation(bgProg, 'uFocalNorm'),
      time: gl.getUniformLocation(bgProg, 'uTime'),
      speed: gl.getUniformLocation(bgProg, 'uSpeed'),
      lightMode: gl.getUniformLocation(bgProg, 'uLightMode'),
    };
    const pLocs = {
      center: gl.getUniformLocation(planetProg, 'uCenter'),
      quadRadius: gl.getUniformLocation(planetProg, 'uQuadRadius'),
      res: gl.getUniformLocation(planetProg, 'uRes'),
      camRel: gl.getUniformLocation(planetProg, 'uCamRel'),
      lightDir: gl.getUniformLocation(planetProg, 'uLightDir'),
      ringN: gl.getUniformLocation(planetProg, 'uRingN'),
      rad: gl.getUniformLocation(planetProg, 'uRad'),
      focal: gl.getUniformLocation(planetProg, 'uFocal'),
      type: gl.getUniformLocation(planetProg, 'uType'),
      time: gl.getUniformLocation(planetProg, 'uTime'),
      hovered: gl.getUniformLocation(planetProg, 'uHovered'),
      lightMode: gl.getUniformLocation(planetProg, 'uLightMode'),
    };

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    let frameId = 0;
    const startTime = performance.now();

    const draw = (now: number) => {
      if (document.hidden) {
        frameId = 0;
        return;
      }
      const time = (now - startTime) * 0.001;
      const isMobile = width < 640;
      const pose = camPoseRef.current;

      const { right, up, fwd } = computeCameraBasis(
        pose,
        pointerTiltRef.current.x,
        pointerTiltRef.current.y
      );

      const focalBase = Math.min(width, height) * (isMobile ? 0.74 : 0.92);
      const focal = focalBase * Math.max(0.78, 1.0 - pose.fovBoost * 0.09);
      const focalNorm = focal / Math.max(height, 1);

      const sunDirWorld = normalize3(
        WORLD_SUN.x - pose.x,
        WORLD_SUN.y - pose.y,
        WORLD_SUN.z - pose.z
      );

      gl.disable(gl.BLEND);
      gl.useProgram(bgProg);
      gl.bindVertexArray(bgVao);
      gl.uniform2f(bgLocs.res, canvas.width, canvas.height);
      gl.uniform3f(bgLocs.camRight, right[0], right[1], right[2]);
      gl.uniform3f(bgLocs.camUp, up[0], up[1], up[2]);
      gl.uniform3f(bgLocs.camFwd, fwd[0], fwd[1], fwd[2]);
      gl.uniform3f(bgLocs.sunDir, sunDirWorld[0], sunDirWorld[1], sunDirWorld[2]);
      gl.uniform1f(bgLocs.focalNorm, focalNorm);
      gl.uniform1f(bgLocs.time, time);
      gl.uniform1f(bgLocs.speed, velocityRef.current);
      gl.uniform1f(bgLocs.lightMode, themeRef.current === 'light' ? 1.0 : 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      const cxCenter = width * 0.5;
      const cyCenter = height * 0.5;

      const visible: ProjectedHitPlanet[] = [];
      const localCoords = new Map<PlanetId, { cx: number; cy: number; cz: number }>();

      for (let i = 0; i < SOLAR_MILESTONES.length; i++) {
        const m = SOLAR_MILESTONES[i];
        const rx = m.xPos - pose.x;
        const ry = m.yPos - pose.y;
        const rz = m.zPos - pose.z;

        const camLocalX = rx * right[0] + ry * right[1] + rz * right[2];
        const camLocalY = rx * up[0] + ry * up[1] + rz * up[2];
        const camLocalZ = rx * fwd[0] + ry * fwd[1] + rz * fwd[2];

        if (camLocalZ > m.baseRadius * 0.55) {
          const scale = focal / camLocalZ;
          const screenX = cxCenter + camLocalX * scale;
          const screenY = cyCenter - camLocalY * scale;
          const screenR = m.baseRadius * scale;
          visible.push({ milestone: m, screenX, screenY, screenR, dz: camLocalZ });
          localCoords.set(m.id, { cx: camLocalX, cy: camLocalY, cz: camLocalZ });
        }
      }

      visible.sort((a, b) => b.dz - a.dz);
      projectedHitsRef.current = visible;

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(planetProg);
      gl.bindVertexArray(pVao);
      gl.uniform2f(pLocs.res, width, height);
      gl.uniform1f(pLocs.focal, focal);
      gl.uniform1f(pLocs.time, time);
      gl.uniform1f(pLocs.lightMode, themeRef.current === 'light' ? 1.0 : 0.0);

      for (let i = 0; i < visible.length; i++) {
        const p = visible[i];
        const lc = localCoords.get(p.milestone.id);
        if (!lc) continue;

        const hasRing = p.milestone.id === 'saturn' || p.milestone.id === 'uranus';
        const quadRadius = Math.max(12, p.screenR * (hasRing ? 2.48 : 1.48));

        const toSun = normalize3(
          WORLD_SUN.x - p.milestone.xPos,
          WORLD_SUN.y - p.milestone.yPos,
          WORLD_SUN.z - p.milestone.zPos
        );
        const lx = toSun[0] * right[0] + toSun[1] * right[1] + toSun[2] * right[2];
        const ly = toSun[0] * up[0] + toSun[1] * up[1] + toSun[2] * up[2];
        const lz = toSun[0] * fwd[0] + toSun[1] * fwd[1] + toSun[2] * fwd[2];

        const wRingN: [number, number, number] =
          p.milestone.id === 'saturn' ? [0.16, 0.93, -0.33] : [0.92, 0.24, -0.31];
        const rnx = wRingN[0] * right[0] + wRingN[1] * right[1] + wRingN[2] * right[2];
        const rny = wRingN[0] * up[0] + wRingN[1] * up[1] + wRingN[2] * up[2];
        const rnz = wRingN[0] * fwd[0] + wRingN[1] * fwd[1] + wRingN[2] * fwd[2];

        gl.uniform2f(pLocs.center, p.screenX, p.screenY);
        gl.uniform1f(pLocs.quadRadius, quadRadius);
        gl.uniform3f(pLocs.camRel, lc.cx, -lc.cy, lc.cz);
        gl.uniform3f(pLocs.lightDir, lx, ly, lz);
        gl.uniform3f(pLocs.ringN, rnx, rny, rnz);
        gl.uniform1f(pLocs.rad, p.milestone.baseRadius);
        gl.uniform1i(pLocs.type, PLANET_TYPE_MAP[p.milestone.id]);
        gl.uniform1f(pLocs.hovered, hoveredRef.current === p.milestone.id ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      frameId = window.requestAnimationFrame(draw);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (frameId !== 0) {
          window.cancelAnimationFrame(frameId);
          frameId = 0;
        }
      } else if (frameId === 0) {
        frameId = window.requestAnimationFrame(draw);
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);
    if (!document.hidden) {
      frameId = window.requestAnimationFrame(draw);
    }

    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      gl.deleteBuffer(quadBuf);
      gl.deleteVertexArray(bgVao);
      gl.deleteVertexArray(pVao);
      gl.deleteProgram(bgProg);
      gl.deleteProgram(planetProg);
    };
  }, [useFallback2D, camPoseRef, velocityRef, pointerTiltRef, projectedHitsRef]);

  // Lightweight 2D fallback only if a device completely disables WebGL2
  useEffect(() => {
    if (!useFallback2D) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId = 0;
    const render2D = () => {
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      ctx.fillStyle = themeRef.current === 'light' ? '#EDF5FE' : '#09090B';
      ctx.fillRect(0, 0, w, h);

      const pose = camPoseRef.current;
      const { right, up, fwd } = computeCameraBasis(
        pose,
        pointerTiltRef.current.x,
        pointerTiltRef.current.y
      );
      const focal = Math.min(w, h) * (w < 640 ? 0.74 : 0.92);

      const visible: ProjectedHitPlanet[] = [];
      for (const m of SOLAR_MILESTONES) {
        const rx = m.xPos - pose.x;
        const ry = m.yPos - pose.y;
        const rz = m.zPos - pose.z;
        const cx = rx * right[0] + ry * right[1] + rz * right[2];
        const cy = rx * up[0] + ry * up[1] + rz * up[2];
        const cz = rx * fwd[0] + ry * fwd[1] + rz * fwd[2];
        if (cz > m.baseRadius * 0.55) {
          const s = focal / cz;
          visible.push({
            milestone: m,
            screenX: w * 0.5 + cx * s,
            screenY: h * 0.5 - cy * s,
            screenR: m.baseRadius * s,
            dz: cz,
          });
        }
      }
      visible.sort((a, b) => b.dz - a.dz);
      projectedHitsRef.current = visible;

      for (const p of visible) {
        const grad = ctx.createRadialGradient(
          p.screenX - p.screenR * 0.3,
          p.screenY,
          p.screenR * 0.1,
          p.screenX,
          p.screenY,
          p.screenR
        );
        grad.addColorStop(0, '#93C5FD');
        grad.addColorStop(1, '#0F172A');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.screenX, p.screenY, p.screenR, 0, Math.PI * 2);
        ctx.fill();
      }
      frameId = window.requestAnimationFrame(render2D);
    };
    frameId = window.requestAnimationFrame(render2D);
    return () => window.cancelAnimationFrame(frameId);
  }, [useFallback2D, camPoseRef, pointerTiltRef, projectedHitsRef]);

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={onPointerMoveCanvas}
      onClick={onClickCanvas}
      className={`fixed inset-0 w-full h-full z-10 ${cursorPointer ? 'cursor-pointer' : ''}`}
      aria-label="Interactive 3D Solar System Explorer"
    />
  );
}
