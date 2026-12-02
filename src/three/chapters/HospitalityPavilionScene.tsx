"use client";

import { useEffect, useMemo, useRef } from "react";
import { type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { disposeObject3D } from "@/three/geometry/disposal";
import { getCarpetTexture, getTeakTexture } from "@/three/materials/textures";
import { FanousLantern } from "@/three/components/FanousLantern";
import { ClickHerePlaque } from "@/three/components/ClickHerePlaque";
import { getWorldState, updateWorldState, useWorldSelector } from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import { isUiTarget } from "@/three/utils/pointerGuard";

/**
 * Chapter 10: Malabar Hospitality Pavilion.
 * Low carved teak table resting on a woven rug, hammered brass tray with
 * brass gulabpash (rose-water vessel), kahwa pot, brass cups, dates bowl,
 * folded linen cloth, and three overhead hospitality lanterns.
 */
export function HospitalityPavilionScene() {
  const groupRef = useRef<THREE.Group>(null);
  const lampsLit = useWorldSelector((s) => s.hospitalityLampsLit);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const teakTex = useMemo(() => getTeakTexture(), []);
  const carpetTex = useMemo(() => getCarpetTexture(), []);

  useEffect(() => {
    const root = groupRef.current;
    return () => disposeObject3D(root);
  }, []);

  const toggleHospitalityLamps = () => {
    const cur = getWorldState().hospitalityLampsLit;
    const next = cur >= 3 ? 1 : cur + 1;
    ambientAudio.playQuietChime(1.08 + next * 0.08);
    updateWorldState({ hospitalityLampsLit: next });
  };

  const handlePavilionInteract = (e: ThreeEvent<MouseEvent>) => {
    if (isUiTarget(e)) return;
    e.stopPropagation();
    toggleHospitalityLamps();
  };

  const showClickCue = lampsLit < 3;

  return (
    <group ref={groupRef} position={[0, 0, -83.4]}>
      {/* Woven dining rug sitting cleanly above ContinuousEstateGround */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.4, 4.2]} />
        <meshStandardMaterial map={carpetTex} roughness={0.92} />
      </mesh>

      {/* Three Overhead Pavilion Hospitality Lanterns */}
      {[-1.35, 0, 1.35].map((lx, idx) => (
        <FanousLantern
          key={idx}
          position={[lx, 3.65, -0.2]}
          scale={0.78}
          chainLength={0.65}
          lit={idx < lampsLit}
          emissiveIntensity={idx < lampsLit ? 1.8 : 0.05}
          onInteract={toggleHospitalityLamps}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Clear "Click here" plaque at the center hanging lantern until all 3 lamps are lit */}
      {showClickCue && (
        <ClickHerePlaque
          position={[0, 2.66, 0.04]}
          rotation={[-0.12, 0, 0]}
          size={[0.56, 0.175]}
          stemPosition={[0, 0, -0.12]}
          stemRotation={[Math.PI / 2, 0, 0]}
          stemLength={0.2}
          hitSize={[0.9, 0.45, 0.2]}
          onActivate={toggleHospitalityLamps}
        />
      )}

      {/* Low Carved Teak Hospitality Table */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.1, 2.3]} />
          <meshStandardMaterial map={teakTex} roughness={0.58} />
        </mesh>
        {[
          [-1.4, -0.9],
          [1.4, -0.9],
          [-1.4, 0.9],
          [1.4, 0.9],
        ].map(([lx, lz], i) => (
          <mesh key={i} position={[lx, 0.35, lz]} castShadow>
            <cylinderGeometry args={[0.09, 0.07, 0.7, 10]} />
            <meshStandardMaterial map={teakTex} roughness={0.65} />
          </mesh>
        ))}

        {/* Folded Stone-Linen & Sage Cloth */}
        <group position={[-1.25, 0.79, 0.25]} rotation={[0, 0.18, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.045, 0.68]} />
            <meshStandardMaterial color="#ddd8d3" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.032, 0]}>
            <boxGeometry args={[0.14, 0.015, 0.7]} />
            <meshStandardMaterial color="#8d8f7e" roughness={0.78} />
          </mesh>
        </group>

        {/* Small Bowl of Rose Water on right */}
        <group position={[1.26, 0.82, 0.22]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.2, 0.13, 0.14, 18]} />
            <meshStandardMaterial color="#c9a555" metalness={0.86} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.17, 18]} />
            <meshStandardMaterial color="#e5c7c4" roughness={0.18} metalness={0.12} />
          </mesh>
        </group>

        {/* Large Hammered Brass Hospitality Tray */}
        <group
          position={[0, 0.79, 0]}
          onClick={handlePavilionInteract}
          onPointerOver={() => {
            if (typeof document !== "undefined") document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            if (typeof document !== "undefined") document.body.style.cursor = "";
          }}
        >
          <mesh receiveShadow castShadow>
            <cylinderGeometry args={[0.96, 0.84, 0.06, 36]} />
            <meshStandardMaterial color="#c9a14a" metalness={0.88} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.94, 0.032, 10, 36]} />
            <meshStandardMaterial color="#dfb65d" metalness={0.9} roughness={0.2} />
          </mesh>

          {/* Slender Brass Gulabpash (Rose-water sprinkler) */}
          <group position={[-0.38, 0.04, -0.18]}>
            <mesh position={[0, 0.08, 0]} castShadow>
              <sphereGeometry args={[0.13, 16, 12]} />
              <meshStandardMaterial color="#d4aa52" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.28, 0]} castShadow>
              <cylinderGeometry args={[0.024, 0.055, 0.28, 12]} />
              <meshStandardMaterial color="#d4aa52" metalness={0.9} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.44, 0]}>
              <sphereGeometry args={[0.036, 10, 10]} />
              <meshStandardMaterial color="#e6c373" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>

          {/* Brass Kahwa / Sulaimani Pot */}
          <group position={[0.18, 0.04, -0.15]}>
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.17, 0.28, 16]} />
              <meshStandardMaterial color="#c99f44" metalness={0.88} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0.31, 0]}>
              <coneGeometry args={[0.11, 0.14, 16]} />
              <meshStandardMaterial color="#dfb65d" metalness={0.88} roughness={0.24} />
            </mesh>
            <mesh position={[0.16, 0.18, 0]} rotation={[0, 0, -0.65]}>
              <cylinderGeometry args={[0.015, 0.028, 0.16, 8]} />
              <meshStandardMaterial color="#d4aa52" metalness={0.88} roughness={0.24} />
            </mesh>
          </group>

          {/* Brass Bowl of Medjool Dates */}
          <group position={[-0.08, 0.08, 0.34]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.21, 0.13, 0.12, 18]} />
              <meshStandardMaterial color="#c9a14a" metalness={0.86} roughness={0.25} />
            </mesh>
            {[
              [-0.06, 0.06, 0.02],
              [0.05, 0.06, -0.04],
              [0.0, 0.09, 0.04],
              [-0.02, 0.06, -0.06],
            ].map(([dx, dy, dz], idx) => (
              <mesh key={idx} position={[dx, dy, dz]} rotation={[0.3 * idx, idx, 0.4]}>
                <capsuleGeometry args={[0.032, 0.045, 4, 8]} />
                <meshStandardMaterial color="#4e2618" roughness={0.48} />
              </mesh>
            ))}
          </group>

          {/* Three Hospitality Tea Cups */}
          {[
            [0.44, 0.09, 0.25],
            [0.62, 0.09, 0.1],
            [0.32, 0.09, 0.44],
          ].map(([cx, cy, cz], idx) => (
            <mesh key={idx} position={[cx, cy, cz]} castShadow>
              <cylinderGeometry args={[0.058, 0.042, 0.11, 14]} />
              <meshStandardMaterial color="#dfb65d" metalness={0.88} roughness={0.22} />
            </mesh>
          ))}
        </group>

        {/* Tabletop brass-stand "Click here" plaque in front of the hammered brass tray */}
        {showClickCue && (
          <ClickHerePlaque
            position={[0, 0.92, 1.06]}
            rotation={[-0.36, 0, 0]}
            size={[0.56, 0.175]}
            stemPosition={[0, -0.15, -0.028]}
            stemLength={0.14}
            hitSize={[0.95, 0.36, 0.22]}
            onActivate={toggleHospitalityLamps}
          />
        )}
      </group>

      <pointLight
        position={[0, 3.0, 0.8]}
        intensity={4 + lampsLit * 4.5}
        distance={13}
        color="#ffd28a"
      />
    </group>
  );
}

