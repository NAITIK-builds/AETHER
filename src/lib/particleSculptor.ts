export interface ParticleData {
  count: number;
  heroPositions: Float32Array;
  aboutPositions: Float32Array;
  skillsPositions: Float32Array;
  projectsPositions: Float32Array;
  contactPositions: Float32Array;
  sizes: Float32Array;
  alphas: Float32Array;
  shades: Float32Array;
  randoms: Float32Array;
}

// Deterministic pseudo-random generator for consistent, jitter-free hydration
function createRng(seed = 2026) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function gaussian(x: number, mu: number, sigma: number): number {
  const d = (x - mu) / sigma;
  return Math.exp(-0.5 * d * d);
}

function angleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

interface BustSample {
  x: number;
  y: number;
  z: number;
  shade: number;
  alpha: number;
  size: number;
}

/**
 * Evaluates a point on a sculpted 3D human head, neck, and shoulders silhouette.
 * Coordinates: y up (~ -1.48 to +1.36), z forward (+z is face), x lateral.
 */
function sampleHead(u: number, v: number, jitter: number): BustSample {
  // u in [0, 1] maps to vertical head parameter t (0 = chin base, 1 = crown)
  // Bias slightly toward facial region (t ~ 0.15..0.75) for richer definition
  const t = clamp(u, 0.005, 0.995);
  const theta = (v - 0.5) * Math.PI * 2; // 0 = front (+z), +-PI = back (-z)

  const y = 0.14 + t * 1.22; // 0.14 to 1.36
  const latFactor = Math.sin(Math.acos(clamp(2 * t - 1, -1, 1)));
  const domeProfile = Math.pow(Math.max(latFactor, 0.01), 0.78);

  // Taper jaw toward chin; widen slightly at temples/parietal
  const jawTaper = 0.64 + 0.36 * smoothstep(0.0, 0.44, t);
  const templeFlare = 1.0 + 0.08 * gaussian(t, 0.64, 0.16);
  let rx = 0.51 * domeProfile * jawTaper * templeFlare;
  let rz = 0.60 * domeProfile * (0.86 + 0.16 * smoothstep(0.15, 0.65, t));

  const frontMask = smoothstep(-0.35, 0.55, Math.cos(theta));
  const absTheta = Math.abs(theta);

  // Subtle back-of-head (occiput) fullness
  const backMask = smoothstep(0.3, 1.0, -Math.cos(theta));
  rz += backMask * 0.06 * gaussian(t, 0.56, 0.22);

  // Jawline & chin definition
  const chinProminence =
    0.075 * gaussian(t, 0.11, 0.065) * gaussian(absTheta, 0, 0.42);
  const jawAngle =
    0.042 * gaussian(t, 0.22, 0.08) * gaussian(absTheta, 1.02, 0.28);

  // Orbital eye sockets (recessed) + subtle eyeball/lid highlight
  const eyeSocket =
    -0.082 *
    gaussian(t, 0.57, 0.075) *
    gaussian(absTheta, 0.36, 0.16) *
    frontMask;
  const eyeGlint =
    0.022 *
    gaussian(t, 0.57, 0.022) *
    gaussian(absTheta, 0.35, 0.055) *
    frontMask;

  // Supraorbital brow ridge
  const browRidge =
    0.044 *
    gaussian(t, 0.67, 0.045) *
    gaussian(absTheta, 0.28, 0.34) *
    frontMask;

  // Nose bridge & tip
  const noseWidth = 0.085 + 0.04 * smoothstep(0.62, 0.38, t);
  const noseBridge =
    0.155 *
    smoothstep(0.66, 0.42, t) *
    smoothstep(0.32, 0.40, t) *
    gaussian(absTheta, 0, noseWidth) *
    frontMask;
  const nostrilWing =
    0.036 *
    gaussian(t, 0.39, 0.032) *
    gaussian(absTheta, 0.13, 0.055) *
    frontMask;

  // Philtrum dip & lips
  const philtrumDip =
    -0.022 *
    gaussian(t, 0.33, 0.025) *
    gaussian(absTheta, 0, 0.09) *
    frontMask;
  const upperLip =
    0.042 *
    gaussian(t, 0.285, 0.022) *
    gaussian(absTheta, 0, 0.21) *
    frontMask;
  const mouthCrease =
    -0.026 *
    gaussian(t, 0.258, 0.014) *
    gaussian(absTheta, 0, 0.22) *
    frontMask;
  const lowerLip =
    0.038 *
    gaussian(t, 0.23, 0.022) *
    gaussian(absTheta, 0, 0.18) *
    frontMask;

  // Cheekbones (zygomatic arch) & hollow beneath
  const cheekbone =
    0.058 *
    gaussian(t, 0.46, 0.09) *
    gaussian(absTheta, 0.62, 0.22) *
    frontMask;
  const cheekHollow =
    -0.028 *
    gaussian(t, 0.30, 0.08) *
    gaussian(absTheta, 0.56, 0.18) *
    frontMask;

  // Ears at +-PI/2
  const earFlare =
    0.068 *
    gaussian(t, 0.50, 0.10) *
    gaussian(Math.abs(absTheta - 1.56), 0, 0.12);

  // Facial flatness on cheeks/forehead so the head doesn't look overly spherical
  const frontPlane = -0.035 * frontMask * gaussian(t, 0.48, 0.28);

  const radialOffset =
    chinProminence +
    jawAngle +
    eyeSocket +
    eyeGlint +
    browRidge +
    noseBridge +
    nostrilWing +
    philtrumDip +
    upperLip +
    mouthCrease +
    lowerLip +
    cheekbone +
    cheekHollow +
    frontPlane;

  rx += earFlare;
  rz += radialOffset * Math.max(0.15, Math.cos(theta));

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  // Subtle scatter for volumetric point-cloud feel
  const x = rx * sinT + jitter * 0.012 * sinT;
  const z = rz * cosT + 0.04 * frontMask + jitter * 0.012 * cosT;

  // Key-light shading: top-front-left light vector (0.32, 0.65, 0.72)
  const nx = sinT * 0.75;
  const ny = (t - 0.5) * 0.9;
  const nz = cosT * 0.85;
  const lightDot = clamp(nx * 0.28 + ny * 0.52 + nz * 0.80, -0.5, 1.0);

  // Darken eye sockets & mouth crease; brighten nose, brow, cheekbone, rim
  const rim = Math.pow(1 - Math.abs(cosT), 2.2) * 0.32;
  const featureBoost =
    clamp((noseBridge + browRidge + cheekbone + chinProminence) * 2.4, 0, 0.45) +
    eyeSocket * 3.8 +
    mouthCrease * 2.2;

  const shade = clamp(0.42 + lightDot * 0.45 + rim + featureBoost, 0.16, 1.0);
  const alpha = clamp(
    0.55 + lightDot * 0.3 + rim * 0.6 + eyeSocket * 2.2,
    0.22,
    0.98
  );
  const size = 0.85 + shade * 0.95;

  return { x, y, z, shade, alpha, size };
}

