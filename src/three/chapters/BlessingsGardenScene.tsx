"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { disposeObject3D } from "@/three/geometry/disposal";
import { getTeakTexture, getWaterRippleBumpTexture } from "@/three/materials/textures";
import { ClickHerePlaque } from "@/three/components/ClickHerePlaque";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import { isUiTarget } from "@/three/utils/pointerGuard";

interface PetalParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  settled: boolean;
  scale: number;
}

const PETAL_POOL_SIZE = 96;

const KEEPSAKE_LANTERNS = [
  { x: -2.6, z: -103.0, phase: 0.4 },
  { x: -0.9, z: -106.2, phase: 1.5 },
  { x: 0.6, z: -103.6, phase: 2.3 },
  { x: 2.4, z: -105.8, phase: 3.2 },
  { x: 1.4, z: -104.2, phase: 4.1 },
];

/**
 * Chapter 12: Family Blessings & Memory Keepsake Garden.
 * Night garden pavilion beside a calm rippling reflecting pool with floating brass water lanterns
 * and rose/jasmine petals drifting onto the water on tap or drag.
 */
export function BlessingsGardenScene() {
  const groupRef = useRef<THREE.Group>(null);
  const petalsMeshRef = useRef<THREE.InstancedMesh>(null);
  const lastBurstRef = useRef<number>(0);
  const nextPoolIndexRef = useRef<number>(0);

  const burstCounter = useWorldSelector((s) => s.localPetalBurstCounter);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const waterBump = useMemo(() => getWaterRippleBumpTexture(), []);
  const teakTex = useMemo(() => getTeakTexture(), []);

  const particles = useMemo<PetalParticle[]>(() => {
    const arr: PetalParticle[] = [];
    for (let i = 0; i < PETAL_POOL_SIZE; i++) {
      const seed = (i * 17) % 100;
      const settled = i < 24;
      arr.push({
        x: (seed / 100 - 0.5) * 6.5,
        y: settled ? 0.2 : -10,
        z: -104.8 + (((i * 29) % 100) / 100 - 0.5) * 4.8,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: Math.PI / 2,
        ry: i * 0.7,
        rz: 0,
        settled,
        scale: settled ? 0.85 : 0,
      });
    }
    return arr;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const spawnPetals = (originX: number, originZ: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const idx = nextPoolIndexRef.current % PETAL_POOL_SIZE;
      nextPoolIndexRef.current += 1;
      const p = particles[idx];
      p.x = originX + (Math.random() - 0.5) * 1.4;
      p.y = 2.1 + Math.random() * 1.2;
      p.z = originZ + (Math.random() - 0.5) * 1.1;
      p.vx = (Math.random() - 0.5) * 0.45;
      p.vy = -(0.55 + Math.random() * 0.45);
      p.vz = (Math.random() - 0.5) * 0.45;
      p.rx = Math.random() * Math.PI;
      p.ry = Math.random() * Math.PI;
      p.rz = Math.random() * Math.PI;
      p.settled = false;
      p.scale = 0.85 + Math.random() * 0.45;
    }
  };

  useEffect(() => {
    const root = groupRef.current;
    return () => disposeObject3D(root);
  }, []);

  useEffect(() => {
    if (burstCounter > lastBurstRef.current) {
      lastBurstRef.current = burstCounter;
      spawnPetals(0, -104.8, 10);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burstCounter]);

  useFrame((state, delta) => {
    const mesh = petalsMeshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    for (let i = 0; i < PETAL_POOL_SIZE; i++) {
      const p = particles[i];
      if (!p.settled && p.scale > 0) {
        if (reducedMotion) {
          p.y = 0.2;
          p.settled = true;
          p.rx = Math.PI / 2;
        } else {
          p.x += (p.vx + Math.sin(t * 2 + i) * 0.25) * dt;
          p.z += (p.vz + Math.cos(t * 1.7 + i) * 0.2) * dt;
          p.y += p.vy * dt;
          p.rx += 1.4 * dt;
          p.ry += 1.1 * dt;
          if (p.y <= 0.2) {
            p.y = 0.2;
            p.settled = true;
            p.rx = Math.PI / 2;
          }
        }
      } else if (p.settled && !reducedMotion) {
        p.x += Math.sin(t * 0.45 + i) * 0.04 * dt;
      }

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, p.rz);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  const handlePoolPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (isUiTarget(e)) return;
    e.stopPropagation();
    ambientAudio.playQuietChime(1.25);
    spawnPetals(e.point.x, e.point.z, 6);
    updateWorldState((prev) => ({
      ...prev,
      poolPetalsDrifting: prev.poolPetalsDrifting + 6,
    }));
  };

  const handlePoolPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (isUiTarget(e)) return;
    if (e.buttons > 0) {
      spawnPetals(e.point.x, e.point.z, 2);
      updateWorldState((prev) => ({
        ...prev,
        poolPetalsDrifting: prev.poolPetalsDrifting + 2,
      }));
    }
  };

  return (
    <group ref={groupRef}>
      {/* Stone Reflecting Pool Perimeter Coping Walls */}
      <mesh position={[0, 0.06, -104.8]} receiveShadow>
        <boxGeometry args={[9.4, 0.12, 6.8]} />
        <meshStandardMaterial color="#4b4e42" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.16, -108.05]} castShadow receiveShadow>
        <boxGeometry args={[9.4, 0.22, 0.34]} />
        <meshStandardMaterial color="#8d8f7e" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.16, -101.55]} castShadow receiveShadow>
        <boxGeometry args={[9.4, 0.22, 0.34]} />
        <meshStandardMaterial color="#8d8f7e" roughness={0.82} />
      </mesh>
      <mesh position={[-4.55, 0.16, -104.8]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.22, 6.8]} />
        <meshStandardMaterial color="#8d8f7e" roughness={0.82} />
      </mesh>
      <mesh position={[4.55, 0.16, -104.8]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.22, 6.8]} />
        <meshStandardMaterial color="#8d8f7e" roughness={0.82} />
      </mesh>

      {/* Calm Rippling Night Water Surface */}
      <mesh
        position={[0, 0.185, -104.8]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerDown={handlePoolPointerDown}
        onPointerMove={handlePoolPointerMove}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "";
        }}
      >
        <planeGeometry args={[8.75, 6.16]} />
        <meshStandardMaterial
          color="#1b2620"
          bumpMap={waterBump}
          bumpScale={0.015}
          metalness={0.78}
          roughness={0.1}
        />
      </mesh>

      {/* Clear "Click or drag here" floating plaque right on the reflecting pool */}
      <ClickHerePlaque
        position={[0, 0.34, -103.2]}
        rotation={[-0.38, 0, 0]}
        size={[1.05, 0.22]}
        stemPosition={[0, -0.14, -0.025]}
        stemLength={0.14}
        hitSize={[1.3, 0.45, 0.3]}
        label="Click or drag here"
        onPointerDown={handlePoolPointerDown}
        onPointerMove={handlePoolPointerMove}
      />

      {/* Garden Pavilion Columns behind the pool */}
      {[-3.4, 3.4].map((x, idx) => (
        <mesh key={idx} position={[x, 2.1, -108.2]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 4.2, 10]} />
          <meshStandardMaterial map={teakTex} roughness={0.62} />
        </mesh>
      ))}
      <mesh position={[0, 4.3, -108.2]} castShadow>
        <boxGeometry args={[7.8, 0.35, 1.1]} />
        <meshStandardMaterial map={teakTex} roughness={0.64} />
      </mesh>

      {/* Instanced Rose Petals */}
      <instancedMesh ref={petalsMeshRef} args={[undefined, undefined, PETAL_POOL_SIZE]}>
        <circleGeometry args={[0.09, 7]} />
        <meshStandardMaterial color="#df8590" roughness={0.65} side={THREE.DoubleSide} />
      </instancedMesh>

      {/* Five Serene Floating Brass Water Lanterns */}
      {KEEPSAKE_LANTERNS.map((l, idx) => (
        <group key={idx} position={[l.x, 0.21, l.z]}>
          <mesh>
            <cylinderGeometry args={[0.18, 0.15, 0.05, 8]} />
            <meshStandardMaterial map={teakTex} roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <cylinderGeometry args={[0.1, 0.08, 0.2, 6]} />
            <meshStandardMaterial
              color="#fff1c4"
              emissive="#ffaf40"
              emissiveIntensity={1.7}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}

      <pointLight position={[0, 3.6, -104.8]} intensity={10} distance={16} color="#ffbc69" />
    </group>
  );
}

