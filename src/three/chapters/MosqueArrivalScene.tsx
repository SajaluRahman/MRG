"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FanousLantern } from "@/three/components/FanousLantern";
import { disposeObject3D } from "@/three/geometry/disposal";
import {
  getJaliAlphaTexture,
  getPlasterTexture,
  getRoofTileTexture,
  getStonePaverTexture,
  getTeakTexture,
} from "@/three/materials/textures";
import { updateWorldState, useWorldSelector } from "@/lib/worldState";

interface PalmSpec {
  x: number;
  z: number;
  height: number;
  leanX: number;
  leanZ: number;
  scale: number;
  kind: "coconut" | "areca";
  phase: number;
}

const PALM_SPECS: PalmSpec[] = [
  { x: -10.2, z: 24.4, height: 8.8, leanX: -0.65, leanZ: 0.35, scale: 1.0, kind: "coconut", phase: 0.2 },
  { x: -13.2, z: 18.6, height: 7.4, leanX: -0.4, leanZ: -0.25, scale: 0.92, kind: "areca", phase: 1.4 },
  { x: -9.4, z: 14.5, height: 6.8, leanX: -0.25, leanZ: 0.15, scale: 0.86, kind: "areca", phase: 2.3 },
  { x: -14.8, z: 9.2, height: 8.2, leanX: -0.35, leanZ: 0.2, scale: 0.96, kind: "coconut", phase: 0.9 },
  { x: 10.8, z: 23.8, height: 9.0, leanX: 0.72, leanZ: 0.3, scale: 1.05, kind: "coconut", phase: 0.8 },
  { x: 13.4, z: 17.6, height: 7.5, leanX: 0.35, leanZ: -0.2, scale: 0.92, kind: "areca", phase: 1.9 },
  { x: 9.6, z: 14.2, height: 6.5, leanX: 0.2, leanZ: 0.1, scale: 0.84, kind: "areca", phase: 2.9 },
  { x: 14.6, z: 8.8, height: 8.0, leanX: 0.4, leanZ: -0.15, scale: 0.95, kind: "coconut", phase: 1.6 },
];

const SHRUB_CLUSTERS: Array<{ pos: [number, number, number]; scale: [number, number, number]; color: string }> = [
  { pos: [-9.2, 0.5, 22.8], scale: [1.5, 0.85, 1.4], color: "#435d3b" },
  { pos: [-9.8, 0.42, 16.4], scale: [1.3, 0.72, 1.3], color: "#4d6744" },
  { pos: [-11.8, 0.6, 12.2], scale: [1.9, 1.0, 2.2], color: "#3d5536" },
  { pos: [9.4, 0.5, 22.4], scale: [1.5, 0.85, 1.4], color: "#435d3b" },
  { pos: [9.9, 0.42, 15.8], scale: [1.3, 0.72, 1.3], color: "#4d6744" },
  { pos: [11.8, 0.6, 11.8], scale: [1.9, 1.0, 2.2], color: "#3d5536" },
];

const HILL_MOUNDS: Array<{
  pos: [number, number, number];
  scale: [number, number, number];
  color: string;
}> = [
  // Positioned strictly outside |X| >= 42 so hills flank Wayanad valley without ever intruding into Z < 14 interiors
  { pos: [-56, -2.5, 16], scale: [28, 13.5, 34], color: "#51614b" },
  { pos: [-47, -2.0, -8], scale: [24, 11.2, 28], color: "#5b6c54" },
  { pos: [-52, -2.2, 34], scale: [26, 12.4, 30], color: "#495844" },
  { pos: [56, -2.5, 18], scale: [28, 13.8, 34], color: "#51614b" },
  { pos: [47, -2.0, -6], scale: [24, 11.0, 28], color: "#5b6c54" },
  { pos: [52, -2.2, 35], scale: [26, 12.2, 30], color: "#495844" },
];