function sampleNeck(u: number, v: number, jitter: number): BustSample {
  const t = clamp(u, 0, 1); // 0 = base (-0.28), 1 = top under jaw (+0.22)
  const theta = (v - 0.5) * Math.PI * 2;
  const y = -0.28 + t * 0.50;

  // Neck flares smoothly at bottom into trapezius/clavicle
  const baseFlare = 1.0 + 0.42 * Math.pow(1 - t, 2.2);
  const rx = 0.255 * baseFlare;
  const rz = 0.265 * (1.0 + 0.24 * Math.pow(1 - t, 2.0));

  // Sternocleidomastoid V-ridge in front
  const absTheta = Math.abs(theta);
  const scmAngle = 0.55 * t + 0.12;
  const scm = 0.022 * gaussian(absTheta, scmAngle, 0.18) * smoothstep(-0.2, 0.6, Math.cos(theta));
  const sternalNotch =
    -0.028 * gaussian(t, 0.12, 0.12) * gaussian(absTheta, 0, 0.28);

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  // Slight natural forward tilt of human neck
  const zTilt = (t - 0.5) * 0.05;
  const rMod = 1 + scm + sternalNotch;
  const x = rx * rMod * sinT + jitter * 0.01;
  const z = rz * rMod * cosT + zTilt + jitter * 0.01;

  // Shadow under chin at top of front neck
  const chinShadow =
    smoothstep(0.55, 1.0, t) * smoothstep(0.0, 0.8, Math.cos(theta)) * 0.35;
  const rim = Math.pow(1 - Math.abs(cosT), 2.0) * 0.35;
  const lightDot = clamp(sinT * 0.25 + cosT * 0.65, -0.4, 1.0);

  const shade = clamp(0.38 + lightDot * 0.35 + rim - chinShadow, 0.18, 0.92);
  const alpha = clamp(0.48 + lightDot * 0.25 + rim * 0.5 - chinShadow * 0.4, 0.2, 0.9);
  const size = 0.8 + shade * 0.8;

  return { x, y, z, shade, alpha, size };
}

