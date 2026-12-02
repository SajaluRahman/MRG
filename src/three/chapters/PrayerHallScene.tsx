"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { FanousLantern } from "@/three/components/FanousLantern";
import { ClickHerePlaque } from "@/three/components/ClickHerePlaque";
import { disposeObject3D } from "@/three/geometry/disposal";
import {
  getCarpetTexture,
  getJaliAlphaTexture,
  getPlasterTexture,
  getRoofTileTexture,
  getScrollParchmentTexture,
  getTeakTexture,
} from "@/three/materials/textures";
import { getPerChapterProgress, scrollRuntime } from "@/lib/scrollStore";
import { getWorldState, updateWorldState, useWorldSelector } from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import { isUiTarget } from "@/three/utils/pointerGuard";

const PILLAR_Z_POSITIONS = [4.5, 0.5, -3.5, -7.5, -11.5, -15.5, -19.5, -23.5];

const SCROLL_CARD_ASSETS = {
  left: {
    url: "/images/WhatsApp%20Image%202026-12-01%20at%2023.53.45.jpeg",
    sheetWidth: 0.86,
    maxHeight: 1.12,
  },
  right: {
    url: "/images/WhatsApp%20Image%202026-12-01%20at%2023.57.27.jpeg",
    sheetWidth: 0.82,
    maxHeight: 1.18,
  },
} as const;

/**
 * Custom carved Malabar teak column shaft profile via LatheGeometry:
 * tapered pedestal collar, gentle entasis shaft, turned neckings, and bell capital.
 */
function createTurnedPillarGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24, 0.0),
    new THREE.Vector2(0.24, 0.22),
    new THREE.Vector2(0.2, 0.34),
    new THREE.Vector2(0.175, 0.55),
    new THREE.Vector2(0.165, 2.4),
    new THREE.Vector2(0.145, 3.85),
    new THREE.Vector2(0.18, 4.02),
    new THREE.Vector2(0.15, 4.18),
    new THREE.Vector2(0.24, 4.42),
    new THREE.Vector2(0.26, 4.58),
    new THREE.Vector2(0.0, 4.58),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

interface ParchmentScrollProps {
  side: "left" | "right";
  xPos: number;
  unrollRef: React.MutableRefObject<number>;
  parchmentTex: THREE.CanvasTexture;
  showClickCue: boolean;
  onSelect: () => void;
}

