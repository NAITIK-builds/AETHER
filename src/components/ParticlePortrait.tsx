"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { generatePortfolioParticles } from "@/lib/particleSculptor";

interface ParticlePortraitProps {
  count: number;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  reducedMotion: boolean;
  ready: boolean;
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
    vShade = clamp(aShade + proximity * 0.25, 0.12, 1.0);
    vAlpha = aAlpha * uOpacityScale * shimmer * (1.0 + proximity * 0.22);

    float pointSize = aSize * (1.0 + proximity * 0.45) * uPixelRatio * (13.0 / distToCam);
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
    const targetOpacity = 0.15 + heroFade * 0.85 + contactLift;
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
      pts.scale.setScalar(size.width < 640 ? 0.84 : 1.0);
    } else {
      const heroWeight = 0.35 + heroFade * 0.65;
      const targetRotY =
        scratch.smoothNdc.x * 0.22 * heroWeight + Math.sin(t * 0.35) * 0.045;
      const targetRotX =
        -scratch.smoothNdc.y * 0.12 * heroWeight + Math.cos(t * 0.28) * 0.02;

      pts.rotation.y += (targetRotY - pts.rotation.y) * 0.06;
      pts.rotation.x += (targetRotX - pts.rotation.x) * 0.06;

      // Subtle breathing scale
      const baseScale = size.width < 640 ? 0.82 : size.width < 1024 ? 0.94 : 1.04;
      const breath = 1.0 + Math.sin(t * 1.15) * 0.012 * heroWeight;
      pts.scale.setScalar(baseScale * breath);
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
    const waveAmp = reducedMotion ? 0 : 0.011;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const rnd = data.randoms[i];

      let tx = bufA[i3] + (bufB[i3] - bufA[i3]) * smoothBlend;
      let ty = bufA[i3 + 1] + (bufB[i3 + 1] - bufA[i3 + 1]) * smoothBlend;
      let tz = bufA[i3 + 2] + (bufB[i3 + 2] - bufA[i3 + 2]) * smoothBlend;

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
