"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { INVITATION_CONFIG, type StoryMoment } from "@/config/invitation";
import { disposeObject3D } from "@/three/geometry/disposal";
import {
  getPlasterTexture,
  getStoryStandInTexture,
  getTeakTexture,
} from "@/three/materials/textures";
import { getPerChapterProgress } from "@/lib/scrollStore";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";
import { isUiTarget } from "@/three/utils/pointerGuard";

interface HangingFrameProps {
  moment: StoryMoment;
  index: number;
  xPos: number;
  isActive: boolean;
  reducedMotion: boolean;
}

function HangingStoryFrame({
  moment,
  index,
  xPos,
  isActive,
  reducedMotion,
}: HangingFrameProps) {
  const swingRef = useRef<THREE.Group>(null);
  const velRef = useRef(0);
  const angleRef = useRef(0);
  const dragStartRef = useRef<number | null>(null);
  const draggedRef = useRef(false);

  const [photoTex, setPhotoTex] = useState<THREE.Texture | null>(null);
  const standInTex = useMemo(
    () => getStoryStandInTexture(moment.placeholderMotif),
    [moment.placeholderMotif]
  );
  const teakTex = useMemo(() => getTeakTexture(), []);

  // Load approved portrait texture cleanly with upper-centered crop matching 0.90 x 1.28 canvas
  useEffect(() => {
    if (!moment.imageUrl) {
      setPhotoTex(null);
      return;
    }

    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      moment.imageUrl,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.anisotropy = 8;

        const img = tex.image as { width?: number; height?: number } | undefined;
        const imgAspect =
          img?.width && img?.height ? img.width / img.height : 0.72;
        const frameAspect = 0.9 / 1.28;
        if (imgAspect < frameAspect) {
          const repeatY = imgAspect / frameAspect;
          tex.repeat.set(1, repeatY);
          tex.offset.set(0, 1 - repeatY);
        } else if (imgAspect > frameAspect) {
          const repeatX = frameAspect / imgAspect;
          tex.repeat.set(repeatX, 1);
          tex.offset.set((1 - repeatX) * 0.5, 0);
        }

        tex.needsUpdate = true;
        loaded = tex;
        setPhotoTex(tex);
      },
      undefined,
      () => {
        // Keep fallback texture if photo fails to load
      }
    );

    return () => {
      active = false;
      if (loaded) {
        loaded.dispose();
      }
    };
  }, [moment.imageUrl]);

  useFrame((state, delta) => {
    const g = swingRef.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const stiffness = 12;
    const damping = 2.6;
    const accel = -stiffness * angleRef.current - damping * velRef.current;
    velRef.current += accel * dt;
    angleRef.current += velRef.current * dt;

    const gentleSway = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 0.9 + index * 1.3) * 0.025;
    g.rotation.z = angleRef.current + gentleSway;
    g.rotation.y = angleRef.current * 0.45;
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (isUiTarget(e)) return;
    e.stopPropagation();
    dragStartRef.current = e.clientX;
    draggedRef.current = false;
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (dragStartRef.current === null) return;
    const dx = e.clientX - dragStartRef.current;
    if (Math.abs(dx) > 6) {
      draggedRef.current = true;
      velRef.current += dx * 0.012;
      dragStartRef.current = e.clientX;
    }
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!draggedRef.current) {
      updateWorldState({
        activeStoryIndex: index,
        galleryOpen: true,
        galleryStartIndex: index,
      });
    }
    dragStartRef.current = null;
  };

  return (
    <group position={[xPos, 3.88, -37.2]}>
      <group
        ref={swingRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "grab";
        }}
        onPointerOut={() => {
          dragStartRef.current = null;
          if (typeof document !== "undefined") document.body.style.cursor = "";
        }}
      >
        {/* Brass suspension wires (compact drop so portrait sits cleanly in upper-middle clear window) */}
        <mesh position={[-0.36, -0.22, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
          <meshStandardMaterial color="#d4a64a" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0.36, -0.22, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
          <meshStandardMaterial color="#d4a64a" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Portrait Teak & Brass Frame centered around world Y = 2.74 (clear above compact bottom card) */}
        <group position={[0, -1.14, 0]} scale={isActive ? 1.05 : 0.96}>
          <mesh castShadow>
            <boxGeometry args={[1.12, 1.5, 0.09]} />
            <meshStandardMaterial map={teakTex} color="#58331d" roughness={0.62} />
          </mesh>
          {/* Brass inner bevel */}
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[1.0, 1.38, 0.05]} />
            <meshStandardMaterial
              color="#d4a64a"
              metalness={0.84}
              roughness={0.26}
              emissive={isActive ? "#b8892c" : "#000000"}
              emissiveIntensity={isActive ? 0.25 : 0}
            />
          </mesh>
          {/* Portrait Photograph Canvas */}
          <mesh position={[0, 0, 0.06]}>
            <planeGeometry args={[0.9, 1.28]} />
            <meshStandardMaterial map={photoTex ?? standInTex} roughness={0.48} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/**
 * Chapter 6: Groom & Bride Portrait Gallery in the sunlit courtyard arcade,
 * sized and positioned so both hanging frames remain clearly framed between header and bottom bar.
 */
