"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { FanousLantern } from "@/three/components/FanousLantern";
import { disposeObject3D } from "@/three/geometry/disposal";
import { createBakedGirihPattern } from "@/three/geometry/girih";
import {
  getPlasterTexture,
  getStonePaverTexture,
  getTeakTexture,
} from "@/three/materials/textures";
import { getPerChapterProgress } from "@/lib/scrollStore";
import { getWorldState, updateWorldState, useWorldSelector } from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import { isUiTarget } from "@/three/utils/pointerGuard";

const ARCH_VOUSSOIR_COUNT = 15;

interface DoorPanelProps {
  side: "left" | "right";
  teakTex: THREE.CanvasTexture;
}

function CarvedTeakDoorLeaf({ side, teakTex }: DoorPanelProps) {
  const dir = side === "left" ? 1 : -1;
  return (
    <group position={[dir * 0.875, 1.84, 0]}>
      {/* Main carved teak door plank */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.72, 3.64, 0.1]} />
        <meshStandardMaterial map={teakTex} roughness={0.62} />
      </mesh>
      {/* Vertical outer & inner stiles */}
      <mesh position={[-0.78, 0, 0.055]} castShadow>
        <boxGeometry args={[0.14, 3.64, 0.04]} />
        <meshStandardMaterial color="#58341b" roughness={0.58} />
      </mesh>
      <mesh position={[0.78, 0, 0.055]} castShadow>
        <boxGeometry args={[0.14, 3.64, 0.04]} />
        <meshStandardMaterial color="#58341b" roughness={0.58} />
      </mesh>
      {/* Recessed geometric panel mouldings */}
      {[0.95, 0, -0.95].map((py, idx) => (
        <group key={idx} position={[0, py, 0.055]}>
          <mesh castShadow>
            <boxGeometry args={[1.18, 0.72, 0.03]} />
            <meshStandardMaterial color="#673e21" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.88, 0.44, 0.025]} />
            <meshStandardMaterial color="#875532" roughness={0.6} />
          </mesh>
          {/* Brass stud rosettes */}
          {[-0.5, 0.5].map((bx, bIdx) => (
            <mesh key={bIdx} position={[bx, 0, 0.032]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.038, 0.044, 0.028, 10]} />
              <meshStandardMaterial color="#c9a55b" metalness={0.82} roughness={0.28} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Brass door handle ring */}
      <mesh position={[dir * 0.56, -0.15, 0.095]} castShadow>
        <torusGeometry args={[0.1, 0.018, 8, 18]} />
        <meshStandardMaterial color="#d4b064" metalness={0.86} roughness={0.24} />
      </mesh>
    </group>
  );
}

/**
 * Chapter 4 3D stage: Limestone threshold apron at Z = 9.85, radial pre-baked girih
 * inlay floor pattern, horseshoe arch portal at Z = 7.12, scroll-opening carved teak
 * double doors hinged at X = +-1.75 / Z = 7.52, and three chime-enabled Fanous lanterns.
 */
export function ThresholdScene() {
  const groupRef = useRef<THREE.Group>(null);
  const leftDoorHingeRef = useRef<THREE.Group>(null);
  const rightDoorHingeRef = useRef<THREE.Group>(null);
  const doorAngleRef = useRef(0);
  const lastTraceUpdateRef = useRef(0);

  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const doorLanternSwings = useWorldSelector((s) => s.doorLanternSwings);

  const plasterTex = useMemo(() => getPlasterTexture(), []);
  const teakTex = useMemo(() => getTeakTexture(), []);
  const apronTex = useMemo(() => getStonePaverTexture([4, 2.5]), []);
  const girih = useMemo(() => createBakedGirihPattern(3.15), []);

  const voussoirs = useMemo(() => {
    const list: Array<{
      x: number;
      y: number;
      rotZ: number;
      alt: boolean;
    }> = [];
    // Horseshoe arch span slightly tighter toward the springline
    const radius = 2.02;
    const centerY = 2.95;
    for (let i = 0; i < ARCH_VOUSSOIR_COUNT; i++) {
      const t = i / (ARCH_VOUSSOIR_COUNT - 1);
      const angle = THREE.MathUtils.lerp(-Math.PI * 0.14, Math.PI * 1.14, t);
      list.push({
        x: Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
        rotZ: angle - Math.PI / 2,
        alt: i % 2 === 0,
      });
    }
    return list;
  }, []);

  useEffect(() => {
    const root = groupRef.current;
    return () => {
      girih.geometry.dispose();
      girih.material.dispose();
      disposeObject3D(root);
    };
  }, [girih]);

  useFrame(() => {
    const p = getPerChapterProgress(3);
    const manual = getWorldState().girihManualReveal;
    const targetReveal = Math.max(Math.min(1, p * 1.15), manual);
    girih.material.uniforms.uReveal.value = THREE.MathUtils.lerp(
      girih.material.uniforms.uReveal.value,
      Math.max(0.08, targetReveal),
      reducedMotion ? 0.35 : 0.14
    );

    const openTarget = THREE.MathUtils.clamp((p - 0.12) / 0.72, 0, 1) * 1.36;
    doorAngleRef.current = THREE.MathUtils.lerp(
      doorAngleRef.current,
      openTarget,
      reducedMotion ? 0.35 : 0.12
    );

    if (leftDoorHingeRef.current) {
      leftDoorHingeRef.current.rotation.y = doorAngleRef.current;
    }
    if (rightDoorHingeRef.current) {
      rightDoorHingeRef.current.rotation.y = -doorAngleRef.current;
    }
  });

  const handleFloorPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (isUiTarget(e)) return;
    const now = performance.now();
    if (now - lastTraceUpdateRef.current < 45) return;
    lastTraceUpdateRef.current = now;
    updateWorldState((prev) => ({
      ...prev,
      girihManualReveal: Math.min(1, prev.girihManualReveal + 0.08),
    }));
  };

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    if (isUiTarget(e)) return;
    e.stopPropagation();
    updateWorldState((prev) => ({
      ...prev,
      girihManualReveal: Math.min(1, Math.max(prev.girihManualReveal + 0.28, 0.45)),
    }));
    ambientAudio.playQuietChime(1.06);
  };

  const ringLantern = (idx: 0 | 1 | 2, pitch: number) => {
    updateWorldState((prev) => {
      const next: [number, number, number] = [...prev.doorLanternSwings] as [
        number,
        number,
        number
      ];
      next[idx] = performance.now();
      return { ...prev, doorLanternSwings: next };
    });
    ambientAudio.playQuietChime(pitch);
  };

  return (
    <group ref={groupRef}>
      {/* Raised honed limestone threshold apron slab centered ahead of doorway (top Y = 0.05) */}
      <mesh
        position={[0, 0.025, 9.2]}
        receiveShadow
        onPointerMove={handleFloorPointerMove}
        onClick={handleFloorClick}
      >
        <boxGeometry args={[8.8, 0.05, 4.6]} />
        <meshStandardMaterial map={apronTex} roughness={0.84} />
      </mesh>

      {/* Radial pre-baked Islamic geometric girih floor pattern cleanly centered ahead of doors */}
      <lineSegments
        position={[0, 0.058, 9.25]}
        geometry={girih.geometry}
        material={girih.material}
      />

      {/* Horseshoe Arch Masonry Portal Wall at Z = 7.12 enclosing prayer hall facade */}
      <group position={[0, 0, 7.12]}>
        {/* Left & Right flank masonry piers and outer hall connecting walls */}
        <mesh position={[-3.32, 2.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.16, 5.56, 0.72]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>
        <mesh position={[3.32, 2.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.16, 5.56, 0.72]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>

        {/* Sculpted doorway stone jamb pilasters at X = +-1.9 */}
        {[-1.92, 1.92].map((jx, i) => (
          <group key={i} position={[jx, 0, 0.16]}>
            <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.38, 3.0, 0.56]} />
              <meshStandardMaterial color="#8d8f7e" roughness={0.84} />
            </mesh>
            <mesh position={[0, 0.18, 0]} castShadow>
              <boxGeometry args={[0.5, 0.36, 0.68]} />
              <meshStandardMaterial color="#7b7d6e" roughness={0.86} />
            </mesh>
          </group>
        ))}

        {/* Upper portal masonry header closing neatly up to Prayer Hall ceiling at Y = 5.55 */}
        <mesh position={[0, 5.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[9.8, 0.8, 0.72]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>

        {/* Horseshoe arch radial stone voussoirs */}
        {voussoirs.map((v, i) => (
          <mesh
            key={i}
            position={[v.x, v.y, 0.08]}
            rotation={[0, 0, v.rotZ]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.42, 0.38, 0.78]} />
            <meshStandardMaterial
              color={v.alt ? "#ddd8d3" : "#8d8f7e"}
              roughness={0.78}
            />
          </mesh>
        ))}

        {/* Carved teak lintel transom bar */}
        <mesh position={[0, 3.74, 0.06]} castShadow>
          <boxGeometry args={[3.72, 0.16, 0.54]} />
          <meshStandardMaterial map={teakTex} roughness={0.58} />
        </mesh>
      </group>

      {/* Hinged Double Carved Teak Doors */}
      <group ref={leftDoorHingeRef} position={[-1.75, 0.05, 7.52]}>
        <CarvedTeakDoorLeaf side="left" teakTex={teakTex} />
      </group>
      <group ref={rightDoorHingeRef} position={[1.75, 0.05, 7.52]}>
        <CarvedTeakDoorLeaf side="right" teakTex={teakTex} />
      </group>

      {/* Three flanking & central brass Fanous lanterns framed cleanly in doorway */}
      <FanousLantern
        position={[-2.25, 3.65, 8.2]}
        scale={0.76}
        chainLength={0.62}
        emissiveIntensity={1.6}
        swingImpulse={doorLanternSwings[0]}
        onInteract={() => ringLantern(0, 0.94)}
        reducedMotion={reducedMotion}
      />
      <FanousLantern
        position={[0, 4.35, 8.1]}
        scale={0.84}
        chainLength={0.42}
        emissiveIntensity={1.75}
        swingImpulse={doorLanternSwings[1]}
        onInteract={() => ringLantern(1, 1.0)}
        reducedMotion={reducedMotion}
      />
      <FanousLantern
        position={[2.25, 3.65, 8.2]}
        scale={0.76}
        chainLength={0.62}
        emissiveIntensity={1.6}
        swingImpulse={doorLanternSwings[2]}
        onInteract={() => ringLantern(2, 1.08)}
        reducedMotion={reducedMotion}
      />

      {/* Warm brass doorway accent bounce */}
      <pointLight position={[0, 3.8, 8.4]} intensity={11} distance={14} color="#ffdfa3" />
    </group>
  );
}
