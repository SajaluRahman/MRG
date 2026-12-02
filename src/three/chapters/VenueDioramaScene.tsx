"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { disposeObject3D } from "@/three/geometry/disposal";
import {
  getWorldState,
  updateWorldState,
  useWorldSelector,
} from "@/lib/worldState";
import { isUiTarget } from "@/three/utils/pointerGuard";

function seeded(i: number): number {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function makeProceduralTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
  rx = 1,
  ry = 1
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    draw(ctx, w, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Chapter 9: Miniature diorama of Alma Convention Centre on a brass base.
 * Faithful miniature adaptation of the supplied Alma Convention Centre model
 * (dark panelled facade, perforated parapet band, maroon patterned wing,
 * layered ALMA CONVENTION CENTRE sign, fairy lights, portico, pavers,
 * parked hatchback, mango tree, and subtle Wayanad hill backdrop).
 */
export function VenueDioramaScene() {
  const groupRef = useRef<THREE.Group>(null);
  const turntableRef = useRef<THREE.Group>(null);
  const venueRotationY = useWorldSelector((s) => s.venueRotationY);
  const dragActiveRef = useRef(false);
  const lastXRef = useRef(0);
  const lastYRef = useRef(0);

  const WALL_X0 = -15;
  const WALL_X1 = 10;
  const WALL_H = 6.6;
  const WALL_D = 14;
  const wallW = WALL_X1 - WALL_X0;
  const wallCx = (WALL_X0 + WALL_X1) / 2;
  const BAND_H = 1.4;
  const PX0 = 10.7;
  const PX1 = 15.2;
  const PXc = -12.9;

  // Chapter-owned procedural textures (disposed automatically on unmount via disposeObject3D)
  const textures = useMemo(() => {
    const paverTex = makeProceduralTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = "#b5a595";
        g.fillRect(0, 0, w, h);
        const bw = 64;
        const bh = 32;
        let idx = 0;
        for (let y = 0; y < h / bh; y++) {
          for (let x = -1; x < w / bw; x++) {
            idx++;
            const ox = (y % 2) * (bw / 2);
            const v = Math.round(seeded(idx) * 26 - 13);
            g.fillStyle = `rgb(${176 + v},${150 + v},${130 + v})`;
            g.fillRect(x * bw + ox + 1.5, y * bh + 1.5, bw - 3, bh - 3);
          }
        }
      },
      10,
      10
    );

    const panelTex = makeProceduralTex(
      256,
      512,
      (g, w, h) => {
        g.fillStyle = "#3b3c40";
        g.fillRect(0, 0, w, h);
        const gr = g.createLinearGradient(0, 0, w, 0);
        gr.addColorStop(0, "rgba(255,255,255,0.04)");
        gr.addColorStop(1, "rgba(0,0,0,0.06)");
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#8c8d92";
        g.lineWidth = 3;
        g.strokeRect(1.5, 1.5, w - 3, h - 3);
        g.strokeStyle = "#26272a";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(0, h / 2);
        g.lineTo(w, h / 2);
        g.stroke();
      },
      wallW / 1.9,
      1
    );

    const bandTex = makeProceduralTex(
      128,
      128,
      (g, w, h) => {
        g.fillStyle = "#ddd8d3";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#8d8f7e";
        g.lineWidth = 2.2;
        const s = 64;
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 2; j++) {
            const cx = i * s + s / 2;
            const cy = j * s + s / 2;
            g.beginPath();
            for (let k = 0; k < 16; k++) {
              const a = (k * Math.PI) / 8;
              const r = k % 2 ? 11 : 25;
              g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
            }
            g.closePath();
            g.stroke();
            g.beginPath();
            g.arc(cx, cy, 5, 0, Math.PI * 2);
            g.stroke();
            g.beginPath();
            g.moveTo(cx - s / 2, cy);
            g.lineTo(cx - 25, cy);
            g.moveTo(cx + 25, cy);
            g.lineTo(cx + s / 2, cy);
            g.moveTo(cx, cy - s / 2);
            g.lineTo(cx, cy - 25);
            g.moveTo(cx, cy + 25);
            g.lineTo(cx, cy + s / 2);
            g.stroke();
          }
        }
      },
      wallW / 1.4,
      1.3 / 1.4
    );

    const maroonTex = makeProceduralTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = "#6d2c27";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#e8d9cf";
        g.fillStyle = "#e8d9cf";
        g.lineWidth = 3;
        for (let y = 0; y < 4; y++) {
          for (let x = 0; x < 4; x++) {
            const cx = x * 64 + (y % 2) * 32;
            const cy = y * 64 + 32;
            for (let r = 14; r <= 44; r += 15) {
              g.beginPath();
              g.arc(cx, cy + 30, r, Math.PI * 1.1, Math.PI * 1.9);
              g.stroke();
            }
            g.beginPath();
            g.moveTo(cx, cy + 30);
            g.lineTo(cx, cy - 4);
            g.stroke();
            g.beginPath();
            g.arc(cx, cy - 8, 5, 0, Math.PI * 2);
            g.fill();
          }
        }
      },
      2,
      2.4
    );

    const signTex = makeProceduralTex(2048, 640, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#ffffff";
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      g.font = '600 390px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
      g.save();
      g.translate(w / 2, 380);
      const letters = ["A", "L", "M", "A"];
      const widths = letters.map((c) => g.measureText(c).width);
      const gap = 16;
      const total = widths.reduce((a, b) => a + b, 0) + gap * 3;
      let cursor = -total / 2;
      g.textAlign = "left";
      letters.forEach((c, idx) => {
        g.fillText(c, cursor, 0);
        cursor += widths[idx] + gap;
      });
      g.restore();

      g.font = '500 108px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
      g.textAlign = "center";
      g.fillStyle = "#e4e5e8";
      g.fillText("CONVENTION CENTRE", w / 2, 540);
    });

    return { paverTex, panelTex, bandTex, maroonTex, signTex };
  }, [wallW]);

  // Pre-build deterministic fairy light geometries
  const fairyLines = useMemo(() => {
    const xs = [
      -13.4, -12.2, -10.9, -9.5, -8, -6.4, -4.8, -3.2, -1.7, -0.3, 5.4, 6.6,
      7.8, 9.2,
    ];
    return xs.map((x, i) => {
      const top = WALL_H - 0.1;
      const bot = 0.7 + (i % 4) * 0.35;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        pts.push(
          new THREE.Vector3(
            x + Math.sin(t * 3 + i) * 0.05,
            top - (top - bot) * t,
            0.06
          )
        );
      }
      return new THREE.BufferGeometry().setFromPoints(pts);
    });
  }, [WALL_H]);

  // Deterministic planter shrubs & mango foliage clusters
  const planterShrubs = useMemo(
    () =>
      Array.from({ length: 28 }).map((_, i) => ({
        x: -9 + seeded(i + 10) * 16,
        z: 0.5 + seeded(i + 90) * 0.25,
        r: 0.13 + seeded(i + 150) * 0.11,
        h: 0.42 + seeded(i + 210) * 0.45,
        color: seeded(i + 270) > 0.5 ? "#3d593f" : "#566e4f",
      })),
    []
  );

  const mangoCanopy = useMemo(
    () =>
      Array.from({ length: 48 }).map((_, i) => ({
        x: 13.8 + seeded(i + 300) * 7.5 - 1.5,
        y: 8.2 + seeded(i + 380) * 5.6,
        z: 4.5 + seeded(i + 460) * 7.2,
        r: 1.05 + seeded(i + 540) * 1.1,
        color:
          i % 3 === 0 ? "#435c3f" : i % 3 === 1 ? "#596e4f" : "#2f4730",
      })),
    []
  );

  useEffect(() => {
    const root = groupRef.current;
    return () => {
      fairyLines.forEach((g) => g.dispose());
      disposeObject3D(root);
    };
  }, [fairyLines]);

  useFrame(() => {
    if (turntableRef.current) {
      turntableRef.current.rotation.y = THREE.MathUtils.lerp(
        turntableRef.current.rotation.y,
        venueRotationY,
        0.16
      );
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (isUiTarget(e)) return;
    dragActiveRef.current = true;
    lastXRef.current = e.clientX;
    lastYRef.current = e.clientY;
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragActiveRef.current) return;
    const dx = e.clientX - lastXRef.current;
    const dy = e.clientY - lastYRef.current;
    if (Math.abs(dx) > Math.abs(dy) * 0.9) {
      e.stopPropagation();
      const current = getWorldState().venueRotationY;
      updateWorldState({ venueRotationY: current + dx * 0.012 });
    }
    lastXRef.current = e.clientX;
    lastYRef.current = e.clientY;
  };

  const handlePointerUp = () => {
    dragActiveRef.current = false;
  };

  const SX = 1.9;
  const SY = 4.45;
  const SW = 9;
  const SH = (SW * 640) / 2048;

  return (
    <group ref={groupRef} position={[0, 0, -75]}>
      {/* Fixed Vertical Y-Axis Diorama Turntable seated flush at Y = 0 (zero floor z-fighting) */}
      <group
        ref={turntableRef}
        position={[0, 0, 0]}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerOut={handlePointerUp}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "grab";
        }}
      >
        {/* Brass Plinth Base seated flush on ground (bottom at Y = 0.00, top at Y = 0.40) */}
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.35, 2.52, 0.4, 48]} />
          <meshStandardMaterial
            color="#b89448"
            metalness={0.84}
            roughness={0.26}
          />
        </mesh>

        {/* Interlocking Paver Forecourt Disc seated flush on plinth (top at Y = 0.45) */}
        <mesh position={[0, 0.425, 0]} receiveShadow>
          <cylinderGeometry args={[2.22, 2.22, 0.05, 48]} />
          <meshStandardMaterial map={textures.paverTex} roughness={0.92} />
        </mesh>

        {/* Hint of Wayanad hills along rear rim */}
        <mesh position={[-1.05, 0.45, -1.25]} scale={[1.3, 0.65, 0.7]}>
          <sphereGeometry args={[0.5, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color="#8d8f7e" roughness={0.9} />
        </mesh>
        <mesh position={[0.9, 0.45, -1.3]} scale={[1.4, 0.7, 0.7]}>
          <sphereGeometry args={[0.54, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial color="#727564" roughness={0.9} />
        </mesh>

        {/* Scaled Alma Convention Centre Miniature seated flush on paver disc (Y = 0.45) */}
        <group position={[0, 0.45, 0.35]} scale={0.102}>
          {/* Main Dark Panelled Building Block */}
          <mesh position={[wallCx, WALL_H / 2, -WALL_D / 2]} castShadow receiveShadow>
            <boxGeometry args={[wallW, WALL_H, WALL_D]} />
            <meshStandardMaterial attach="material-0" color="#3b3c40" roughness={0.7} />
            <meshStandardMaterial attach="material-1" color="#3b3c40" roughness={0.7} />
            <meshStandardMaterial attach="material-2" color="#3b3c40" roughness={0.7} />
            <meshStandardMaterial attach="material-3" color="#3b3c40" roughness={0.7} />
            <meshStandardMaterial
              attach="material-4"
              color="#ffffff"
              map={textures.panelTex}
              roughness={0.55}
              metalness={0.15}
            />
            <meshStandardMaterial attach="material-5" color="#3b3c40" roughness={0.7} />
          </mesh>

          {/* Perforated Geometric Parapet Band + Coping Trims */}
          <mesh position={[wallCx, WALL_H + BAND_H / 2, -0.05]}>
            <boxGeometry args={[wallW, BAND_H, 0.35]} />
            <meshStandardMaterial map={textures.bandTex} roughness={0.6} />
          </mesh>
          <mesh position={[wallCx, WALL_H + BAND_H + 0.07, -0.1]}>
            <boxGeometry args={[wallW + 0.1, 0.14, 0.5]} />
            <meshStandardMaterial color="#c9cbce" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[wallCx, WALL_H + 0.06, 0.02]}>
            <boxGeometry args={[wallW, 0.12, 0.45]} />
            <meshStandardMaterial color="#c9cbce" metalness={0.5} roughness={0.4} />
          </mesh>

          {/* Grey Divider Strip & Maroon Patterned Wing (Right) */}
          <mesh position={[10.35, (WALL_H + BAND_H * 0.4) / 2, 0.05]}>
            <boxGeometry args={[0.55, WALL_H + BAND_H * 0.4, 0.5]} />
            <meshStandardMaterial color="#b6b8bb" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[(PX0 + PX1) / 2, 6.6 - 3.9 / 2 + 0.3, -0.1]}>
            <boxGeometry args={[PX1 - PX0, 3.9, 0.4]} />
            <meshStandardMaterial map={textures.maroonTex} roughness={0.6} />
          </mesh>
          {/* Recessed lower right entrance */}
          <mesh position={[(PX0 + PX1) / 2, 2.75, -0.1]}>
            <boxGeometry args={[PX1 - PX0, 0.9, 0.4]} />
            <meshStandardMaterial color="#2a2b2e" />
          </mesh>
          <mesh position={[PX0 + 0.35, 1.35, -0.15]}>
            <boxGeometry args={[0.7, 2.7, 0.5]} />
            <meshStandardMaterial color="#232427" />
          </mesh>
          <mesh position={[PX0 + 2.6, 1.35, -2.6]}>
            <boxGeometry args={[3.6, 2.7, 0.3]} />
            <meshStandardMaterial map={textures.maroonTex} roughness={0.6} />
          </mesh>
          <mesh position={[(PX0 + PX1) / 2 + 0.2, 2.85, -1.2]}>
            <boxGeometry args={[PX1 - PX0 + 0.5, 0.3, 3]} />
            <meshStandardMaterial color="#4a4a4e" />
          </mesh>
          <mesh position={[PX1 + 0.6, WALL_H / 2, -0.6]}>
            <boxGeometry args={[1.2, WALL_H, 0.6]} />
            <meshStandardMaterial color="#3b3c40" roughness={0.7} />
          </mesh>

          {/* Layered ALMA CONVENTION CENTRE Sign */}
          {[0, 1, 2, 3, 4].map((layer) => (
            <mesh key={layer} position={[SX, SY, 0.04 + layer * 0.025]}>
              <planeGeometry args={[SW, SH]} />
              <meshStandardMaterial
                map={textures.signTex}
                transparent
                alphaTest={0.5}
                roughness={0.35}
                metalness={0.4}
                color={layer === 4 ? "#ffffff" : "#8d9096"}
              />
            </mesh>
          ))}

          {/* Fairy Light Strings */}
          {fairyLines.map((geom, idx) => (
            <lineSegments key={idx} geometry={geom}>
              <lineBasicMaterial color="#cfd2d8" transparent opacity={0.65} />
            </lineSegments>
          ))}

          {/* Left Entrance Portico */}
          <group>
            <mesh position={[PXc + 0.2, 3.3, 1.5]}>
              <boxGeometry args={[5.4, 0.12, 3.2]} />
              <meshStandardMaterial color="#f3f3f1" roughness={0.5} />
            </mesh>
            {Array.from({ length: 9 }).map((_, i) => (
              <mesh key={i} position={[PXc - 2.3 + i * 0.6, 3.38, 1.5]}>
                <boxGeometry args={[0.1, 0.14, 3.2]} />
                <meshStandardMaterial color="#f3f3f1" roughness={0.5} />
              </mesh>
            ))}
            <mesh position={[PXc + 0.2, 3.2, 3.05]}>
              <boxGeometry args={[5.4, 0.2, 0.2]} />
              <meshStandardMaterial color="#f3f3f1" roughness={0.5} />
            </mesh>
            {[
              [PXc - 2.1, 3.0],
              [PXc + 2.1, 3.0],
            ].map(([cx, cz], idx) => (
              <group key={idx}>
                <mesh position={[cx, 1.6, cz]}>
                  <cylinderGeometry args={[0.22, 0.26, 3.2, 16]} />
                  <meshStandardMaterial color="#f3f3f1" roughness={0.5} />
                </mesh>
                <mesh position={[cx, 0.1, cz]}>
                  <boxGeometry args={[0.7, 0.2, 0.7]} />
                  <meshStandardMaterial color="#f3f3f1" roughness={0.5} />
                </mesh>
                <mesh position={[cx, 3.2, cz]}>
                  <boxGeometry args={[0.6, 0.18, 0.6]} />
                  <meshStandardMaterial color="#f3f3f1" roughness={0.5} />
                </mesh>
              </group>
            ))}

            {/* Glass Door + Grille */}
            <mesh position={[PXc, 1.6, 0.05]}>
              <boxGeometry args={[3.6, 3.0, 0.06]} />
              <meshStandardMaterial color="#cfcfca" roughness={0.6} />
            </mesh>
            <mesh position={[PXc + 0.2, 1.35, 0.09]}>
              <boxGeometry args={[2.6, 2.5, 0.05]} />
              <meshStandardMaterial
                color="#9fb2bd"
                roughness={0.1}
                metalness={0.25}
                transparent
                opacity={0.62}
              />
            </mesh>
            {/* Hanging Flower Basket */}
            <mesh position={[PXc + 1.8, 2.8, 0.5]}>
              <sphereGeometry args={[0.28, 10, 8]} />
              <meshStandardMaterial color="#c65a8a" roughness={0.75} />
            </mesh>

            {/* White-framed Window */}
            <mesh position={[-9.9, 2.0, 0.06]}>
              <boxGeometry args={[0.9, 2.7, 0.1]} />
              <meshStandardMaterial color="#f3f3f1" roughness={0.5} />
            </mesh>
            <mesh position={[-9.9, 2.0, 0.08]}>
              <boxGeometry args={[0.7, 2.5, 0.12]} />
              <meshStandardMaterial color="#5b6670" roughness={0.15} metalness={0.5} />
            </mesh>
          </group>

          {/* Planter Strip & Shrubs along base */}
          <mesh position={[wallCx - 0.5, 0.09, 0.55]}>
            <boxGeometry args={[wallW - 1, 0.18, 0.5]} />
            <meshStandardMaterial color="#aaa798" roughness={0.9} />
          </mesh>
          {planterShrubs.map((s, idx) => (
            <mesh key={idx} position={[s.x, 0.35, s.z]}>
              <coneGeometry args={[s.r, s.h, 5]} />
              <meshStandardMaterial color={s.color} roughness={0.85} />
            </mesh>
          ))}

          {/* Parked White Hatchback (Forecourt Left) */}
          <group position={[-17.2, 0, 5.2]} rotation={[0, Math.PI / 2 + 0.08, 0]}>
            <mesh position={[0, 0.65, 0]}>
              <boxGeometry args={[4.0, 0.75, 1.7]} />
              <meshStandardMaterial color="#ece9df" roughness={0.28} metalness={0.5} />
            </mesh>
            <mesh position={[-0.1, 1.3, 0]}>
              <boxGeometry args={[2.2, 0.65, 1.55]} />
              <meshStandardMaterial color="#1d2127" roughness={0.15} metalness={0.55} />
            </mesh>
            <mesh position={[-0.1, 1.65, 0]}>
              <boxGeometry args={[2.0, 0.08, 1.5]} />
              <meshStandardMaterial color="#ece9df" roughness={0.28} metalness={0.5} />
            </mesh>
            {[
              [-1.3, 0.8],
              [1.3, 0.8],
              [-1.3, -0.8],
              [1.3, -0.8],
            ].map(([tx, tz], idx) => (
              <mesh key={idx} position={[tx, 0.34, tz]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.34, 0.34, 0.25, 14]} />
                <meshStandardMaterial color="#151515" />
              </mesh>
            ))}
          </group>

          {/* Mango Tree (Front Right) */}
          <group>
            <mesh position={[15.5, 4.5, 8]} rotation={[0, 0, -0.08]}>
              <cylinderGeometry args={[0.35, 0.6, 9, 8]} />
              <meshStandardMaterial color="#3b2e24" roughness={0.95} />
            </mesh>
            {[
              [0.9, 10, 1.4],
              [-0.5, 9, -1.1],
              [0.1, 7.5, 2.0],
            ].map(([dx, y, dz], i) => (
              <mesh
                key={i}
                position={[15.5 + dx * 2, y, 8 + dz]}
                rotation={[dz * 0.25, 0, dx * -0.7]}
              >
                <cylinderGeometry args={[0.12, 0.25, 5, 6]} />
                <meshStandardMaterial color="#3b2e24" roughness={0.95} />
              </mesh>
            ))}
            {mangoCanopy.map((c, idx) => (
              <mesh
                key={idx}
                position={[c.x, c.y, c.z]}
                scale={[1.3, 0.7, 1]}
              >
                <icosahedronGeometry args={[c.r, 0]} />
                <meshStandardMaterial color={c.color} flatShading roughness={0.95} />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      <pointLight position={[0, 4.2, 2.2]} intensity={14} distance={12} color="#fff1d8" />
    </group>
  );
}