export function StoryCourtyardScene() {
  const groupRef = useRef<THREE.Group>(null);
  const railGroupRef = useRef<THREE.Group>(null);
  const lastScrollIdxRef = useRef<number>(-1);
  const activeStoryIndex = useWorldSelector((s) => s.activeStoryIndex);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);

  const moments = INVITATION_CONFIG.storyMoments;
  const spacing = 1.78;
  const halfSpan = ((moments.length - 1) * spacing) / 2;

  const plasterTex = useMemo(() => getPlasterTexture(), []);

  useEffect(() => {
    const root = groupRef.current;
    return () => disposeObject3D(root);
  }, []);

  useFrame(() => {
    const p = getPerChapterProgress(5);
    const maxIdx = Math.max(0, moments.length - 1);
    const idx = Math.min(maxIdx, Math.max(0, Math.round(p * maxIdx)));

    if (idx !== lastScrollIdxRef.current) {
      lastScrollIdxRef.current = idx;
      if (idx !== activeStoryIndex) {
        updateWorldState({ activeStoryIndex: idx });
      }
    }

    // Subtle horizontal emphasis following active card while keeping both frames visible
    const activeFrac = maxIdx > 0 ? activeStoryIndex / maxIdx : p;
    if (railGroupRef.current) {
      const targetOffsetX = THREE.MathUtils.lerp(0.22, -0.22, activeFrac);
      railGroupRef.current.position.x = THREE.MathUtils.lerp(
        railGroupRef.current.position.x,
        targetOffsetX,
        0.1
      );
    }
  });

  // Jasmine garland clusters centered symmetrically along the portrait rail
  const jasmineBeads = useMemo(() => {
    const items: Array<{ x: number; y: number; isLeaf: boolean }> = [];
    const span = moments.length * spacing + 2.0;
    for (let i = 0; i < 36; i++) {
      const t = i / 35;
      const x = -span * 0.5 + t * span;
      const sag = -Math.abs(Math.sin(t * Math.PI * moments.length)) * 0.14;
      items.push({ x, y: 3.82 + sag, isLeaf: i % 3 === 0 });
    }
    return items;
  }, [moments.length]);

  return (
    <group ref={groupRef}>
      {/* Arched Courtyard Arcade Backdrop with open central gateway passage at X = 0 */}
      <group position={[0, 0, -42.5]}>
        {[-9, -6, -3, 0, 3, 6, 9].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[-1.4, 2.2, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.55, 4.4, 0.65]} />
              <meshStandardMaterial map={plasterTex} roughness={0.8} />
            </mesh>
            {x === 9 && (
              <mesh position={[1.4, 2.2, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.55, 4.4, 0.65]} />
                <meshStandardMaterial map={plasterTex} roughness={0.8} />
              </mesh>
            )}
            <mesh position={[0, 4.45, 0]} castShadow>
              <boxGeometry args={[3.0, 0.85, 0.65]} />
              <meshStandardMaterial map={plasterTex} roughness={0.8} />
            </mesh>
            {x !== 0 && (
              <mesh position={[0, 2.0, -0.35]}>
                <planeGeometry args={[2.3, 4.0]} />
                <meshStandardMaterial color="#585b4c" roughness={0.9} />
              </mesh>
            )}
          </group>
        ))}
      </group>

      {/* Centered Portrait Rail + Jasmine Garland + Hanging Groom & Bride Frames */}
      <group ref={railGroupRef}>
        <mesh position={[0, 3.9, -37.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry
            args={[0.045, 0.045, moments.length * spacing + 2.0, 8]}
          />
          <meshStandardMaterial color="#58341e" roughness={0.6} />
        </mesh>

        {jasmineBeads.map((b, i) => (
          <mesh key={i} position={[b.x, b.y, -37.16]}>
            <sphereGeometry args={[b.isLeaf ? 0.085 : 0.068, 7, 7]} />
            <meshStandardMaterial
              color={b.isLeaf ? "#276443" : "#f7f3eb"}
              roughness={0.72}
            />
          </mesh>
        ))}

        {moments.map((moment, idx) => (
          <HangingStoryFrame
            key={moment.id}
            moment={moment}
            index={idx}
            xPos={idx * spacing - halfSpan}
            isActive={idx === activeStoryIndex}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>

      {/* Warm sunlit courtyard bounce */}
      <pointLight position={[0, 5.2, -34]} intensity={14} distance={22} color="#fff1d2" />
    </group>
  );
}