function PalmTree({ spec, reducedMotion }: { spec: PalmSpec; reducedMotion: boolean }) {
  const crownRef = useRef<THREE.Group>(null);
  const segments = 5;
  const frondAngles = useMemo(
    () =>
      Array.from({ length: spec.kind === "coconut" ? 10 : 8 }, (_, i) => {
        const count = spec.kind === "coconut" ? 10 : 8;
        return (i / count) * Math.PI * 2 + (spec.phase % 0.6);
      }),
    [spec.kind, spec.phase]
  );

  useFrame((state) => {
    const crown = crownRef.current;
    if (!crown || reducedMotion) return;
    const t = state.clock.elapsedTime * 0.85 + spec.phase;
    crown.rotation.z = Math.sin(t) * 0.045;
    crown.rotation.x = Math.cos(t * 0.7) * 0.03;
  });

  const trunkWidth = spec.kind === "coconut" ? 0.2 : 0.11;

  return (
    <group position={[spec.x, 0, spec.z]} scale={spec.scale}>
      {Array.from({ length: segments }).map((_, i) => {
        const frac0 = i / segments;
        const frac1 = (i + 1) / segments;
        const y0 = frac0 * spec.height;
        const y1 = frac1 * spec.height;
        const x0 = Math.pow(frac0, 1.45) * spec.leanX;
        const x1 = Math.pow(frac1, 1.45) * spec.leanX;
        const z0 = Math.pow(frac0, 1.45) * spec.leanZ;
        const z1 = Math.pow(frac1, 1.45) * spec.leanZ;
        const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
        const rBottom = trunkWidth * (1 - frac0 * 0.35);
        const rTop = trunkWidth * (1 - frac1 * 0.35);
        const tiltZ = -Math.atan2(x1 - x0, y1 - y0);
        const tiltX = Math.atan2(z1 - z0, y1 - y0);

        return (
          <mesh
            key={i}
            position={[(x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5]}
            rotation={[tiltX, 0, tiltZ]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[rTop, rBottom, len + 0.06, 8]} />
            <meshStandardMaterial
              color={spec.kind === "coconut" ? "#6e5642" : "#677252"}
              roughness={0.88}
            />
          </mesh>
        );
      })}

      {/* Sculpted palm crownshaft + multi-segment drooping feathered fronds */}
      <group ref={crownRef} position={[spec.leanX, spec.height, spec.leanZ]}>
        <mesh position={[0, 0.06, 0]} castShadow>
          <sphereGeometry args={[spec.kind === "coconut" ? 0.26 : 0.18, 10, 8]} />
          <meshStandardMaterial color="#3c5e3a" roughness={0.78} />
        </mesh>
        {frondAngles.map((angle, idx) => (
          <group key={idx} rotation={[0, angle, 0]}>
            <mesh
              position={[0.72, 0.28, 0]}
              rotation={[0, 0, spec.kind === "coconut" ? -0.18 : -0.32]}
              castShadow
            >
              <coneGeometry args={[spec.kind === "coconut" ? 0.28 : 0.2, 1.5, 4]} />
              <meshStandardMaterial color="#3d613b" roughness={0.76} />
            </mesh>
            <mesh
              position={[1.72, -0.08, 0]}
              rotation={[0, 0, spec.kind === "coconut" ? -0.82 : -0.92]}
              castShadow
            >
              <coneGeometry args={[spec.kind === "coconut" ? 0.24 : 0.16, 1.35, 4]} />
              <meshStandardMaterial color="#4a6f47" roughness={0.76} />
            </mesh>
            <mesh
              position={[2.32, -0.78, 0]}
              rotation={[0, 0, -1.25]}
              castShadow
            >
              <coneGeometry args={[spec.kind === "coconut" ? 0.14 : 0.1, 0.9, 4]} />
              <meshStandardMaterial color="#557951" roughness={0.78} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Chapters 2 & 3 3D landmark: Kerala-style whitewashed & Malabar-teak terraced mosque,
 * slender octagonal minaret with crescent finial, Wayanad valley backdrop hills,
 * tropical coconut/areca palms, and courtyard gateway leading cleanly toward Z = 13.6 -> Threshold.
 */
export function MosqueArrivalScene() {
  const groupRef = useRef<THREE.Group>(null);
  const reducedMotion = useWorldSelector((s) => s.reducedMotion);

  const plasterTex = useMemo(() => getPlasterTexture(), []);
  const roofTex = useMemo(() => getRoofTileTexture(), []);
  const teakTex = useMemo(() => getTeakTexture(), []);
  const courtyardPaverTex = useMemo(() => getStonePaverTexture([6, 4]), []);
  const jaliTex = useMemo(() => getJaliAlphaTexture(), []);

  useEffect(() => {
    updateWorldState({ mosqueReady: true });
    const root = groupRef.current;
    return () => disposeObject3D(root);
  }, []);

  return (
    <group ref={groupRef}>
      {/* Distant Wayanad hills on outer flanks only (|X| >= 42) */}
      {HILL_MOUNDS.map((h, i) => (
        <mesh key={i} position={h.pos} scale={h.scale} receiveShadow>
          <sphereGeometry args={[1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color={h.color} roughness={0.95} />
        </mesh>
      ))}

      {/* Garden foliage shrubs along outer compound perimeter */}
      {SHRUB_CLUSTERS.map((s, i) => (
        <mesh key={i} position={s.pos} scale={s.scale} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.7, 1]} />
          <meshStandardMaterial color={s.color} roughness={0.88} />
        </mesh>
      ))}

      {/* Tropical coconut & areca palms flanking the mosque compound */}
      {PALM_SPECS.map((spec, idx) => (
        <PalmTree key={idx} spec={spec} reducedMotion={reducedMotion} />
      ))}

      {/* Honed stone courtyard apron base (top at Y = 0.28, extending to gateway Z = 13.6) */}
      <mesh position={[0, 0.14, 19.6]} receiveShadow castShadow>
        <boxGeometry args={[17.6, 0.28, 12.6]} />
        <meshStandardMaterial map={courtyardPaverTex} roughness={0.86} />
      </mesh>

      {/* Courtyard entrance approach steps on +Z side */}
      <mesh position={[-0.8, 0.08, 26.2]} receiveShadow castShadow>
        <boxGeometry args={[7.2, 0.16, 1.1]} />
        <meshStandardMaterial map={courtyardPaverTex} roughness={0.86} />
      </mesh>

      {/* Low courtyard dwarf compound wall on left & right wings */}
      {[-8.2, 8.2].map((x, idx) => (
        <mesh key={idx} position={[x, 0.66, 19.4]} castShadow receiveShadow>
          <boxGeometry args={[0.38, 0.76, 11.4]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>
      ))}

      {/* Arched Courtyard Gateway at Z = 13.6 (clear passage for Ch 3 -> Ch 4 descent: piers at +-2.9, lintel Y = 4.95) */}
      <group position={[0, 0.28, 13.6]}>
        <mesh position={[-5.6, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 2.7, 0.52]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>
        <mesh position={[5.6, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 2.7, 0.52]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>

        {/* Main twin gateway piers flanking X = +-2.9 */}
        {[-2.9, 2.9].map((px, idx) => (
          <group key={idx} position={[px, 0, 0]}>
            <mesh position={[0, 2.45, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.82, 4.9, 0.74]} />
              <meshStandardMaterial map={plasterTex} roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.22, 0]} castShadow>
              <boxGeometry args={[1.02, 0.44, 0.92]} />
              <meshStandardMaterial color="#8d8f7e" roughness={0.85} />
            </mesh>
            <mesh position={[0, 5.05, 0]} castShadow>
              <boxGeometry args={[1.0, 0.24, 0.88]} />
              <meshStandardMaterial color="#b48a41" metalness={0.35} roughness={0.45} />
            </mesh>
            <mesh position={[0, 5.42, 0]} castShadow>
              <sphereGeometry args={[0.2, 12, 10]} />
              <meshStandardMaterial color="#c9a55b" metalness={0.75} roughness={0.32} />
            </mesh>
          </group>
        ))}

        {/* Clean plastered lintel cornice header at Y = 5.38 (no protruding roof hat) */}
        <mesh position={[0, 5.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.82, 0.72]} />
          <meshStandardMaterial map={plasterTex} roughness={0.78} />
        </mesh>
        <mesh position={[0, 5.88, 0]} castShadow>
          <boxGeometry args={[6.9, 0.18, 0.84]} />
          <meshStandardMaterial map={teakTex} roughness={0.62} />
        </mesh>

        <FanousLantern
          position={[-2.15, 4.82, 0.56]}
          scale={0.72}
          chainLength={0.42}
          emissiveIntensity={1.5}
          reducedMotion={reducedMotion}
        />
        <FanousLantern
          position={[2.15, 4.82, 0.56]}
          scale={0.72}
          chainLength={0.42}
          emissiveIntensity={1.5}
          reducedMotion={reducedMotion}
        />
      </group>

      {/* Main Kerala Mosque Architecture positioned cleanly at [-0.8, 0.44, 19.8] */}
      <group position={[-0.8, 0.44, 19.8]}>
        <mesh position={[0, -0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 0.32, 7.6]} />
          <meshStandardMaterial map={courtyardPaverTex} roughness={0.85} />
        </mesh>

        {/* Main whitewashed prayer hall body */}
        <mesh position={[0, 1.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.1, 3.4, 6.2]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>

        {/* Front entrance veranda carved teak columns */}
        {[-2.8, -1.0, 1.0, 2.8].map((vx, i) => (
          <mesh key={`vfront-${i}`} position={[vx, 1.48, 3.55]} castShadow>
            <cylinderGeometry args={[0.11, 0.13, 2.8, 10]} />
            <meshStandardMaterial map={teakTex} roughness={0.62} />
          </mesh>
        ))}

        {/* Arched jali windows on front facade */}
        {[-1.95, 0, 1.95].map((wx, i) => (
          <group key={`win-${i}`} position={[wx, 1.82, 3.12]}>
            <mesh>
              <boxGeometry args={[1.05, 1.65, 0.08]} />
              <meshStandardMaterial map={teakTex} roughness={0.58} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <planeGeometry args={[0.84, 1.42]} />
              <meshStandardMaterial
                color="#efe4cc"
                alphaMap={jaliTex}
                alphaTest={0.42}
                emissive="#f4cf86"
                emissiveIntensity={0.45}
                roughness={0.6}
              />
            </mesh>
          </group>
        ))}

        {/* Tier 1: Lower sweeping Malabar verandah tile roof */}
        <group position={[0, 4.18, 0]}>
          <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
            <coneGeometry args={[6.95, 2.1, 4]} />
            <meshStandardMaterial map={roofTex} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[5.1, 0.92, 4.4]} />
            <meshStandardMaterial map={teakTex} roughness={0.62} />
          </mesh>
        </group>

        {/* Tier 2: Middle pitched Kerala tiled roof */}
        <group position={[0, 5.75, 0]}>
          <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
            <coneGeometry args={[4.95, 1.85, 4]} />
            <meshStandardMaterial map={roofTex} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[2.95, 0.78, 2.65]} />
            <meshStandardMaterial map={teakTex} roughness={0.62} />
          </mesh>
        </group>

        {/* Tier 3: Apex lantern roof & brass stambha kalasam finial */}
        <group position={[0, 7.1, 0]}>
          <mesh rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
            <coneGeometry args={[2.95, 1.45, 4]} />
            <meshStandardMaterial map={roofTex} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.96, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.09, 0.72, 10]} />
            <meshStandardMaterial color="#c9a55b" metalness={0.84} roughness={0.26} />
          </mesh>
          <mesh position={[0, 1.24, 0]}>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial color="#d8b566" metalness={0.86} roughness={0.22} />
          </mesh>
        </group>
      </group>

      {/* Slender Kerala Mosque Minaret at [3.9, 0.44, 17.8] rising ~13m high */}
      <group position={[3.9, 0.44, 17.8]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 2.7, 1.65]} />
          <meshStandardMaterial map={plasterTex} roughness={0.82} />
        </mesh>
        <mesh position={[0, 2.78, 0]} castShadow>
          <boxGeometry args={[1.82, 0.18, 1.82]} />
          <meshStandardMaterial map={teakTex} roughness={0.58} />
        </mesh>

        <mesh position={[0, 5.85, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.76, 6.0, 8]} />
          <meshStandardMaterial map={plasterTex} roughness={0.78} />
        </mesh>

        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((rot, idx) => (
          <mesh
            key={`m-jali-${idx}`}
            position={[Math.sin(rot) * 0.62, 6.2, Math.cos(rot) * 0.62]}
            rotation={[0, rot, 0]}
          >
            <planeGeometry args={[0.26, 2.2]} />
            <meshStandardMaterial
              color="#efe5cf"
              alphaMap={jaliTex}
              alphaTest={0.42}
              roughness={0.65}
            />
          </mesh>
        ))}

        <group position={[0, 8.95, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <cylinderGeometry args={[1.05, 0.62, 0.34, 8]} />
            <meshStandardMaterial map={plasterTex} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[1.02, 1.02, 0.46, 8, 1, true]} />
            <meshStandardMaterial
              map={plasterTex}
              side={THREE.DoubleSide}
              roughness={0.78}
            />
          </mesh>
        </group>

        <group position={[0, 10.1, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.48, 1.75, 8, 1, true]} />
            <meshStandardMaterial
              map={plasterTex}
              side={THREE.DoubleSide}
              roughness={0.76}
            />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.28, 0.28, 1.45, 8]} />
            <meshStandardMaterial
              color="#ffdf9a"
              emissive="#f4b956"
              emissiveIntensity={1.6}
              roughness={0.35}
            />
          </mesh>
          <pointLight position={[0, 0.1, 0]} intensity={7} distance={11} color="#ffd788" />
        </group>

        <group position={[0, 11.15, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.56, 16, 12]} />
            <meshStandardMaterial color="#c9a55b" metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.88, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.048, 0.72, 8]} />
            <meshStandardMaterial color="#d9b462" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, 1.38, 0]} rotation={[0, 0, Math.PI * 0.28]}>
            <torusGeometry args={[0.21, 0.032, 10, 24, Math.PI * 1.42]} />
            <meshStandardMaterial
              color="#e6c36f"
              emissive="#cf9b3a"
              emissiveIntensity={0.35}
              metalness={0.86}
              roughness={0.22}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