function FamilyParchmentScroll({
  side,
  xPos,
  unrollRef,
  parchmentTex,
  showClickCue,
  onSelect,
}: ParchmentScrollProps) {
  const sheetRef = useRef<THREE.Mesh>(null);
  const frontArtworkRef = useRef<THREE.Mesh>(null);
  const bottomRodRef = useRef<THREE.Mesh>(null);
  const [cardTexture, setCardTexture] = useState<THREE.Texture | null>(null);

  const spec = SCROLL_CARD_ASSETS[side];
  const topRollerY = 1.82;

  useEffect(() => {
    let active = true;
    let loadedTex: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      spec.url,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        loadedTex = tex;
        setCardTexture(tex);
      },
      undefined,
      () => {
        // Fallback silently to ornamental parchment if image fails
      }
    );

    return () => {
      active = false;
      if (loadedTex) {
        loadedTex.dispose();
      }
    };
  }, [spec.url]);

  useFrame(() => {
    const reveal = THREE.MathUtils.clamp(unrollRef.current, 0.24, 1);
    const height = 0.24 + reveal * (spec.maxHeight - 0.24);
    const frac = Math.min(1, Math.max(0.15, height / spec.maxHeight));

    if (sheetRef.current) {
      sheetRef.current.scale.y = height;
      sheetRef.current.position.y = topRollerY - height * 0.5;
    }
    if (frontArtworkRef.current) {
      frontArtworkRef.current.scale.y = height - 0.03;
      frontArtworkRef.current.position.y = topRollerY - height * 0.5;
    }
    if (bottomRodRef.current) {
      bottomRodRef.current.position.y = topRollerY - height;
    }
    if (cardTexture) {
      cardTexture.repeat.set(1, frac);
      cardTexture.offset.set(0, 1 - frac);
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (isUiTarget(e)) return;
    e.stopPropagation();
    onSelect();
  };

  return (
    <group
      position={[xPos, 0, -21.8]}
      onClick={handleClick}
      onPointerOver={() => {
        if (typeof document !== "undefined") document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        if (typeof document !== "undefined") document.body.style.cursor = "";
      }}
    >
      {/* Invisible generous touch/click target covering stand and scroll */}
      <mesh position={[0, 1.15, 0.04]}>
        <boxGeometry args={[spec.sheetWidth + 0.3, spec.maxHeight + 0.45, 0.35]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Slender teak & stone lectern stand */}
      <mesh position={[0, 0.58, -0.06]} castShadow>
        <cylinderGeometry args={[0.04, 0.055, 1.16, 10]} />
        <meshStandardMaterial color="#6b4124" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.05, -0.06]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.3, 0.1, 12]} />
        <meshStandardMaterial color="#8d8f7e" roughness={0.82} />
      </mesh>

      {/* Top carved brass roller rod */}
      <mesh position={[0, topRollerY, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.036, 0.036, spec.sheetWidth + 0.16, 12]} />
        <meshStandardMaterial color="#c9a55b" metalness={0.8} roughness={0.28} />
      </mesh>

      {/* Parchment scroll backing plate */}
      <mesh ref={sheetRef} position={[0, 1.24, 0]} castShadow>
        <boxGeometry args={[spec.sheetWidth, 1, 0.016]} />
        <meshStandardMaterial map={parchmentTex} roughness={0.74} />
      </mesh>

      {/* High-contrast invitation card texture mapped on front face (unrolls top-down cleanly) */}
      {cardTexture && (
        <mesh ref={frontArtworkRef} position={[0, 1.24, 0.011]}>
          <planeGeometry args={[spec.sheetWidth - 0.04, 1]} />
          <meshStandardMaterial
            map={cardTexture}
            roughness={0.55}
            metalness={0.02}
          />
        </mesh>
      )}

      {/* Moving weighted bottom brass roller */}
      <mesh
        ref={bottomRodRef}
        position={[0, 0.9, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.038, 0.038, spec.sheetWidth + 0.14, 12]} />
        <meshStandardMaterial color="#c9a55b" metalness={0.8} roughness={0.28} />
      </mesh>

      {/* Clear physical "Click here" plaque right above each 3D scroll roller */}
      {showClickCue && <ClickHerePlaque position={[0, topRollerY + 0.22, 0.04]} />}
    </group>
  );
}

/**
 * Chapter 5 3D stage: Carved Malabar teak prayer hall colonnade, woven geometric floor
 * runner at Y = 0.014, coffered teak ceiling & pitched tile gable roof, backlit jali
 * bays at X = +-4.68, pointer-grazing sunlight, central carved teak rehal, interactive
 * family card scrolls (tap either to preview & unroll), and rear Z = -26.2 courtyard arch.
 */
