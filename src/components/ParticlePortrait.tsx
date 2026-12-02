"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { generatePortfolioParticles, type BotBeat } from "@/lib/particleSculptor";

interface ParticlePortraitProps {
  count: number;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  reducedMotion: boolean;
  ready: boolean;
  botBeat: BotBeat;
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aShade;
  attribute float aRandom;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacityScale;
  uniform float uReducedMotion;
  uniform float uBotMix;
  uniform vec3 uCursorLocal;
  uniform float uCursorActive;

  varying float vAlpha;
  varying float vShade;
  varying float vProximity;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float distToCam = max(1.5, -mvPosition.z);

    // Subtle organic shimmer when motion is enabled
    float shimmer = uReducedMotion > 0.5
      ? 1.0
      : 0.9 + 0.1 * sin(uTime * 1.4 + aRandom * 6.2831);

    // Proximity to cursor in local space for restrained highlight glow
    float dCursor = distance(position.xy, uCursorLocal.xy);
    float proximity = uCursorActive * smoothstep(0.75, 0.0, dCursor);

    vProximity = proximity;
    float baseShade = mix(aShade, 0.48 + aRandom * 0.52, uBotMix);
    float baseAlpha = mix(aAlpha, 0.34 + aRandom * 0.52, uBotMix);
    vShade = clamp(baseShade + proximity * 0.25, 0.12, 1.0);
    vAlpha = baseAlpha * uOpacityScale * shimmer * (1.0 + proximity * 0.22);

    float botSizeScale = mix(1.0, 0.72, uBotMix);
    float pointSize = aSize * botSizeScale * (1.0 + proximity * 0.45) * uPixelRatio * (13.0 / distToCam);
    gl_PointSize = clamp(pointSize, 1.0, 7.5);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying float vShade;
  varying float vProximity;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    // Crisp core + restrained soft radial halo without additive blowout
    float core = smoothstep(0.5, 0.12, dist);
    float glow = exp(-dist * dist * 12.0) * 0.38;
    float alpha = clamp((core * 0.72 + glow) * vAlpha, 0.0, 0.95);

    vec3 color = vec3(clamp(vShade + vProximity * 0.15, 0.1, 1.0));
    gl_FragColor = vec4(color, alpha);
  }
