"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleBackgroundProps {
  count: number;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  reducedMotion: boolean;
}

const BG_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  uniform float uPixelRatio;

  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.5, -mvPosition.z);
    vAlpha = aAlpha;
    gl_PointSize = clamp(aSize * uPixelRatio * (14.0 / dist), 1.0, 4.5);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const BG_FRAGMENT = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.05, d) * vAlpha;
    gl_FragColor = vec4(vec3(0.75), alpha);
  }
`;

export default function ParticleBackground({
  count,
  pointerNdcRef,
  reducedMotion,
}: ParticleBackgroundProps) {
  const ref = useRef<THREE.Points>(null);

  const { geometry, uniforms } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);

    let s = 9001;
    const rng = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (rng() - 0.5) * 14;
      positions[i3 + 1] = (rng() - 0.5) * 9;
      positions[i3 + 2] = -4.5 + rng() * 5.0;
      sizes[i] = 0.5 + rng() * 1.1;
      alphas[i] = 0.06 + rng() * 0.22;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alphas, 1));

    const uni = {
      uPixelRatio: { value: 1 },
    };

    return { geometry: geo, uniforms: uni };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    const pts = ref.current;
    if (!pts) return;
    uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);

    if (reducedMotion) return;

    const t = state.clock.elapsedTime;
    const ptr = pointerNdcRef.current;
    pts.rotation.y += (ptr.x * 0.06 + Math.sin(t * 0.08) * 0.03 - pts.rotation.y) * 0.025;
    pts.rotation.x += (-ptr.y * 0.04 - pts.rotation.x) * 0.025;
  });

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={BG_VERTEX}
        fragmentShader={BG_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