function sampleShoulders(u: number, v: number, jitter: number): BustSample {
  // u in [0, 1]: 0 = bottom fade (-1.48), 1 = top collar (-0.18)
  const t = clamp(u, 0, 1);
  const theta = (v - 0.5) * Math.PI * 2;
  const y = -1.48 + t * 1.30;

  // Shoulder curve: narrow at neck (-0.18), sweeping rapidly outward to deltoids around y=-0.52 (t~0.74)
  const collarSlope = smoothstep(1.0, 0.64, t);
  const torsoWidth = 0.32 + 1.18 * Math.pow(collarSlope, 0.58);
  // Gentle inward taper toward waist at the bottom
  const lowerTaper = 1.0 - 0.08 * Math.pow(1 - t, 1.6);
  const rx = torsoWidth * lowerTaper;

  // Anatomic chest thickness (flatter than width)
  const rz = (0.28 + 0.21 * Math.pow(collarSlope, 0.7)) * (1.0 - 0.06 * (1 - t));

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const frontMask = smoothstep(-0.2, 0.7, cosT);

  // Clavicle / collarbone contour near top front
  const clavicle =
    0.032 *
    gaussian(t, 0.88, 0.055) *
    smoothstep(0.15, 0.75, Math.abs(sinT)) *
    frontMask;

  // Subtle pectoral contour
  const chest =
    0.055 *
    gaussian(t, 0.52, 0.20) *
    gaussian(Math.abs(sinT), 0.42, 0.30) *
    frontMask;

  // Trapezius slope on top shoulder line
  const trapLift =
    0.08 *
    Math.pow(smoothstep(0.65, 1.0, t), 1.3) *
    Math.pow(1 - Math.abs(sinT), 1.5);

  const x = rx * sinT + jitter * 0.018;
  const yFinal = y + trapLift + jitter * 0.01;
  const z = (rz + clavicle + chest) * cosT - 0.04 + jitter * 0.015;

  // Smooth bottom dissolve into #050505
  const bottomFade = smoothstep(0.0, 0.45, t);
  const rim = Math.pow(1 - Math.abs(cosT), 2.4) * 0.42;
  const lightDot = clamp(sinT * 0.25 + (t - 0.3) * 0.4 + cosT * 0.65, -0.4, 1.0);

  const shade = clamp(
    (0.32 + lightDot * 0.38 + rim + clavicle * 3.0) * (0.45 + 0.55 * bottomFade),
    0.14,
    0.96
  );
  const alpha = clamp(
    (0.36 + lightDot * 0.26 + rim * 0.65) * bottomFade,
    0.02,
    0.92
  );
  const size = (0.75 + shade * 0.9) * (0.65 + 0.35 * bottomFade);

  return { x, y: yFinal, z, shade, alpha, size };
}

/**
 * Generates all particle formations for the Hero bust and scroll-linked transitions.
 */
