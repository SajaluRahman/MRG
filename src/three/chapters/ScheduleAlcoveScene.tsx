"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { disposeObject3D } from "@/three/geometry/disposal";
import { getPlasterTexture, getTeakTexture } from "@/three/materials/textures";
import { FanousLantern } from "@/three/components/FanousLantern";
import { useWorldSelector } from "@/lib/worldState";

/**
 * Chapter 11: Schedule & Etiquette Alcove.
 * Displays two triads of hanging brass lanterns representing Day 1 (Nikkah) and Day 2 (Wedding),
 * plus a central brass geometric star medallion that rotates smoothly per selected guide tab.
 */
export function ScheduleAlcoveScene() {
  const groupRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.Group>(null);
  const activeTab = useWorldSelector((s) => s.activeScheduleTab);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);

  const plasterTex = useMemo(() => getPlasterTexture(), []);
  const teakTex = useMemo(() => getTeakTexture(), []);

  useEffect(() => {
    const root = groupRef.current;
    return () => disposeObject3D(root);
  }, []);

  useFrame((state) => {
    if (!starRef.current) return;
    const targetRot =
      activeTab === "nikkah" ? -0.45 : activeTab === "wedding" ? 0.45 : 0;
    const subtleIdle = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.7) * 0.06;
    starRef.current.rotation.y = THREE.MathUtils.lerp(
      starRef.current.rotation.y,
      targetRot + subtleIdle,
      0.08
    );
  });

  const leftTriad: Array<[number, number, number]> = [
    [-2.5, 4.1, -94.0],
    [-1.55, 4.45, -94.3],
    [-0.65, 4.65, -94.5],
  ];
  const rightTriad: Array<[number, number, number]> = [
    [0.65, 4.65, -94.5],
    [1.55, 4.45, -94.3],
    [2.5, 4.1, -94.0],
  ];

  const leftLit = activeTab === "nikkah" || activeTab === "wayanad";
  const rightLit = activeTab === "wedding" || activeTab === "wayanad";

  return (
    <group ref={groupRef}>
      {/* Open Alcove Portal Arch at Z = -96.2 framing the Reflecting Pool Garden beyond */}
      <mesh position={[-3.35, 2.5, -96.2]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 5.0, 0.55]} />
        <meshStandardMaterial map={plasterTex} color="#767869" roughness={0.84} />
      </mesh>
      <mesh position={[3.35, 2.5, -96.2]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 5.0, 0.55]} />
        <meshStandardMaterial map={plasterTex} color="#767869" roughness={0.84} />
      </mesh>
      <mesh position={[0, 4.95, -96.2]} castShadow receiveShadow>
        <boxGeometry args={[8.6, 0.72, 0.58]} />
        <meshStandardMaterial map={plasterTex} color="#767869" roughness={0.84} />
      </mesh>
      <mesh position={[-3.3, 2.5, -94.5]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 5.0, 3.6]} />
        <meshStandardMaterial map={plasterTex} color="#8d8f7e" roughness={0.82} />
      </mesh>
      <mesh position={[3.3, 2.5, -94.5]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 5.0, 3.6]} />
        <meshStandardMaterial map={plasterTex} color="#8d8f7e" roughness={0.82} />
      </mesh>

      {/* Day 1 Nikkah Lantern Triad (Left) */}
      {leftTriad.map((pos, idx) => (
        <FanousLantern
          key={`l-${idx}`}
          position={pos}
          scale={0.76}
          chainLength={0.7}
          lit={leftLit}
          emissiveIntensity={leftLit ? 1.85 : 0.12}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Day 2 Wedding Lantern Triad (Right) */}
      {rightTriad.map((pos, idx) => (
        <FanousLantern
          key={`r-${idx}`}
          position={pos}
          scale={0.76}
          chainLength={0.7}
          lit={rightLit}
          emissiveIntensity={rightLit ? 1.85 : 0.12}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Pedestal & Geometric Brass Star Medallion */}
      <group position={[0, 0, -93.0]}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.55, 0.88, 8]} />
          <meshStandardMaterial map={teakTex} roughness={0.62} />
        </mesh>

        <group ref={starRef} position={[0, 1.15, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.07, 12]} />
            <meshStandardMaterial
              color="#d4aa52"
              emissive="#8a6725"
              emissiveIntensity={0.25}
              metalness={0.88}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <boxGeometry args={[0.32, 0.32, 0.025]} />
            <meshStandardMaterial color="#ddd8d3" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.045]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.32, 0.32, 0.025]} />
            <meshStandardMaterial color="#ddd8d3" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      </group>

      <pointLight
        position={[0, 3.4, -92.6]}
        intensity={14}
        distance={14}
        color="#ffca74"
      />
    </group>
  );
}

