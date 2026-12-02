"use client";

import { useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { getClickHerePlaqueTexture } from "@/three/materials/textures";
import { isUiTarget } from "@/three/utils/pointerGuard";

interface ClickHerePlaqueProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number];
  stemPosition?: [number, number, number];
  stemRotation?: [number, number, number];
  stemLength?: number;
  hitSize?: [number, number, number];
  label?: string;
  onActivate?: () => void;
  onPointerDown?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerMove?: (e: ThreeEvent<PointerEvent>) => void;
}

/**
 * Reusable 3D brass-mounted dark-pill "Click here" gallery plaque.
 */
export function ClickHerePlaque({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = [0.74, 0.23],
  stemPosition = [0, -0.15, -0.03],
  stemRotation = [0, 0, 0],
  stemLength = 0.14,
  hitSize,
  label = "Click here",
  onActivate,
  onPointerDown,
  onPointerMove,
}: ClickHerePlaqueProps) {
  const tex = useMemo(() => getClickHerePlaqueTexture(label), [label]);
  const interactive = Boolean(onActivate || onPointerDown || onPointerMove);

  const handleClick = onActivate
    ? (e: ThreeEvent<MouseEvent>) => {
        if (isUiTarget(e)) return;
        e.stopPropagation();
        onActivate();
      }
    : undefined;

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={handleClick}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerOver={
        interactive
          ? () => {
              if (typeof document !== "undefined") {
                document.body.style.cursor = "pointer";
              }
            }
          : undefined
      }
      onPointerOut={
        interactive
          ? () => {
              if (typeof document !== "undefined") {
                document.body.style.cursor = "";
              }
            }
          : undefined
      }
    >
      {hitSize && (
        <mesh>
          <boxGeometry args={hitSize} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      <mesh position={stemPosition} rotation={stemRotation}>
        <cylinderGeometry args={[0.012, 0.012, stemLength, 6]} />
        <meshStandardMaterial color="#c9a55b" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh>
        <planeGeometry args={size} />
        <meshBasicMaterial map={tex} transparent />
      </mesh>
    </group>
  );
}
