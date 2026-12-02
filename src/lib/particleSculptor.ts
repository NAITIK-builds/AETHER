export type SectionId =
  | "home"
  | "about"
  | "skills"
  | "projects"
  | "achievements"
  | "contact";

export type BotBeat =
  | "hello"
  | "wander_name"
  | "contact"
  | "nav"
  | "scroll"
  | "bump_statement"
  | "about_bio"
  | "about_p2"
  | "about_bca"
  | "skills_prog"
  | "skills_fe"
  | "skills_be"
  | "skills_other"
  | "proj_papr"
  | "proj_artery"
  | "proj_civitas"
  | "ach_leet"
  | "ach_ieee"
  | "ach_gtss"
  | "ach_certs"
  | "contact_build"
  | "contact_email"
  | "contact_github"
  | "contact_linkedin"
  | "bored_wander"
  | "bored_juggle"
  | "bored_dizzy"
  | "bored_nap"
  | "welcome"
  | null;

export interface ParticleData {
  count: number;
  heroPositions: Float32Array;
  aboutPositions: Float32Array;
  skillsPositions: Float32Array;
  projectsPositions: Float32Array;
  contactPositions: Float32Array;
  botFormations: Record<Exclude<BotBeat, null>, Float32Array>;
  botPartTags: Uint8Array; // 0=faceRim/cheek, 1=textWord, 2=eye, 3=brow, 4=mouth
  sizes: Float32Array;
  alphas: Float32Array;
  shades: Float32Array;
  randoms: Float32Array;
}

