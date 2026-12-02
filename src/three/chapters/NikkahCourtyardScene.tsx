"use client";

import { useEffect, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { ClickHerePlaque } from "@/three/components/ClickHerePlaque";
import { disposeObject3D } from "@/three/geometry/disposal";
import { getPerChapterProgress } from "@/lib/scrollStore";
import {
  countNikkahLit,
  getWorldState,
  lightAllNikkahPanels,
  lightNikkahPanel,
  useWorldSelector,
} from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import { isUiTarget } from "@/three/utils/pointerGuard";

/**
 * Chapters 7 & 8: Golden-hour courtyard with tall 5-pane ornate brass Nikkah lantern
 * (crescent finial on top) and Celebrations courtyard tint light.
 */
export function NikkahCourtyardScene() {
  const groupRef = useRef<THREE.Group>(null);
  const tintLightRef = useRef<THREE.PointLight>(null);
  const litMask = useWorldSelector((s) => s.nikkahLitMask);
  const allLit = countNikkahLit(litMask) === 5;
  const celebrationTint = useWorldSelector((s) => s.activeCelebrationTint);
  const autoScrollUnlockedRef = useRef<number>(-1);

  useEffect(() => {
    const root = groupRef.current;
    return () => disposeObject3D(root);
  }, []);

  useFrame(() => {
    // Allow scroll progress through Chapter 7 to gently ignite panels if guest scrolls past
    const p7 = getPerChapterProgress(6);
    if (p7 > 0.35) {
      const targetStep = Math.min(4, Math.floor(((p7 - 0.35) / 0.55) * 5));
      if (targetStep > autoScrollUnlockedRef.current) {
        for (let i = 0; i <= targetStep; i++) {
          if (!getWorldState().nikkahLitMask[i]) {
            lightNikkahPanel(i);
          }
        }
        autoScrollUnlockedRef.current = targetStep;
      }
    }

    // Smoothly tint the Celebrations courtyard between warm gold (Nikkah) and emerald-night (Wedding)
    if (tintLightRef.current) {
      const targetColor =
        celebrationTint === "gold"
          ? new THREE.Color("#ffb94d")
          : new THREE.Color("#25a179");
      tintLightRef.current.color.lerp(targetColor, 0.08);
    }
  });

  const handlePanelActivate = (idx: number, e: ThreeEvent<PointerEvent>) => {
    if (isUiTarget(e)) return;
    e.stopPropagation();
    const alreadyLit = getWorldState().nikkahLitMask[idx];
    if (!alreadyLit) {
      lightNikkahPanel(idx);
      ambientAudio.playQuietChime(1.0 + idx * 0.08);
    }
  };

  const handleLightLamp = () => {
    if (countNikkahLit(getWorldState().nikkahLitMask) < 5) {
      lightAllNikkahPanels();
      ambientAudio.playQuietChime(1.16);
    }
  };

  // 5 distinct radial glass panes arranged around the tall brass lantern
  const paneAngles = [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5 - Math.PI * 0.5);

  return (
    <group ref={groupRef}>
      {/* Ornate Nikkah Lantern Pedestal & 5-Light Tower (Z = -56.5) */}
      <group position={[0, 0, -56.5]}>
        {/* Carved octagon base plinth */}
        <mesh position={[0, 0.35, 0]} receiveShadow>
          <cylinderGeometry args={[1.05, 1.25, 0.7, 8]} />
          <meshStandardMaterial color="#d2c7b3" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.72, 0.92, 0.35, 8]} />
          <meshStandardMaterial color="#b38332" metalness={0.84} roughness={0.28} />
        </mesh>

        {/* Tall ornate brass lantern stem & 5 glass-paned housing */}
        <group position={[0, 2.05, 0]}>
          {/* Central glowing brass core */}
          <mesh>
            <cylinderGeometry args={[0.25, 0.25, 1.55, 10]} />
            <meshStandardMaterial
              color="#c89a3f"
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>

          {/* 5 Distinct Interactive Glass Panes */}
          {paneAngles.map((ang, idx) => {
            const r = 0.54;
            const isLit = litMask[idx];
            return (
              <group
                key={idx}
                position={[Math.cos(ang) * r, 0, Math.sin(ang) * r]}
                rotation={[0, -ang + Math.PI / 2, 0]}
                onPointerDown={(e) => handlePanelActivate(idx, e)}
                onPointerOver={(e) => {
                  if (typeof document !== "undefined") {
                    document.body.style.cursor = "pointer";
                  }
                  if (e.pointerType === "mouse") {
                    handlePanelActivate(idx, e);
                  }
                }}
                onPointerOut={() => {
                  if (typeof document !== "undefined") {
                    document.body.style.cursor = "";
                  }
                }}
              >
                {/* Brass pane frame */}
                <mesh>
                  <boxGeometry args={[0.48, 1.38, 0.06]} />
                  <meshStandardMaterial
                    color="#9d7128"
                    metalness={0.86}
                    roughness={0.28}
                  />
                </mesh>
                {/* Glass light panel */}
                <mesh position={[0, 0, 0.04]}>
                  <planeGeometry args={[0.36, 1.2]} />
                  <meshStandardMaterial
                    color={isLit ? "#fff0c4" : "#5e574c"}
                    emissive={isLit ? "#ffb240" : "#000000"}
                    emissiveIntensity={isLit ? 2.1 : 0}
                    roughness={0.2}
                  />
                </mesh>
              </group>
            );
          })}

          {/* Upper brass canopy & crescent finial */}
          <mesh position={[0, 0.95, 0]}>
            <coneGeometry args={[0.82, 0.65, 5]} />
            <meshStandardMaterial color="#b38332" metalness={0.86} roughness={0.26} />
          </mesh>
          <mesh position={[0, 1.42, 0]}>
            <cylinderGeometry args={[0.04, 0.07, 0.48, 8]} />
            <meshStandardMaterial color="#d4a64a" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.82, 0]} rotation={[0, 0, 0.25]}>
            <torusGeometry args={[0.21, 0.042, 10, 24, Math.PI * 1.4]} />
            <meshStandardMaterial
              color="#ebc264"
              emissive="#d4a64a"
              emissiveIntensity={0.45}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* Clear physical "Click here" plaque mounted on front of Nikkah lamp until all 5 panes are lit */}
        {!allLit && (
          <ClickHerePlaque
            position={[0, 1.44, 0.69]}
            rotation={[-0.08, 0, 0]}
            size={[0.76, 0.24]}
            stemPosition={[0, 0, -0.24]}
            stemRotation={[Math.PI / 2, 0, 0]}
            stemLength={0.44}
            hitSize={[1.2, 0.5, 0.12]}
            onActivate={handleLightLamp}
          />
        )}

        <pointLight
          position={[0, 2.3, 0.4]}
          intensity={6 + litMask.filter(Boolean).length * 3.5}
          distance={16}
          color="#ffc56e"
        />
      </group>

      {/* Chapter 8 Celebrations Courtyard Portal & Grounded Brass Braziers (Z = -67.5) */}
      <group position={[0, 0, -67.5]}>
        {[-4.2, 4.2].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            {/* Stone base plinth */}
            <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.76, 0.4, 0.76]} />
              <meshStandardMaterial color="#c9c3ba" roughness={0.8} />
            </mesh>
            {/* Courtyard portal column */}
            <mesh position={[0, 2.35, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.28, 3.9, 14]} />
              <meshStandardMaterial color="#ddd8d3" roughness={0.78} />
            </mesh>
            {/* Carved capital */}
            <mesh position={[0, 4.4, 0]} castShadow>
              <boxGeometry args={[0.78, 0.26, 0.78]} />
              <meshStandardMaterial color="#8d8f7e" roughness={0.76} />
            </mesh>

            {/* Grounded Brass Brazier on Stone Pedestal */}
            <group position={[0, 0, 1.35]}>
              <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.3, 0.38, 0.44, 8]} />
                <meshStandardMaterial color="#bdb7ae" roughness={0.82} />
              </mesh>
              <mesh position={[0, 0.64, 0]} castShadow>
                <cylinderGeometry args={[0.38, 0.24, 0.42, 12]} />
                <meshStandardMaterial color="#c9a14a" metalness={0.86} roughness={0.26} />
              </mesh>
              <mesh position={[0, 0.84, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.31, 14]} />
                <meshStandardMaterial
                  color="#ffd588"
                  emissive="#ff9f2e"
                  emissiveIntensity={1.4}
                />
              </mesh>
            </group>
          </group>
        ))}

        {/* Overhead Courtyard Arch Beam connecting portal columns */}
        <mesh position={[0, 4.78, 0]} castShadow>
          <boxGeometry args={[9.4, 0.52, 0.72]} />
          <meshStandardMaterial color="#ddd8d3" roughness={0.8} />
        </mesh>

        <pointLight
          ref={tintLightRef}
          position={[0, 3.2, 2.5]}
          intensity={16}
          distance={20}
          color="#ffb94d"
        />
      </group>
    </group>
  );
}