export function generatePortfolioParticles(count: number): ParticleData {
  const rng = createRng(202604);

  const heroPositions = new Float32Array(count * 3);
  const aboutPositions = new Float32Array(count * 3);
  const skillsPositions = new Float32Array(count * 3);
  const projectsPositions = new Float32Array(count * 3);
  const contactPositions = new Float32Array(count * 3);

  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const shades = new Float32Array(count);
  const randoms = new Float32Array(count);

  // Allocate budget: 54% head (rich facial definition), 11% neck, 31% shoulders, 4% atmospheric rim halo
  const headLimit = Math.floor(count * 0.54);
  const neckLimit = headLimit + Math.floor(count * 0.11);
  const shoulderLimit = neckLimit + Math.floor(count * 0.31);

  for (let i = 0; i < count; i++) {
    const u = rng();
    const v = rng();
    const jitter = (rng() - 0.5) * 2;
    let sample: BustSample;

    if (i < headLimit) {
      // Extra concentration on front face for razor-sharp recognition
      const faceBias = rng();
      const vBiased =
        faceBias < 0.68 ? 0.5 + (v - 0.5) * 0.58 : v;
      sample = sampleHead(u, vBiased, jitter);
    } else if (i < neckLimit) {
      sample = sampleNeck(u, v, jitter);
    } else if (i < shoulderLimit) {
      // Bias slightly away from the faded bottom edge
      const uBiased = Math.pow(u, 0.72);
      sample = sampleShoulders(uBiased, v, jitter);
    } else {
      // Sparse silhouette aura dust just outside head & shoulders
      const angle = rng() * Math.PI * 2;
      const rad = 0.85 + rng() * 1.15;
      const yPos = -1.2 + rng() * 2.65;
      sample = {
        x: Math.cos(angle) * rad,
        y: yPos,
        z: Math.sin(angle) * rad * 0.55 - 0.25,
        shade: 0.35 + rng() * 0.45,
        alpha: 0.14 + rng() * 0.25,
        size: 0.6 + rng() * 0.9,
      };
    }

    // Center vertically so the head & shoulders command the hero viewport
    const hx = sample.x;
    const hy = sample.y + 0.06;
    const hz = sample.z;

    const i3 = i * 3;
    heroPositions[i3] = hx;
    heroPositions[i3 + 1] = hy;
    heroPositions[i3 + 2] = hz;

    // Formation 1 (About): Rotated & shifted to the right side, softly expanded orbital echo
    const aboutAngle = 0.42;
    const cosA = Math.cos(aboutAngle);
    const sinA = Math.sin(aboutAngle);
    const expandA = 1.14 + (rng() - 0.5) * 0.18;
    aboutPositions[i3] = (hx * cosA + hz * sinA) * expandA + 1.15;
    aboutPositions[i3 + 1] = hy * 1.02 - 0.05;
    aboutPositions[i3 + 2] = (-hx * sinA + hz * cosA) * expandA - 0.35;

    // Formation 2 (Skills): Structured architectural 3D harmonic grid / wave matrix
    const cols = Math.ceil(Math.sqrt(count * 1.6));
    const row = Math.floor(i / cols);
    const col = i % cols;
    const rows = Math.ceil(count / cols);
    const gx = (col / Math.max(1, cols - 1) - 0.5) * 5.8;
    const gy = (row / Math.max(1, rows - 1) - 0.5) * 3.2;
    const gz =
      Math.sin(gx * 1.35) * 0.38 +
      Math.cos(gy * 1.6) * 0.28 -
      0.55;
    skillsPositions[i3] = gx + (rng() - 0.5) * 0.04;
    skillsPositions[i3 + 1] = gy + (rng() - 0.5) * 0.04;
    skillsPositions[i3 + 2] = gz;

    // Formation 3 (Projects): Sweeping topographic horizon ribbon
    const pNorm = i / count;
    const px = (pNorm - 0.5) * 6.4;
    const ribbonBand = ((i % 24) / 24 - 0.5) * 1.6;
    const py =
      Math.sin(px * 0.9 + ribbonBand) * 0.62 +
      Math.cos(px * 1.8) * 0.22 +
      (rng() - 0.5) * 0.25;
    const pz = ribbonBand * 0.9 - 0.5;
    projectsPositions[i3] = px;
    projectsPositions[i3 + 1] = py;
    projectsPositions[i3 + 2] = pz;

    // Formation 4 (Contact): Calm convergent monochrome halo / distant silhouette ring
    const ringTheta = rng() * Math.PI * 2;
    const ringPhi = Math.acos(2 * rng() - 1);
    const ringR = 1.45 + (rng() - 0.5) * 0.35;
    const isInner = rng() < 0.45;
    if (isInner) {
      // Subtle translucent echo of the human bust
      contactPositions[i3] = hx * 0.78;
      contactPositions[i3 + 1] = hy * 0.78 + 0.05;
      contactPositions[i3 + 2] = hz * 0.78 - 0.3;
    } else {
      contactPositions[i3] = ringR * Math.sin(ringPhi) * Math.cos(ringTheta) * 1.25;
      contactPositions[i3 + 1] = ringR * Math.cos(ringPhi) * 0.85;
      contactPositions[i3 + 2] = ringR * Math.sin(ringPhi) * Math.sin(ringTheta) - 0.4;
    }

    sizes[i] = sample.size;
    alphas[i] = sample.alpha;
    shades[i] = sample.shade;
    randoms[i] = rng();
  }

  // Ensure angleDiff isn't unused (keep helper clean or remove if unneeded)
  void angleDiff;

  return {
    count,
    heroPositions,
    aboutPositions,
    skillsPositions,
    projectsPositions,
    contactPositions,
    sizes,
    alphas,
    shades,
    randoms,
  };
}