// Crisp 5x7 pixel bitmap glyphs for 3D particle-written words
const GLYPHS: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10011", "10101", "10101", "11001", "10001", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "↗": ["00000", "01111", "00011", "00101", "01001", "10000", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "00000", "00100"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "@": ["01110", "10001", "10111", "10101", "10110", "10000", "01110"],
  "↓": ["00100", "00100", "00100", "00100", "10101", "01110", "00100"],
  "←": ["00100", "01000", "11111", "01000", "00100", "00000", "00000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

function buildTextPoints(text: string): { x: number; y: number }[] {
  const chars = Array.from(text);
  const pts: { x: number; y: number }[] = [];
  const charStep = 6.3;
  const totalWidth = chars.length * charStep - 1.3;

  chars.forEach((ch, ci) => {
    const glyph = GLYPHS[ch] ?? GLYPHS[" "];
    const baseCol = ci * charStep;
    for (let r = 0; r < 7; r++) {
      const row = glyph[r];
      for (let c = 0; c < 5; c++) {
        if (row[c] === "1") {
          pts.push({
            x: baseCol + c - totalWidth / 2,
            y: 3 - r,
          });
        }
      }
    }
  });
  return pts;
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

interface BustSample {
  x: number;
  y: number;
  z: number;
  shade: number;
  alpha: number;
  size: number;
}

function sampleHead(u: number, v: number, jitter: number): BustSample {
  const t = clamp(u, 0.005, 0.995);
  const theta = (v - 0.5) * Math.PI * 2;

  const y = 0.14 + t * 1.22;
  const latFactor = Math.sin(Math.acos(clamp(2 * t - 1, -1, 1)));
  const domeProfile = Math.pow(Math.max(latFactor, 0.01), 0.78);

  const jawTaper = 0.64 + 0.36 * smoothstep(0.0, 0.44, t);
  const templeFlare = 1.0 + 0.08 * gaussian(t, 0.64, 0.16);
  let rx = 0.51 * domeProfile * jawTaper * templeFlare;
  let rz = 0.60 * domeProfile * (0.86 + 0.16 * smoothstep(0.15, 0.65, t));

  const frontMask = smoothstep(-0.35, 0.55, Math.cos(theta));
  const absTheta = Math.abs(theta);

  const backMask = smoothstep(0.3, 1.0, -Math.cos(theta));
  rz += backMask * 0.06 * gaussian(t, 0.56, 0.22);

  const chinProminence =
    0.075 * gaussian(t, 0.11, 0.065) * gaussian(absTheta, 0, 0.42);
  const jawAngle =
    0.042 * gaussian(t, 0.22, 0.08) * gaussian(absTheta, 1.02, 0.28);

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

  const browRidge =
    0.044 *
    gaussian(t, 0.67, 0.045) *
    gaussian(absTheta, 0.28, 0.34) *
    frontMask;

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

  const earFlare =
    0.068 *
    gaussian(t, 0.50, 0.10) *
    gaussian(Math.abs(absTheta - 1.56), 0, 0.12);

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

  const x = rx * sinT + jitter * 0.012 * sinT;
  const z = rz * cosT + 0.04 * frontMask + jitter * 0.012 * cosT;

  const nx = sinT * 0.75;
  const ny = (t - 0.5) * 0.9;
  const nz = cosT * 0.85;
  const lightDot = clamp(nx * 0.28 + ny * 0.52 + nz * 0.8, -0.5, 1.0);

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
  const t = clamp(u, 0, 1);
  const theta = (v - 0.5) * Math.PI * 2;
  const y = -0.28 + t * 0.5;

  const baseFlare = 1.0 + 0.42 * Math.pow(1 - t, 2.2);
  const rx = 0.255 * baseFlare;
  const rz = 0.265 * (1.0 + 0.24 * Math.pow(1 - t, 2.0));

  const absTheta = Math.abs(theta);
  const scmAngle = 0.55 * t + 0.12;
  const scm =
    0.022 *
    gaussian(absTheta, scmAngle, 0.18) *
    smoothstep(-0.2, 0.6, Math.cos(theta));
  const sternalNotch =
    -0.028 * gaussian(t, 0.12, 0.12) * gaussian(absTheta, 0, 0.28);

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  const zTilt = (t - 0.5) * 0.05;
  const rMod = 1 + scm + sternalNotch;
  const x = rx * rMod * sinT + jitter * 0.01;
  const z = rz * rMod * cosT + zTilt + jitter * 0.01;

  const chinShadow =
    smoothstep(0.55, 1.0, t) * smoothstep(0.0, 0.8, Math.cos(theta)) * 0.35;
  const rim = Math.pow(1 - Math.abs(cosT), 2.0) * 0.35;
  const lightDot = clamp(sinT * 0.25 + cosT * 0.65, -0.4, 1.0);

  const shade = clamp(0.38 + lightDot * 0.35 + rim - chinShadow, 0.18, 0.92);
  const alpha = clamp(
    0.48 + lightDot * 0.25 + rim * 0.5 - chinShadow * 0.4,
    0.2,
    0.9
  );
  const size = 0.8 + shade * 0.8;

  return { x, y, z, shade, alpha, size };
}

function sampleShoulders(u: number, v: number, jitter: number): BustSample {
  const t = clamp(u, 0, 1);
  const theta = (v - 0.5) * Math.PI * 2;
  const y = -1.48 + t * 1.3;

  const collarSlope = smoothstep(1.0, 0.64, t);
  const torsoWidth = 0.32 + 1.18 * Math.pow(collarSlope, 0.58);
  const lowerTaper = 1.0 - 0.08 * Math.pow(1 - t, 1.6);
  const rx = torsoWidth * lowerTaper;

  const rz =
    (0.28 + 0.21 * Math.pow(collarSlope, 0.7)) * (1.0 - 0.06 * (1 - t));

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const frontMask = smoothstep(-0.2, 0.7, cosT);

  const clavicle =
    0.032 *
    gaussian(t, 0.88, 0.055) *
    smoothstep(0.15, 0.75, Math.abs(sinT)) *
    frontMask;

  const chest =
    0.055 *
    gaussian(t, 0.52, 0.2) *
    gaussian(Math.abs(sinT), 0.42, 0.3) *
    frontMask;

  const trapLift =
    0.08 *
    Math.pow(smoothstep(0.65, 1.0, t), 1.3) *
    Math.pow(1 - Math.abs(sinT), 1.5);

  const x = rx * sinT + jitter * 0.018;
  const yFinal = y + trapLift + jitter * 0.01;
  const z = (rz + clavicle + chest) * cosT - 0.04 + jitter * 0.015;

  const bottomFade = smoothstep(0.0, 0.45, t);
  const rim = Math.pow(1 - Math.abs(cosT), 2.4) * 0.42;
  const lightDot = clamp(
    sinT * 0.25 + (t - 0.3) * 0.4 + cosT * 0.65,
    -0.4,
    1.0
  );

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
 * Generates all particle formations for the Hero bust, scroll transitions,
 * and wandering idle particle face + particle text formations.
 */
export function generatePortfolioParticles(count: number): ParticleData {
  const rng = createRng(202604);

  const heroPositions = new Float32Array(count * 3);
  const aboutPositions = new Float32Array(count * 3);
  const skillsPositions = new Float32Array(count * 3);
  const projectsPositions = new Float32Array(count * 3);
  const contactPositions = new Float32Array(count * 3);

  const botFormations: Record<Exclude<BotBeat, null>, Float32Array> = {
    hello: new Float32Array(count * 3),
    wander_name: new Float32Array(count * 3),
    contact: new Float32Array(count * 3),
    nav: new Float32Array(count * 3),
    scroll: new Float32Array(count * 3),
    bump_statement: new Float32Array(count * 3),
    about_bio: new Float32Array(count * 3),
    about_p2: new Float32Array(count * 3),
    about_bca: new Float32Array(count * 3),
    skills_prog: new Float32Array(count * 3),
    skills_fe: new Float32Array(count * 3),
    skills_be: new Float32Array(count * 3),
    skills_other: new Float32Array(count * 3),
    proj_papr: new Float32Array(count * 3),
    proj_artery: new Float32Array(count * 3),
    proj_civitas: new Float32Array(count * 3),
    ach_leet: new Float32Array(count * 3),
    ach_ieee: new Float32Array(count * 3),
    ach_gtss: new Float32Array(count * 3),
    ach_certs: new Float32Array(count * 3),
    contact_build: new Float32Array(count * 3),
    contact_email: new Float32Array(count * 3),
    contact_github: new Float32Array(count * 3),
    contact_linkedin: new Float32Array(count * 3),
    bored_wander: new Float32Array(count * 3),
    bored_juggle: new Float32Array(count * 3),
    bored_dizzy: new Float32Array(count * 3),
    bored_nap: new Float32Array(count * 3),
    welcome: new Float32Array(count * 3),
  };
  const botPartTags = new Uint8Array(count);

  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const shades = new Float32Array(count);
  const randoms = new Float32Array(count);

  const headLimit = Math.floor(count * 0.54);
  const neckLimit = headLimit + Math.floor(count * 0.11);
  const shoulderLimit = neckLimit + Math.floor(count * 0.31);

  const glyphsMap: Record<Exclude<BotBeat, null>, { x: number; y: number }[]> = {
    hello: buildTextPoints("HELLO :)"),
    wander_name: buildTextPoints("NICE NAME!"),
    contact: buildTextPoints("CLICK ME ↓"),
    nav: buildTextPoints("← INDEX"),
    scroll: buildTextPoints("SCROLL ↓"),
    bump_statement: buildTextPoints("HMM...?"),
    about_bio: buildTextPoints("NICE BIO!"),
    about_p2: buildTextPoints("PRACTICAL!"),
    about_bca: buildTextPoints("BCA DEV!"),
    skills_prog: buildTextPoints("C / C++ / JS"),
    skills_fe: buildTextPoints("REACT + NEXT"),
    skills_be: buildTextPoints("NODE + DB"),
    skills_other: buildTextPoints("DSA + UI/UX"),
    proj_papr: buildTextPoints("PAPR!"),
    proj_artery: buildTextPoints("ARTERYSYNC!"),
    proj_civitas: buildTextPoints("CIVITAS!"),
    ach_leet: buildTextPoints("380+ LC!"),
    ach_ieee: buildTextPoints("IEEE PAPER!"),
    ach_gtss: buildTextPoints("GTSS 2026!"),
    ach_certs: buildTextPoints("CERTIFIED!"),
    contact_build: buildTextPoints("LET'S BUILD!"),
    contact_email: buildTextPoints("EMAIL ME!"),
    contact_github: buildTextPoints("GITHUB ↗"),
    contact_linkedin: buildTextPoints("LINKEDIN ↗"),
    bored_wander: buildTextPoints("SO BORED..."),
    bored_juggle: buildTextPoints("HEHE :P"),
    bored_dizzy: buildTextPoints("DIZZY @.@"),
    bored_nap: buildTextPoints("Z Z Z..."),
    welcome: buildTextPoints("YOU CAME BACK!"),
  };

  const faceCount = Math.floor(count * 0.5);
  const botKeys = Object.keys(botFormations) as Exclude<BotBeat, null>[];

  const fillTextSlot = (
    target: Float32Array,
    i3: number,
    textIndex: number,
    glyphs: { x: number; y: number }[],
    centerY: number,
    pixelScale: number
  ) => {
    const p = glyphs[textIndex % glyphs.length];
    target[i3] = p.x * pixelScale + (rng() - 0.5) * pixelScale * 0.95;
    target[i3 + 1] =
      centerY + p.y * pixelScale + (rng() - 0.5) * pixelScale * 0.95;
    target[i3 + 2] = 0.2 + (rng() - 0.5) * 0.22;
  };

  for (let i = 0; i < count; i++) {
    const u = rng();
    const v = rng();
    const jitter = (rng() - 0.5) * 2;
    let sample: BustSample;

    if (i < headLimit) {
      const faceBias = rng();
      const vBiased = faceBias < 0.68 ? 0.5 + (v - 0.5) * 0.58 : v;
      sample = sampleHead(u, vBiased, jitter);
    } else if (i < neckLimit) {
      sample = sampleNeck(u, v, jitter);
    } else if (i < shoulderLimit) {
      const uBiased = Math.pow(u, 0.72);
      sample = sampleShoulders(uBiased, v, jitter);
    } else {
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

    const hx = sample.x;
    const hy = sample.y + 0.06;
    const hz = sample.z;

    const i3 = i * 3;
    heroPositions[i3] = hx;
    heroPositions[i3 + 1] = hy;
    heroPositions[i3 + 2] = hz;

    const aboutAngle = 0.42;
    const cosA = Math.cos(aboutAngle);
    const sinA = Math.sin(aboutAngle);
    const expandA = 1.14 + (rng() - 0.5) * 0.18;
    aboutPositions[i3] = (hx * cosA + hz * sinA) * expandA + 1.15;
    aboutPositions[i3 + 1] = hy * 1.02 - 0.05;
    aboutPositions[i3 + 2] = (-hx * sinA + hz * cosA) * expandA - 0.35;

    const cols = Math.ceil(Math.sqrt(count * 1.6));
    const row = Math.floor(i / cols);
    const col = i % cols;
    const rows = Math.ceil(count / cols);
    const gx = (col / Math.max(1, cols - 1) - 0.5) * 5.8;
    const gy = (row / Math.max(1, rows - 1) - 0.5) * 3.2;
    const gz = Math.sin(gx * 1.35) * 0.38 + Math.cos(gy * 1.6) * 0.28 - 0.55;
    skillsPositions[i3] = gx + (rng() - 0.5) * 0.04;
    skillsPositions[i3 + 1] = gy + (rng() - 0.5) * 0.04;
    skillsPositions[i3 + 2] = gz;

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

    const ringTheta = rng() * Math.PI * 2;
    const ringPhi = Math.acos(2 * rng() - 1);
    const ringR = 1.45 + (rng() - 0.5) * 0.35;
    const isInner = rng() < 0.45;
    if (isInner) {
      contactPositions[i3] = hx * 0.78;
      contactPositions[i3 + 1] = hy * 0.78 + 0.05;
      contactPositions[i3 + 2] = hz * 0.78 - 0.3;
    } else {
      contactPositions[i3] =
        ringR * Math.sin(ringPhi) * Math.cos(ringTheta) * 1.25;
      contactPositions[i3 + 1] = ringR * Math.cos(ringPhi) * 0.85;
      contactPositions[i3 + 2] =
        ringR * Math.sin(ringPhi) * Math.sin(ringTheta) - 0.4;
    }

    // --- Local-origin Cute Dotted Face + Dotted 3D Words (live wandering handled in useFrame) ---
    if (i < faceCount) {
      const fRatio = i / faceCount;
      let fx = 0;
      let fy = 0;
      let fz = 0;
      let fTag = 0;

      if (fRatio < 0.52) {
        const theta = rng() * Math.PI * 2;
        const ringSpread = 0.82 + rng() * 0.24;
        const zDepth = (rng() - 0.5) * 0.34;
        fx = 0.6 * ringSpread * Math.cos(theta);
        fy = 0.52 * ringSpread * Math.sin(theta) + 0.24;
        fz = zDepth;
        fTag = 0;
      } else if (fRatio < 0.71) {
        const isRight = i % 2 === 0;
        const angle = rng() * Math.PI * 2;
        const rad = Math.sqrt(rng());
        fx = (isRight ? 0.2 : -0.2) + Math.cos(angle) * 0.065 * rad;
        fy = 0.32 + Math.sin(angle) * 0.095 * rad;
        fz = 0.22 + (rng() - 0.5) * 0.12;
        fTag = 2;
      } else if (fRatio < 0.8) {
        const isRight = i % 2 === 0;
        const bt = (rng() - 0.5) * 2;
        fx = (isRight ? 0.2 : -0.2) + bt * 0.085;
        fy = 0.5 - bt * bt * 0.025 + (rng() - 0.5) * 0.032;
        fz = 0.22 + (rng() - 0.5) * 0.1;
        fTag = 3;
      } else if (fRatio < 0.92) {
        const st = (rng() - 0.5) * 2;
        fx = st * 0.165;
        fy = 0.07 + st * st * 0.075 + (rng() - 0.5) * 0.034;
        fz = 0.22 + (rng() - 0.5) * 0.1;
        fTag = 4;
      } else {
        const isRight = i % 2 === 0;
        const angle = rng() * Math.PI * 2;
        const rad = Math.sqrt(rng());
        fx = (isRight ? 0.34 : -0.34) + Math.cos(angle) * 0.065 * rad;
        fy = 0.18 + Math.sin(angle) * 0.042 * rad;
        fz = 0.19 + (rng() - 0.5) * 0.08;
        fTag = 0;
      }

      botPartTags[i] = fTag;
      for (const k of botKeys) {
        botFormations[k][i3] = fx;
        botFormations[k][i3 + 1] = fy;
        botFormations[k][i3 + 2] = fz;
      }
    } else {
      const textIndex = i - faceCount;
      botPartTags[i] = 1;

      fillTextSlot(botFormations.hello, i3, textIndex, glyphsMap.hello, -0.58, 0.042);
      fillTextSlot(botFormations.wander_name, i3, textIndex, glyphsMap.wander_name, -0.58, 0.036);
      fillTextSlot(botFormations.contact, i3, textIndex, glyphsMap.contact, -0.58, 0.036);
      fillTextSlot(botFormations.nav, i3, textIndex, glyphsMap.nav, -0.58, 0.04);
      fillTextSlot(botFormations.scroll, i3, textIndex, glyphsMap.scroll, -0.58, 0.038);
      fillTextSlot(botFormations.bump_statement, i3, textIndex, glyphsMap.bump_statement, -0.58, 0.04);
      fillTextSlot(botFormations.about_bio, i3, textIndex, glyphsMap.about_bio, -0.58, 0.038);
      fillTextSlot(botFormations.about_p2, i3, textIndex, glyphsMap.about_p2, -0.58, 0.036);
      fillTextSlot(botFormations.about_bca, i3, textIndex, glyphsMap.about_bca, -0.58, 0.04);
      fillTextSlot(botFormations.skills_prog, i3, textIndex, glyphsMap.skills_prog, -0.58, 0.033);
      fillTextSlot(botFormations.skills_fe, i3, textIndex, glyphsMap.skills_fe, -0.58, 0.033);
      fillTextSlot(botFormations.skills_be, i3, textIndex, glyphsMap.skills_be, -0.58, 0.036);
      fillTextSlot(botFormations.skills_other, i3, textIndex, glyphsMap.skills_other, -0.58, 0.034);
      fillTextSlot(botFormations.proj_papr, i3, textIndex, glyphsMap.proj_papr, -0.58, 0.045);
      fillTextSlot(botFormations.proj_artery, i3, textIndex, glyphsMap.proj_artery, -0.58, 0.033);
      fillTextSlot(botFormations.proj_civitas, i3, textIndex, glyphsMap.proj_civitas, -0.58, 0.038);
      fillTextSlot(botFormations.ach_leet, i3, textIndex, glyphsMap.ach_leet, -0.58, 0.038);
      fillTextSlot(botFormations.ach_ieee, i3, textIndex, glyphsMap.ach_ieee, -0.58, 0.034);
      fillTextSlot(botFormations.ach_gtss, i3, textIndex, glyphsMap.ach_gtss, -0.58, 0.036);
      fillTextSlot(botFormations.ach_certs, i3, textIndex, glyphsMap.ach_certs, -0.58, 0.035);
      fillTextSlot(botFormations.contact_build, i3, textIndex, glyphsMap.contact_build, -0.58, 0.033);
      fillTextSlot(botFormations.contact_email, i3, textIndex, glyphsMap.contact_email, -0.58, 0.036);
      fillTextSlot(botFormations.contact_github, i3, textIndex, glyphsMap.contact_github, -0.58, 0.038);
      fillTextSlot(botFormations.contact_linkedin, i3, textIndex, glyphsMap.contact_linkedin, -0.58, 0.035);
      fillTextSlot(botFormations.bored_wander, i3, textIndex, glyphsMap.bored_wander, -0.58, 0.034);
      fillTextSlot(botFormations.bored_juggle, i3, textIndex, glyphsMap.bored_juggle, -0.58, 0.042);
      fillTextSlot(botFormations.bored_dizzy, i3, textIndex, glyphsMap.bored_dizzy, -0.58, 0.038);
      fillTextSlot(botFormations.bored_nap, i3, textIndex, glyphsMap.bored_nap, -0.58, 0.04);
      fillTextSlot(botFormations.welcome, i3, textIndex, glyphsMap.welcome, -0.58, 0.03);
    }

    sizes[i] = sample.size;
    alphas[i] = sample.alpha;
    shades[i] = sample.shade;
    randoms[i] = rng();
  }

  return {
    count,
    heroPositions,
    aboutPositions,
    skillsPositions,
    projectsPositions,
    contactPositions,
    botFormations,
    botPartTags,
    sizes,
    alphas,
    shades,
    randoms,
  };
}
