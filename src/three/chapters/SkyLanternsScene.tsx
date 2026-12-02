"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { disposeObject3D } from "@/three/geometry/disposal";
import { useWorldSelector } from "@/lib/worldState";

interface LanternDriftSpec {
  baseX: number;
  baseY: number;
  baseZ: number;
  speed: number;
  phase: number;
  scale: number;
}

/**
 * Chapter 1: Misty Wayanad hill dawn with warm brass fanous lanterns drifting upward.
 * Designed to mount instantaneously on cold load while the mosque warms behind the mist.
 */
export function SkyLanternsScene() {
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const instancedBodyRef = useRef<THREE.InstancedMesh>(null);
  const instancedCapRef = useRef<THREE.InstancedMesh>(null);

  const specs = useMemo<LanternDriftSpec[]>(() => {
    const items: LanternDriftSpec[] = [];
    for (let i = 0; i < 26; i++) {
      const spreadX = ((i * 37) % 100) / 100 - 0.5;
      const spreadY = ((i * 53) % 100) / 100;
      const spreadZ = ((i * 29) % 100) / 100;
      items.push({
        baseX: spreadX * 24,
        baseY: 16 + spreadY * 14,
        baseZ: 36 + spreadZ * 18,
        speed: 0.35 + (i % 5) * 0.11,
        phase: i * 0.85,
        scale: 0.65 + (i % 4) * 0.22,
      });
    }
    return items;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const root = groupRef.current;
    return () => disposeObject3D(root);
  }, []);

  useFrame((state) => {
    const body = instancedBodyRef.current;
    const cap = instancedCapRef.current;
    if (!body || !cap) return;

    const t = state.clock.elapsedTime;
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const yCycle = reducedMotion
        ? s.baseY
        : 14 + ((s.baseY - 14 + t * s.speed) % 16);
      const swayX = reducedMotion ? 0 : Math.sin(t * 0.45 + s.phase) * 0.55;
      const swayZ = reducedMotion ? 0 : Math.cos(t * 0.35 + s.phase) * 0.35;

      dummy.position.set(s.baseX + swayX, yCycle, s.baseZ + swayZ);
      dummy.rotation.set(0, t * (reducedMotion ? 0 : 0.18) + s.phase, swayX * 0.08);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      body.setMatrixAt(i, dummy.matrix);

      dummy.position.set(s.baseX + swayX, yCycle + 0.32 * s.scale, s.baseZ + swayZ);
      dummy.updateMatrix();
      cap.setMatrixAt(i, dummy.matrix);
    }
    body.instanceMatrix.needsUpdate = true;
    cap.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      {/* Warm dawn light glow from horizon */}
      <pointLight position={[0, 22, 46]} intensity={14} distance={40} color="#ffd18a" />

      {/* Instanced glowing glass bodies */}
      <instancedMesh ref={instancedBodyRef} args={[undefined, undefined, specs.length]}>
        <cylinderGeometry args={[0.18, 0.14, 0.42, 6]} />
        <meshStandardMaterial
          color="#ffe7ad"
          emissive="#ffae42"
          emissiveIntensity={1.9}
          roughness={0.25}
        />
      </instancedMesh>

      {/* Instanced brass caps */}
      <instancedMesh ref={instancedCapRef} args={[undefined, undefined, specs.length]}>
        <coneGeometry args={[0.22, 0.24, 6]} />
        <meshStandardMaterial color="#b38332" metalness={0.82} roughness={0.3} />
      </instancedMesh>

      {/* Soft translucent mist layers beneath the dawn sky */}
      <mesh position={[0, 14.5, 42]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[70, 44]} />
        <meshBasicMaterial color="#e5d9c6" transparent opacity={0.14} depthWrite={false} />
      </mesh>
    </group>
  );
}