export function PrayerHallScene() {
  const groupRef = useRef<THREE.Group>(null);
  const grazeLightRef = useRef<THREE.PointLight>(null);
  const scrollUnrollRef = useRef(0.32);

  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const activePrayerScrollModal = useWorldSelector((s) => s.activePrayerScrollModal);
  const showScrollCues = activePrayerScrollModal === null;

  const teakTex = useMemo(() => getTeakTexture(), []);
  const plasterTex = useMemo(() => getPlasterTexture(), []);
  const roofTex = useMemo(() => getRoofTileTexture(), []);
  const jaliTex = useMemo(() => getJaliAlphaTexture(), []);
  const carpetTex = useMemo(() => getCarpetTexture(), []);
  const parchmentTex = useMemo(() => getScrollParchmentTexture(), []);
  const turnedPillarGeo = useMemo(() => createTurnedPillarGeometry(), []);

  useEffect(() => {
    const root = groupRef.current;
    return () => {
      turnedPillarGeo.dispose();
      disposeObject3D(root);
    };
  }, [turnedPillarGeo]);

  useFrame(() => {
    const p = getPerChapterProgress(4);
    const manual = getWorldState().scrollsManualReveal;
    const target = Math.max(Math.min(1, 0.25 + p * 0.95), manual);
    scrollUnrollRef.current = THREE.MathUtils.lerp(
      scrollUnrollRef.current,
      target,
      reducedMotion ? 0.35 : 0.14
    );

    if (grazeLightRef.current) {
      const targetX = THREE.MathUtils.clamp(scrollRuntime.pointerX * 3.4, -3.6, 3.6);
      const targetZ = THREE.MathUtils.clamp(-11 + scrollRuntime.pointerY * 5.0, -20, -2);
      grazeLightRef.current.position.x = THREE.MathUtils.lerp(
        grazeLightRef.current.position.x,
        targetX,
        0.08
      );
      grazeLightRef.current.position.z = THREE.MathUtils.lerp(
        grazeLightRef.current.position.z,
        targetZ,
        0.08
      );
    }
  });

  const handleOpenScroll = (side: "left" | "right") => {
    updateWorldState({
      scrollsManualReveal: 1,
      activePrayerScrollModal: side,
    });
    ambientAudio.playQuietChime(side === "left" ? 0.96 : 1.04);
  };

  return (
    <group ref={groupRef}>
      {/* Central woven geometric runner carpet clearly separated at Y = 0.014 above Y = 0 ground */}
      <mesh
        position={[0, 0.014, -9.2]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[3.5, 31.2]} />
        <meshStandardMaterial
          map={carpetTex}
          roughness={0.92}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Turned Malabar Teak Columns along X = +-3.15 sitting squarely on honed stone bases */}
      {PILLAR_Z_POSITIONS.map((z, idx) => (
        <group key={`pillars-${idx}`} position={[0, 0, z]}>
          {[-3.15, 3.15].map((px, sideIdx) => (
            <group key={sideIdx} position={[px, 0, 0]}>
              <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.68, 0.42, 0.68]} />
                <meshStandardMaterial color="#8d8f7e" roughness={0.86} />
              </mesh>
              <mesh
                geometry={turnedPillarGeo}
                position={[0, 0.42, 0]}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial map={teakTex} roughness={0.56} />
              </mesh>
              <mesh position={[0, 5.14, 0]} castShadow>
                <boxGeometry args={[0.84, 0.28, 0.56]} />
                <meshStandardMaterial map={teakTex} roughness={0.58} />
              </mesh>
            </group>
          ))}

          <mesh position={[0, 5.36, 0]} castShadow>
            <boxGeometry args={[9.6, 0.34, 0.28]} />
            <meshStandardMaterial map={teakTex} roughness={0.58} />
          </mesh>
        </group>
      ))}

      {/* Longitudinal teak arcade beams along X = +-3.15 at Y = 5.26 */}
      {[-3.15, 3.15].map((bx, i) => (
        <mesh key={`longbeam-${i}`} position={[bx, 5.26, -9.5]} castShadow>
          <boxGeometry args={[0.3, 0.32, 33.0]} />
          <meshStandardMaterial map={teakTex} roughness={0.58} />
        </mesh>
      ))}

      {/* Clean recessed coffered ceiling deck + pitched Kerala Mangalore-tile gable roof */}
      <mesh position={[0, 5.62, -9.5]} receiveShadow>
        <boxGeometry args={[9.8, 0.14, 33.2]} />
        <meshStandardMaterial map={plasterTex} roughness={0.86} />
      </mesh>
      <group position={[0, 5.7, -9.5]}>
        <mesh position={[-2.72, 0.96, 0]} rotation={[0, 0, 0.36]} castShadow receiveShadow>
          <boxGeometry args={[5.85, 0.16, 33.8]} />
          <meshStandardMaterial map={roofTex} roughness={0.74} />
        </mesh>
        <mesh position={[2.72, 0.96, 0]} rotation={[0, 0, -0.36]} castShadow receiveShadow>
          <boxGeometry args={[5.85, 0.16, 33.8]} />
          <meshStandardMaterial map={roofTex} roughness={0.74} />
        </mesh>
        <mesh position={[0, 1.98, 0]} castShadow>
          <boxGeometry args={[0.38, 0.24, 33.9]} />
          <meshStandardMaterial map={teakTex} roughness={0.58} />
        </mesh>
        {[16.6, -16.6].map((gz, i) => (
          <mesh key={i} position={[0, 0.72, gz]} castShadow>
            <boxGeometry args={[5.2, 1.15, 0.26]} />
            <meshStandardMaterial map={plasterTex} roughness={0.82} />
          </mesh>
        ))}
      </group>

      {/* Side aisles: raised stone dado curb + plaster mullions + backlit geometric jali screens */}
      {[-1, 1].map((side) => (
        <group key={`side-${side}`}>
          <mesh position={[side * 4.74, 0.52, -9.5]} castShadow receiveShadow>
            <boxGeometry args={[0.34, 1.04, 33.0]} />
            <meshStandardMaterial map={plasterTex} roughness={0.82} />
          </mesh>

          {PILLAR_Z_POSITIONS.map((z, idx) => (
            <mesh
              key={`w-pier-${side}-${idx}`}
              position={[side * 4.72, 2.8, z]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.38, 5.6, 0.62]} />
              <meshStandardMaterial map={plasterTex} roughness={0.8} />
            </mesh>
          ))}

          {PILLAR_Z_POSITIONS.slice(0, -1).map((z, idx) => (
            <group key={`jali-bay-${side}-${idx}`} position={[side * 4.68, 2.85, z - 2.0]}>
              <mesh rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
                <planeGeometry args={[3.35, 3.55]} />
                <meshStandardMaterial
                  color="#d8ccb4"
                  alphaMap={jaliTex}
                  alphaTest={0.42}
                  side={THREE.DoubleSide}
                  roughness={0.7}
                />
              </mesh>
              <mesh
                position={[side * 0.28, 0, 0]}
                rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
              >
                <planeGeometry args={[3.45, 3.65]} />
                <meshBasicMaterial color="#efe8d9" />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Central ceiling pendant brass Fanous lanterns hanging cleanly down aisle */}
      {[-1.5, -9.5, -17.5].map((lz, idx) => (
        <FanousLantern
          key={`hall-lantern-${idx}`}
          position={[0, 5.5, lz]}
          scale={0.78}
          chainLength={0.95}
          emissiveIntensity={1.55}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Subtle pointer-grazing sunlight + dedicated scroll gallery illumination */}
      <pointLight
        ref={grazeLightRef}
        position={[0, 3.6, -11]}
        intensity={14}
        distance={26}
        color="#fff0cc"
      />
      <pointLight position={[0, 2.75, -19.2]} intensity={8} distance={9} color="#fff6e2" />

      {/* Central Ceremonial Carved Teak Rehal & Closed Plain Volume at [0, 0.02, -21.0] */}
      <group position={[0, 0.02, -21.0]}>
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.12, 0.96]} />
          <meshStandardMaterial map={teakTex} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[1.26, 0.02, 0.86]} />
          <meshStandardMaterial color="#c9a55b" metalness={0.76} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.36, 0]} rotation={[0.58, 0, 0]} castShadow>
          <boxGeometry args={[0.72, 0.04, 0.56]} />
          <meshStandardMaterial map={teakTex} roughness={0.56} />
        </mesh>
        <mesh position={[0, 0.36, 0]} rotation={[-0.58, 0, 0]} castShadow>
          <boxGeometry args={[0.72, 0.04, 0.56]} />
          <meshStandardMaterial map={teakTex} roughness={0.56} />
        </mesh>
        <group position={[0, 0.54, 0]} rotation={[0.2, 0, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.09, 0.36]} />
            <meshStandardMaterial color="#2f4d3b" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[0.38, 0.014, 0.26]} />
            <meshStandardMaterial color="#c9a55b" metalness={0.82} roughness={0.28} />
          </mesh>
        </group>
      </group>

      {/* Two Interactive Family Invitation Card Scrolls flanking Rehal (tap to view crisp card) */}
      <FamilyParchmentScroll
        side="left"
        xPos={-1.48}
        unrollRef={scrollUnrollRef}
        parchmentTex={parchmentTex}
        showClickCue={showScrollCues}
        onSelect={() => handleOpenScroll("left")}
      />
      <FamilyParchmentScroll
        side="right"
        xPos={1.48}
        unrollRef={scrollUnrollRef}
        parchmentTex={parchmentTex}
        showClickCue={showScrollCues}
        onSelect={() => handleOpenScroll("right")}
      />

      {/* Rear Courtyard Exit Arch Wall at Z = -26.2 opening into Story Courtyard */}
      <group position={[0, 0, -26.2]}>
        <mesh position={[-3.8, 2.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 5.6, 0.72]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>
        <mesh position={[3.8, 2.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 5.6, 0.72]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>
        <mesh position={[0, 5.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[9.8, 0.8, 0.72]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
}