`;

function smoothMix(a: number, b: number, t: number): number {
  const s = t * t * (3 - 2 * t);
  return a + (b - a) * s;
}

export default function ParticlePortrait({
  count,
  scrollProgressRef,
  pointerNdcRef,
  reducedMotion,
  ready,
  botBeat,
}: ParticlePortraitProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const { camera, size } = useThree();

  const data = useMemo(() => generatePortfolioParticles(count), [count]);

  // Live simulation arrays: start softly dispersed and converge on ready
  const simState = useMemo(() => {
    const current = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const rnd = data.randoms[i];
      const spread = 1.6 + rnd * 1.4;
      current[i3] = data.heroPositions[i3] * spread;
      current[i3 + 1] = data.heroPositions[i3 + 1] * spread;
      current[i3 + 2] = data.heroPositions[i3 + 2] * spread + (rnd - 0.5) * 1.6;
    }
    const velocity = new Float32Array(count * 3);
    return { current, velocity };
  }, [data, count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uOpacityScale: { value: 1.0 },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
      uBotMix: { value: 0.0 },
      uCursorLocal: { value: new THREE.Vector3(999, 999, 0) },
      uCursorActive: { value: 0.0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
  }, [reducedMotion, uniforms]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(simState.current, 3)
    );
    geo.setAttribute("aSize", new THREE.BufferAttribute(data.sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(data.alphas, 1));
    geo.setAttribute("aShade", new THREE.BufferAttribute(data.shades, 1));
    geo.setAttribute("aRandom", new THREE.BufferAttribute(data.randoms, 1));
    geo.computeBoundingSphere();
    return geo;
  }, [data, simState]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  // Scratch vectors to avoid per-frame allocations
  const scratch = useMemo(
    () => ({
      rayOrigin: new THREE.Vector3(),
      rayDir: new THREE.Vector3(),
      planeNormal: new THREE.Vector3(0, 0, 1),
      cursorWorld: new THREE.Vector3(999, 999, 0),
      cursorLocal: new THREE.Vector3(999, 999, 0),
      smoothNdc: { x: 0, y: 0 },
      smoothCursorActivity: 0,
      botBlend: 0,
      activeBotBeat: "hello" as Exclude<BotBeat, null>,
    }),
    []
  );

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;

    const dt = Math.min(delta, 0.045);
    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef.current;

    uniforms.uTime.value = t;
    uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);

    // Smooth opacity modulation: prominent on Hero, whisper-subtle behind editorial sections
    const heroFade = 1 - Math.min(1, Math.max(0, (scroll - 0.02) / 0.11));
    const contactLift = Math.max(0, (scroll - 0.85) / 0.15) * 0.06;

    const targetBotBlend = botBeat && !reducedMotion ? 1 : 0;
    scratch.botBlend += (targetBotBlend - scratch.botBlend) * 0.038;
    if (botBeat) {
      scratch.activeBotBeat = botBeat;
    }
    uniforms.uBotMix.value = scratch.botBlend;

    const targetOpacity =
      (0.15 + heroFade * 0.85 + contactLift) * (1 - scratch.botBlend) +
      0.95 * scratch.botBlend;
    uniforms.uOpacityScale.value +=
      (targetOpacity - uniforms.uOpacityScale.value) * 0.08;

    // Smooth pointer tracking & subtle 3D rotation
    const ptr = pointerNdcRef.current;
    scratch.smoothNdc.x += (ptr.x - scratch.smoothNdc.x) * 0.08;
    scratch.smoothNdc.y += (ptr.y - scratch.smoothNdc.y) * 0.08;
    scratch.smoothCursorActivity +=
      ((ptr.active ? 1 : 0) - scratch.smoothCursorActivity) * 0.08;

      if (reducedMotion) {
      pts.rotation.set(0, 0, 0);
      pts.position.set(0, 0, 0);
      pts.scale.setScalar(size.width < 640 ? 0.84 : 1.0);
    } else {
      const heroWeight = 0.35 + heroFade * 0.65;
      const isNarrow = size.width < 640;
      const xReach = isNarrow ? 0.25 : 0.95;
      const yReach = isNarrow ? 0.22 : 0.45;

      // Live wandering path across the screen per behavior
      let goalX = 0;
      let goalY = 0;
      if (botBeat === "wander_name") {
        goalX = -xReach * 0.88;
        goalY = yReach * 0.85;
      } else if (botBeat === "contact" || botBeat === "contact_build") {
        goalX = -xReach * 0.82;
        goalY = -yReach * 0.65;
      } else if (botBeat === "nav") {
        goalX = -xReach * 0.85;
        goalY = yReach * 0.1;
      } else if (botBeat === "scroll") {
        goalX = xReach * 0.82;
        goalY = -yReach * 0.65;
      } else if (botBeat === "bump_statement") {
        goalX = xReach * 0.72;
        goalY = yReach * 0.15;
      } else if (botBeat === "about_bio") {
        goalX = -xReach * 0.62;
        goalY = -yReach * 0.3;
      } else if (botBeat === "about_p2") {
        goalX = xReach * 0.55;
        goalY = yReach * 0.15;
      } else if (botBeat === "about_bca") {
        goalX = xReach * 0.48;
        goalY = -yReach * 0.45;
      } else if (botBeat === "skills_prog") {
        goalX = xReach * 0.65;
        goalY = yReach * 0.55;
      } else if (botBeat === "skills_fe") {
        goalX = xReach * 0.68;
        goalY = yReach * 0.2;
      } else if (botBeat === "skills_be") {
        goalX = xReach * 0.68;
        goalY = -yReach * 0.15;
      } else if (botBeat === "skills_other") {
        goalX = xReach * 0.65;
        goalY = -yReach * 0.5;
      } else if (botBeat === "proj_papr") {
        goalX = -xReach * 0.65;
        goalY = yReach * 0.45;
      } else if (botBeat === "proj_artery") {
        goalX = -xReach * 0.65;
        goalY = 0;
      } else if (botBeat === "proj_civitas") {
        goalX = -xReach * 0.65;
        goalY = -yReach * 0.45;
      } else if (botBeat === "ach_leet") {
        goalX = xReach * 0.68;
        goalY = yReach * 0.55;
      } else if (botBeat === "ach_ieee") {
        goalX = xReach * 0.68;
        goalY = yReach * 0.2;
      } else if (botBeat === "ach_gtss") {
        goalX = xReach * 0.68;
        goalY = -yReach * 0.15;
      } else if (botBeat === "ach_certs") {
        goalX = xReach * 0.68;
        goalY = -yReach * 0.5;
      } else if (botBeat === "contact_email") {
        goalX = -xReach * 0.68;
        goalY = -yReach * 0.35;
      } else if (botBeat === "contact_github") {
        goalX = 0;
        goalY = -yReach * 0.35;
      } else if (botBeat === "contact_linkedin") {
        goalX = xReach * 0.68;
        goalY = -yReach * 0.35;
      } else if (botBeat === "bored_wander") {
        // Calm figure-8 wandering patrol around the screen
        goalX = Math.sin(t * 0.35) * xReach * 1.05;
        goalY = Math.sin(t * 0.7) * yReach * 0.72;
      } else if (botBeat === "bored_dizzy") {
        goalX = Math.cos(t * 1.05) * xReach * 0.48;
        goalY = Math.sin(t * 1.05) * yReach * 0.48;
      } else if (botBeat === "bored_juggle") {
        goalX = Math.sin(t * 0.75) * xReach * 0.42;
        goalY = Math.abs(Math.cos(t * 1.5)) * yReach * 0.3;
      } else if (botBeat === "bored_nap") {
        goalX = 0;
        goalY = -yReach * 0.38;
      } else if (botBeat === "hello") {
        goalX = Math.sin(t * 0.32) * xReach * 0.25;
        goalY = Math.cos(t * 0.48) * yReach * 0.12;
      }

      const targetPosX = goalX * scratch.botBlend;
      const targetPosY = goalY * scratch.botBlend;
      pts.position.x += (targetPosX - pts.position.x) * 0.022;
      pts.position.y += (targetPosY - pts.position.y) * 0.022;

      const moveVelX = targetPosX - pts.position.x;
      const botYaw =
        botBeat === "wander_name" ||
        botBeat === "contact" ||
        botBeat === "nav" ||
        botBeat === "about_bio" ||
        botBeat === "proj_papr" ||
        botBeat === "proj_artery" ||
        botBeat === "proj_civitas" ||
        botBeat === "contact_build" ||
        botBeat === "contact_email"
          ? -0.18
          : botBeat === "scroll" ||
            botBeat === "bump_statement" ||
            botBeat === "about_p2" ||
            botBeat === "about_bca" ||
            botBeat === "skills_prog" ||
            botBeat === "skills_fe" ||
            botBeat === "skills_be" ||
            botBeat === "skills_other" ||
            botBeat === "ach_leet" ||
            botBeat === "ach_ieee" ||
            botBeat === "ach_gtss" ||
            botBeat === "ach_certs" ||
            botBeat === "contact_linkedin"
          ? 0.18
          : botBeat === "bored_dizzy"
          ? Math.sin(t * 1.8) * 0.22
          : moveVelX * 0.28 + Math.sin(t * 0.65) * 0.05;

      const targetRotY =
        (scratch.smoothNdc.x * 0.22 * heroWeight + Math.sin(t * 0.35) * 0.045) *
          (1 - scratch.botBlend) +
        botYaw * scratch.botBlend;
      const targetRotX =
        (-scratch.smoothNdc.y * 0.12 * heroWeight + Math.cos(t * 0.28) * 0.02) *
          (1 - scratch.botBlend) +
        (botBeat === "contact" || botBeat === "scroll" ? 0.08 : -0.02) *
          scratch.botBlend;
      const targetRotZ =
        botBeat === "bored_dizzy"
          ? Math.sin(t * 1.2) * 0.12 * scratch.botBlend
          : -moveVelX * 0.14 * scratch.botBlend;

      pts.rotation.y += (targetRotY - pts.rotation.y) * 0.06;
      pts.rotation.x += (targetRotX - pts.rotation.x) * 0.06;
      pts.rotation.z += (targetRotZ - pts.rotation.z) * 0.06;

      const baseScale = size.width < 640 ? 0.82 : size.width < 1024 ? 0.94 : 1.04;
      const breath = 1.0 + Math.sin(t * 1.15) * 0.012 * heroWeight;
      const botScale = size.width < 640 ? 0.68 : 0.88;
      pts.scale.setScalar(
        baseScale * breath * (1 - scratch.botBlend) +
          botScale * scratch.botBlend
      );
    }

    // Project NDC pointer onto z = 0.2 plane in world space, then convert to local
    if (ptr.active && !reducedMotion) {
      scratch.rayOrigin.copy(camera.position);
      scratch.rayDir
        .set(ptr.x, ptr.y, 0.5)
        .unproject(camera)
        .sub(camera.position)
        .normalize();

      const denom = scratch.rayDir.dot(scratch.planeNormal);
      if (Math.abs(denom) > 0.0001) {
        const dist = (0.2 - scratch.rayOrigin.z) / denom;
        scratch.cursorWorld
          .copy(scratch.rayOrigin)
          .addScaledVector(scratch.rayDir, dist);
        scratch.cursorLocal.copy(scratch.cursorWorld);
        pts.worldToLocal(scratch.cursorLocal);
      }
    } else {
      scratch.cursorLocal.set(999, 999, 0);
    }

    uniforms.uCursorLocal.value.copy(scratch.cursorLocal);
    uniforms.uCursorActive.value = scratch.smoothCursorActivity;

    // Select formation buffers for scroll interpolation
    let bufA = data.heroPositions;
    let bufB = data.aboutPositions;
    let blend = 0;

    if (scroll < 0.18) {
      bufA = data.heroPositions;
      bufB = data.aboutPositions;
      blend = scroll / 0.18;
    } else if (scroll < 0.42) {
      bufA = data.aboutPositions;
      bufB = data.skillsPositions;
      blend = (scroll - 0.18) / 0.24;
    } else if (scroll < 0.72) {
      bufA = data.skillsPositions;
      bufB = data.projectsPositions;
      blend = (scroll - 0.42) / 0.30;
    } else {
      bufA = data.projectsPositions;
      bufB = data.contactPositions;
      blend = Math.min(1, (scroll - 0.72) / 0.25);
    }

    const smoothBlend = blend * blend * (3 - 2 * blend);
    const { current, velocity } = simState;
    const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;

    const cx = scratch.cursorLocal.x;
    const cy = scratch.cursorLocal.y;
    const repelRadius = 0.68;
    const repelRadiusSq = repelRadius * repelRadius;
    const cursorOn = ptr.active && !reducedMotion;

    const springK = reducedMotion ? 20 : ready ? 11.5 : 1.5;
    const damping = Math.pow(0.84, dt * 60);
    const waveAmp = reducedMotion ? 0 : 0.011 + scratch.botBlend * 0.008;

    const botActive = scratch.botBlend > 0.005;
    const blinkCycle = t % 4.4;
    const isBlinking = blinkCycle > 4.18;
    const activeBeat = scratch.activeBotBeat;
    const botFloatY =
      activeBeat === "welcome"
        ? Math.abs(Math.sin(t * 3.8)) * 0.06
        : activeBeat === "bored_nap"
        ? Math.sin(t * 0.75) * 0.025
        : Math.sin(t * 1.25) * 0.04;
    const botBuf = data.botFormations[activeBeat];

    // Subtle gaze shift of eyes/brows/mouth toward active UI target or wander motion
    const gazeX =
      activeBeat === "contact" ||
      activeBeat === "nav" ||
      activeBeat === "wander_name" ||
      activeBeat === "contact_build" ||
      activeBeat === "contact_email"
        ? -0.065
        : activeBeat === "scroll" ||
          activeBeat === "bump_statement" ||
          activeBeat === "about_bio" ||
          activeBeat === "about_p2" ||
          activeBeat === "proj_papr" ||
          activeBeat === "proj_artery" ||
          activeBeat === "proj_civitas" ||
          activeBeat === "skills_prog" ||
          activeBeat === "skills_fe" ||
          activeBeat === "skills_be" ||
          activeBeat === "skills_other" ||
          activeBeat === "ach_leet" ||
          activeBeat === "ach_ieee" ||
          activeBeat === "ach_gtss" ||
          activeBeat === "ach_certs" ||
          activeBeat === "contact_linkedin"
        ? 0.065
        : activeBeat === "bored_dizzy"
        ? Math.cos(t * 2.4) * 0.04
        : activeBeat === "bored_wander"
        ? Math.cos(t * 0.35) * 0.055
        : 0;
    const gazeY =
      activeBeat === "contact" ||
      activeBeat === "scroll" ||
      activeBeat === "contact_build" ||
      activeBeat === "contact_email" ||
      activeBeat === "contact_github" ||
      activeBeat === "contact_linkedin"
        ? -0.055
        : activeBeat === "wander_name" ||
          activeBeat === "about_bio" ||
          activeBeat === "about_bca"
        ? 0.045
        : activeBeat === "bored_dizzy"
        ? Math.sin(t * 2.4) * 0.035
        : 0;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const rnd = data.randoms[i];

      let tx = bufA[i3] + (bufB[i3] - bufA[i3]) * smoothBlend;
      let ty = bufA[i3 + 1] + (bufB[i3 + 1] - bufA[i3 + 1]) * smoothBlend;
      let tz = bufA[i3 + 2] + (bufB[i3 + 2] - bufA[i3 + 2]) * smoothBlend;

      if (botActive) {
        let btx = botBuf[i3];
        let bty = botBuf[i3 + 1];
        const btz = botBuf[i3 + 2];

        const tag = data.botPartTags[i];
        if (tag !== 1) {
          bty += botFloatY;
        }
        if (tag === 2) {
          btx += gazeX;
          bty += gazeY;
          const isRightEye = btx > 0;
          const winkNow =
            (activeBeat === "contact" || activeBeat === "bored_juggle") &&
            isRightEye;
          if (activeBeat === "bored_nap" || isBlinking || winkNow) {
            bty = (bty - (botBuf[i3 + 1] + botFloatY)) * 0.2 + (botBuf[i3 + 1] + botFloatY - 0.03);
          } else if (activeBeat === "bored_wander") {
            // Half-lidded bored look
            bty = bty * 0.55 + (botBuf[i3 + 1] + botFloatY) * 0.45 - 0.015;
          }
        } else if (tag === 3) {
          btx += gazeX * 0.9;
          const skepticalLift =
            activeBeat === "bump_statement" && btx > 0 ? 0.045 : 0;
          bty +=
            gazeY * 0.8 +
            skepticalLift +
            (activeBeat === "welcome" ? 0.045 : Math.sin(t * 3.0) * 0.015);
        } else if (tag === 4) {
          btx += gazeX * 0.7;
          if (activeBeat === "bored_nap" || activeBeat === "bump_statement") {
            // Flat / curious mouth
            bty = (botBuf[i3 + 1] + botFloatY) * 0.35 + 0.04;
          } else if (activeBeat === "bored_juggle") {
            bty += btx * 0.22 + gazeY * 0.6;
          } else if (activeBeat === "bored_wander") {
            // Animated yawn opening/closing
            const yawn = 0.5 + 0.5 * Math.sin(t * 1.8);
            bty += (bty - 0.09) * yawn * 0.9;
          } else {
            bty += gazeY * 0.7;
          }
        }

        const bb = scratch.botBlend;
        tx = tx + (btx - tx) * bb;
        ty = ty + (bty - ty) * bb;
        tz = tz + (btz - tz) * bb;
      }

      if (waveAmp > 0) {
        const phase = t * 0.9 + rnd * 6.2831;
        tx += Math.sin(phase + ty * 1.4) * waveAmp;
        ty += Math.cos(phase * 0.8 + tx * 1.2) * waveAmp * 0.8;
        tz += Math.sin(phase * 1.1) * waveAmp;
      }

      if (reducedMotion) {
        current[i3] = tx;
        current[i3 + 1] = ty;
        current[i3 + 2] = tz;
        continue;
      }

      let px = current[i3];
      let py = current[i3 + 1];
      let pz = current[i3 + 2];

      let vx = velocity[i3];
      let vy = velocity[i3 + 1];
      let vz = velocity[i3 + 2];

      // Spring restoration toward target formation
      vx += (tx - px) * springK * dt;
      vy += (ty - py) * springK * dt;
      vz += (tz - pz) * springK * dt;

      // Cursor repulsion
      if (cursorOn) {
        const dx = px - cx;
        const dy = py - cy;
        const distSq = dx * dx + dy * dy;

        if (distSq < repelRadiusSq && distSq > 0.00001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1 - dist / repelRadius;
          const force = falloff * falloff * 18.0 * dt;
          const invD = 1 / dist;

          vx += dx * invD * force;
          vy += dy * invD * force;
          vz += (rnd - 0.35) * force * 0.65;
        }
      }

      vx *= damping;
      vy *= damping;
      vz *= damping;

      px += vx * dt * 10;
      py += vy * dt * 10;
      pz += vz * dt * 10;

      current[i3] = px;
      current[i3 + 1] = py;
      current[i3 + 2] = pz;

      velocity[i3] = vx;
      velocity[i3 + 1] = vy;
      velocity[i3 + 2] = vz;
    }

    posAttr.needsUpdate = true;
    void smoothMix;
  });

  return (
    <points ref={pointsRef} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  );
}
