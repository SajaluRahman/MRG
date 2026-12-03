"use client";

import { useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { isObjectVisible } from "@/three/geometry/disposal";
import { isUiTarget } from "@/three/utils/pointerGuard";

interface FanousLanternProps {
  position?: [number, number, number];
  scale?: number;
  lit?: boolean;
  emissiveIntensity?: number;
  chainLength?: number;
  swingImpulse?: number;
  onInteract?: () => void;
  reducedMotion?: boolean;
}

/**
 * Reusable ornamental brass fanous lantern with hexagonal body, dome cap,
 * spire finial, warm glowing glass panes, and optional damped spring swing.
 */
export function FanousLantern({
  position = [0, 0, 0],
  scale = 1,
  lit = true,
  emissiveIntensity = 1.6,
  chainLength = 0.7,
  swingImpulse = 0,
  onInteract,
  reducedMotion = false,
}: FanousLanternProps) {
  const pivotRef = useRef<THREE.Group>(null);
  const lastImpulseRef = useRef<number>(0);
  const swingVelocityRef = useRef<number>(0);
  const swingAngleRef = useRef<number>(0);

  useFrame((state, delta) => {
    const pivot = pivotRef.current;
    if (!pivot || !isObjectVisible(pivot)) return;

    if (swingImpulse !== lastImpulseRef.current) {
      lastImpulseRef.current = swingImpulse;
      swingVelocityRef.current += (reducedMotion ? 0.35 : 1.9) * (Math.random() > 0.5 ? 1 : -1);
    }

    const dt = Math.min(delta, 0.05);
    // Damped spring harmonic oscillation
    const stiffness = 14;
    const damping = 2.4;
    const accel = -stiffness * swingAngleRef.current - damping * swingVelocityRef.current;
    swingVelocityRef.current += accel * dt;
    swingAngleRef.current += swingVelocityRef.current * dt;

    const ambientSway = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 1.15 + position[0] * 1.7) * 0.028;

    pivot.rotation.z = swingAngleRef.current + ambientSway;
    pivot.rotation.x = ambientSway * 0.45;
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!onInteract || isUiTarget(e)) return;
    e.stopPropagation();
    swingVelocityRef.current += reducedMotion ? 0.4 : 2.1;
    onInteract();
  };

  const handlePointerOver = () => {
    if (onInteract && typeof document !== "undefined") {
      document.body.style.cursor = "pointer";
    }
  };

  const handlePointerOut = () => {
    if (typeof document !== "undefined") {
      document.body.style.cursor = "";
    }
  };

  return (
    <group position={position} scale={scale}>
      <group ref={pivotRef}>
        {/* Suspension chain */}
        {chainLength > 0 && (
          <mesh position={[0, -chainLength * 0.5, 0]}>
            <cylinderGeometry args={[0.015, 0.015, chainLength, 6]} />
            <meshStandardMaterial color="#b98d3b" metalness={0.85} roughness={0.28} />
          </mesh>
        )}

        <group
          position={[0, -chainLength - 0.38, 0]}
          onClick={handleClick}
          onPointerOver={handlePointerOver}
          onPointerOut={handlePointerOut}
        >
          {/* Finial spire & brass ring */}
          <mesh position={[0, 0.44, 0]}>
            <torusGeometry args={[0.045, 0.012, 8, 16]} />
            <meshStandardMaterial color="#c99b42" metalness={0.85} roughness={0.25} />
          </mesh>

          {/* Dome cap */}
          <mesh position={[0, 0.31, 0]}>
            <coneGeometry args={[0.21, 0.22, 6]} />
            <meshStandardMaterial color="#b38332" metalness={0.82} roughness={0.3} />
          </mesh>

          {/* Upper collar */}
          <mesh position={[0, 0.19, 0]}>
            <cylinderGeometry args={[0.23, 0.2, 0.05, 6]} />
            <meshStandardMaterial color="#c99b42" metalness={0.85} roughness={0.25} />
          </mesh>

          {/* Glowing inner glass core */}
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.175, 0.135, 0.38, 6]} />
            <meshStandardMaterial
              color={lit ? "#ffe7ad" : "#706657"}
              emissive={lit ? "#ffaa3b" : "#000000"}
              emissiveIntensity={lit ? emissiveIntensity : 0}
              roughness={0.22}
              metalness={0.1}
              transparent
              opacity={lit ? 0.94 : 0.65}
            />
          </mesh>

          {/* Brass corner ribs */}
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const angle = (idx / 6) * Math.PI * 2;
            const r = 0.175;
            return (
              <mesh
                key={idx}
                position={[Math.cos(angle) * r, -0.02, Math.sin(angle) * r]}
                rotation={[0, -angle, 0]}
              >
                <boxGeometry args={[0.022, 0.4, 0.022]} />
                <meshStandardMaterial color="#a6792b" metalness={0.88} roughness={0.26} />
              </mesh>
            );
          })}

          {/* Base tray & pendant tip */}
          <mesh position={[0, -0.23, 0]}>
            <cylinderGeometry args={[0.155, 0.185, 0.06, 6]} />
            <meshStandardMaterial color="#b38332" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.31, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.09, 0.12, 6]} />
            <meshStandardMaterial color="#9e7127" metalness={0.85} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
