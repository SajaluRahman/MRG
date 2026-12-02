"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { disposeObject3D } from "@/three/geometry/disposal";
import { FanousLantern } from "@/three/components/FanousLantern";
import { ClickHerePlaque } from "@/three/components/ClickHerePlaque";
import { getPerChapterProgress } from "@/lib/scrollStore";
import {
  getWorldState,
  triggerLanternWave,
  updateWorldState,
  useWorldSelector,
} from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";

interface WaveLanternSpec {
  pos: [number, number, number];
  distance: number;
  scale: number;
  phase: number;
}

const HERO_ORIGIN = new THREE.Vector3(0, 2.2, -114.2);

/**
 * Chapter 13: A Thousand Lanterns finale.
 * Lighting the foreground brass fanous lantern initiates one distance-scheduled wave
 * of warm lights across 240 instanced lanterns spanning the courtyard, arcade, and night sky.
 */
export function ThousandLanternsScene() {
  const groupRef = useRef<THREE.Group>(null);
  const bodiesRef = useRef<THREE.InstancedMesh>(null);
  const halosRef = useRef<THREE.InstancedMesh>(null);
  const capsRef = useRef<THREE.InstancedMesh>(null);
  const enterTimeRef = useRef<number | null>(null);
  const completedNotifiedRef = useRef(false);

  const finaleLit = useWorldSelector((s) => s.finaleLit);
  const finaleLitAtMs = useWorldSelector((s) => s.finaleLitAtMs);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);

  // Build deterministic spatial array of 240 lanterns sorted across courtyard, arcade & sky
  const specs = useMemo<WaveLanternSpec[]>(() => {
    const items: WaveLanternSpec[] = [];
    for (let i = 0; i < 240; i++) {
      const row = Math.floor(i / 20);
      const col = (i % 20) - 9.5;
      const jitterX = (((i * 31) % 100) / 100 - 0.5) * 1.1;
      const jitterY = (((i * 47) % 100) / 100) * 3.8;
      const jitterZ = (((i * 19) % 100) / 100 - 0.5) * 1.2;

      const x = col * 1.65 + jitterX;
      const y = 1.4 + row * 0.45 + jitterY;
      const z = -115.5 - row * 1.65 + jitterZ;

      const d = Math.hypot(x - HERO_ORIGIN.x, y - HERO_ORIGIN.y, z - HERO_ORIGIN.z);
      items.push({
        pos: [x, y, z],
        distance: d,
        scale: 0.65 + (i % 4) * 0.14,
        phase: i * 0.55,
      });
    }
    return items;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorLit = useMemo(() => new THREE.Color("#ffd77a"), []);
  const colorDim = useMemo(() => new THREE.Color("#2b2b27"), []);
  const tmpColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const root = groupRef.current;
    return () => disposeObject3D(root);
  }, []);

  useFrame((state) => {
    const bodies = bodiesRef.current;
    const halos = halosRef.current;
    const caps = capsRef.current;
    if (!bodies || !halos || !caps) return;

    const p13 = getPerChapterProgress(12);
    const nowMs = performance.now();

    if (p13 > 0.08 && enterTimeRef.current === null) {
      enterTimeRef.current = nowMs;
    }

    // Scroll or short-time fallback so guests always experience the wave
    if (!getWorldState().finaleLit) {
      const elapsedInChapter =
        enterTimeRef.current !== null ? nowMs - enterTimeRef.current : 0;
      if (p13 > 0.42 || elapsedInChapter > 8500) {
        triggerLanternWave();
      }
    }

    const activeLitAt = getWorldState().finaleLitAtMs;
    const waveElapsedSec =
      activeLitAt !== null ? Math.max(0, (nowMs - activeLitAt) / 1000) : 0;
    const speedMetersPerSec = reducedMotion ? 26 : 11.5;

    let litTotal = 0;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const delay = s.distance / speedMetersPerSec;
      const isLit = activeLitAt !== null && waveElapsedSec >= delay;
      const glowFactor = isLit
        ? Math.min(1, (waveElapsedSec - delay) * 2.4)
        : 0;
      if (glowFactor >= 0.95) litTotal++;

      const floatY = reducedMotion ? 0 : Math.sin(t * 0.9 + s.phase) * 0.12;

      dummy.position.set(s.pos[0], s.pos[1] + floatY, s.pos[2]);
      dummy.rotation.set(0, s.phase, 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);

      tmpColor.copy(colorDim).lerp(colorLit, glowFactor);
      bodies.setColorAt(i, tmpColor);

      dummy.position.set(s.pos[0], s.pos[1] + floatY + 0.28 * s.scale, s.pos[2]);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);

      dummy.position.set(s.pos[0], s.pos[1] + floatY, s.pos[2]);
      dummy.scale.setScalar(isLit ? s.scale * (1.2 + glowFactor * 0.7) : 0.001);
      dummy.updateMatrix();
      halos.setMatrixAt(i, dummy.matrix);
    }

    bodies.instanceMatrix.needsUpdate = true;
    if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    halos.instanceMatrix.needsUpdate = true;

    const pct = litTotal / specs.length;
    if (
      activeLitAt !== null &&
      !completedNotifiedRef.current &&
      pct >= 0.98
    ) {
      completedNotifiedRef.current = true;
      updateWorldState({ finaleProgress: 1 });
    } else if (
      activeLitAt !== null &&
      Math.abs(pct - getWorldState().finaleProgress) > 0.08
    ) {
      updateWorldState({ finaleProgress: pct });
    }
    void finaleLitAtMs;
  });

  const handleLightHero = () => {
    if (!getWorldState().finaleLit) {
      ambientAudio.playQuietChime(1.25);
    }
    triggerLanternWave();
  };

  return (
    <group ref={groupRef}>
      {/* Distant Courtyard Arcade Perimeter */}
      {[-12, -8, -4, 0, 4, 8, 12].map((x, idx) => (
        <mesh key={idx} position={[x, 2.3, -133.5]}>
          <boxGeometry args={[0.65, 4.6, 0.7]} />
          <meshStandardMaterial color="#545648" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 4.75, -133.5]}>
        <boxGeometry args={[26, 0.7, 0.75]} />
        <meshStandardMaterial color="#676a59" roughness={0.84} />
      </mesh>

      {/* Foreground Hero Fanous Lantern */}
      <FanousLantern
        position={[HERO_ORIGIN.x, HERO_ORIGIN.y + 1.05, HERO_ORIGIN.z]}
        scale={1.18}
        chainLength={0.7}
        lit={finaleLit}
        emissiveIntensity={finaleLit ? 2.4 : 0.25}
        reducedMotion={reducedMotion}
        onInteract={handleLightHero}
      />

      {/* Clear physical "Click here" plaque mounted on foreground lamp until lit */}
      {!finaleLit && (
        <ClickHerePlaque
          position={[0, 1.68, -113.9]}
          rotation={[0.04, 0, 0]}
          size={[0.68, 0.21]}
          stemPosition={[0, 0, -0.15]}
          stemRotation={[Math.PI / 2, 0, 0]}
          stemLength={0.26}
          hitSize={[1.1, 0.9, 0.45]}
          onActivate={handleLightHero}
        />
      )}

      {/* Instanced 240 Lantern Bodies (Basic glowing material driven by instanceColor) */}
      <instancedMesh ref={bodiesRef} args={[undefined, undefined, specs.length]}>
        <cylinderGeometry args={[0.16, 0.12, 0.36, 6]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* Instanced Brass Caps */}
      <instancedMesh ref={capsRef} args={[undefined, undefined, specs.length]}>
        <coneGeometry args={[0.19, 0.22, 6]} />
        <meshStandardMaterial color="#a6792b" metalness={0.82} roughness={0.3} />
      </instancedMesh>

      {/* Soft Additive Atmospheric Warm Glow Halos */}
      <instancedMesh ref={halosRef} args={[undefined, undefined, specs.length]}>
        <sphereGeometry args={[0.25, 10, 10]} />
        <meshBasicMaterial
          color="#ffc566"
          transparent
          opacity={0.11}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>

      <pointLight
        position={[0, 4.2, -118]}
        intensity={finaleLit ? 22 : 4}
        distance={36}
        color="#ffbe57"
      />
    </group>
  );
}
