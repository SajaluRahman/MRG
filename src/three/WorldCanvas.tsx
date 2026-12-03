"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CHAPTERS, type MoodName } from "@/config/chapters";
import { scrollRuntime, updateScrollFromDom } from "@/lib/scrollStore";
import {
  countNikkahLit,
  getWorldState,
  updateWorldState,
  useWorldSelector,
} from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import {
  getStonePaverBumpTexture,
  getStonePaverTexture,
  getWarmStudioEnvTexture,
  preloadAllExperienceAssets,
} from "@/three/materials/textures";
import { SkyLanternsScene } from "@/three/chapters/SkyLanternsScene";
import { MosqueArrivalScene } from "@/three/chapters/MosqueArrivalScene";
import { ThresholdScene } from "@/three/chapters/ThresholdScene";
import { PrayerHallScene } from "@/three/chapters/PrayerHallScene";
import { StoryCourtyardScene } from "@/three/chapters/StoryCourtyardScene";
import { NikkahCourtyardScene } from "@/three/chapters/NikkahCourtyardScene";
import { VenueDioramaScene } from "@/three/chapters/VenueDioramaScene";
import { HospitalityPavilionScene } from "@/three/chapters/HospitalityPavilionScene";
import { ScheduleAlcoveScene } from "@/three/chapters/ScheduleAlcoveScene";
import { BlessingsGardenScene } from "@/three/chapters/BlessingsGardenScene";
import { ThousandLanternsScene } from "@/three/chapters/ThousandLanternsScene";

interface MoodPalette {
  bg: THREE.Color;
  fog: THREE.Color;
  fogDensity: number;
  ambient: THREE.Color;
  ambientIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  sun: THREE.Color;
  sunIntensity: number;
  sunOffset: THREE.Vector3;
}

const MOODS: Record<MoodName, MoodPalette> = {
  dawn: {
    bg: new THREE.Color("#737668"),
    fog: new THREE.Color("#cbc7bf"),
    fogDensity: 0.02,
    ambient: new THREE.Color("#ddd8d3"),
    ambientIntensity: 0.52,
    hemiSky: new THREE.Color("#e8e4dd"),
    hemiGround: new THREE.Color("#696b5c"),
    hemiIntensity: 0.88,
    sun: new THREE.Color("#ffdcb0"),
    sunIntensity: 1.75,
    sunOffset: new THREE.Vector3(18, 22, 16),
  },
  daylight: {
    bg: new THREE.Color("#adb0a2"),
    fog: new THREE.Color("#ddd8d3"),
    fogDensity: 0.009,
    ambient: new THREE.Color("#eeeae4"),
    ambientIntensity: 0.58,
    hemiSky: new THREE.Color("#f4f0ea"),
    hemiGround: new THREE.Color("#7f8171"),
    hemiIntensity: 0.95,
    sun: new THREE.Color("#fff3d8"),
    sunIntensity: 2.15,
    sunOffset: new THREE.Vector3(14, 26, 12),
  },
  dusk: {
    bg: new THREE.Color("#5a5b4f"),
    fog: new THREE.Color("#8d8f7e"),
    fogDensity: 0.013,
    ambient: new THREE.Color("#ddd8d3"),
    ambientIntensity: 0.5,
    hemiSky: new THREE.Color("#e0c49b"),
    hemiGround: new THREE.Color("#494b3f"),
    hemiIntensity: 0.82,
    sun: new THREE.Color("#f0ba6d"),
    sunIntensity: 1.95,
    sunOffset: new THREE.Vector3(-18, 13, 14),
  },
  night: {
    bg: new THREE.Color("#1f221b"),
    fog: new THREE.Color("#31342b"),
    fogDensity: 0.014,
    ambient: new THREE.Color("#8d8f7e"),
    ambientIntensity: 0.38,
    hemiSky: new THREE.Color("#686b5e"),
    hemiGround: new THREE.Color("#22251d"),
    hemiIntensity: 0.62,
    sun: new THREE.Color("#ecd09c"),
    sunIntensity: 0.85,
    sunOffset: new THREE.Vector3(8, 18, 12),
  },
};

const ACCENT_LIGHT_GOLD = new THREE.Color("#ffb94d");
const ACCENT_LIGHT_EMERALD = new THREE.Color("#25a179");
const CHAPTER_ACCENT_COLORS = [
  new THREE.Color("#ffd18a"), // 0 Sky
  new THREE.Color("#ffd788"), // 1 Mosque
  new THREE.Color("#ffd788"), // 2 Minaret
  new THREE.Color("#ffdfa3"), // 3 Threshold
  new THREE.Color("#fff2d6"), // 4 Prayer Hall
  new THREE.Color("#fff1d2"), // 5 Story
  new THREE.Color("#ffc56e"), // 6 Nikkah
  new THREE.Color("#ffb94d"), // 7 Celebrations
  new THREE.Color("#fff1d8"), // 8 Venue
  new THREE.Color("#ffd28a"), // 9 Hospitality
  new THREE.Color("#ffca74"), // 10 Schedule
  new THREE.Color("#ffbc69"), // 11 Garden
  new THREE.Color("#ffbe57"), // 12 Finale
];

function computeAccentTarget(
  chapterIdx: number,
  outPos: THREE.Vector3,
  outColor: THREE.Color
): { intensity: number; distance: number } {
  const s = getWorldState();
  outColor.copy(CHAPTER_ACCENT_COLORS[chapterIdx] ?? CHAPTER_ACCENT_COLORS[0]);
  switch (chapterIdx) {
    case 0:
      outPos.set(0, 22, 46);
      return { intensity: 14, distance: 40 };
    case 1:
    case 2:
      outPos.set(3.9, 10.6, 17.8);
      return { intensity: 8, distance: 16 };
    case 3:
      outPos.set(0, 3.8, 8.4);
      return { intensity: 12, distance: 16 };
    case 4: {
      const gx = THREE.MathUtils.clamp(scrollRuntime.pointerX * 3.4, -3.6, 3.6);
      const gz = THREE.MathUtils.clamp(-14.5 + scrollRuntime.pointerY * 4.5, -20.5, -5);
      outPos.set(gx, 3.3, gz);
      return { intensity: 15, distance: 26 };
    }
    case 5:
      outPos.set(0, 4.9, -34.5);
      return { intensity: 14, distance: 22 };
    case 6: {
      const lit = countNikkahLit(s.nikkahLitMask);
      outPos.set(0, 2.3, -56.1);
      return { intensity: 6 + lit * 3.5, distance: 18 };
    }
    case 7:
      outPos.set(0, 3.2, -65.0);
      outColor.copy(
        s.activeCelebrationTint === "gold" ? ACCENT_LIGHT_GOLD : ACCENT_LIGHT_EMERALD
      );
      return { intensity: 16, distance: 20 };
    case 8:
      outPos.set(0, 4.2, -72.8);
      return { intensity: 14, distance: 14 };
    case 9:
      outPos.set(0, 3.0, -82.6);
      return { intensity: 4 + s.hospitalityLampsLit * 4.5, distance: 14 };
    case 10:
      outPos.set(0, 3.4, -92.6);
      return { intensity: 14, distance: 16 };
    case 11:
      outPos.set(0, 3.6, -104.8);
      return { intensity: 10, distance: 18 };
    default:
      outPos.set(0, 4.2, -118);
      return { intensity: s.finaleLit ? 22 : 6, distance: 36 };
  }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface WorldDiagnostics {
  mountedChapters: string[];
  dpr: number;
  continuousChapter: number;
  geometries: number;
  textures: number;
  worldLoaded: boolean;
}

declare global {
  interface Window {
    __WEDDING_DIAGNOSTICS__?: WorldDiagnostics;
  }
}

interface WorldSceneRigProps {
  dpr: number;
  isMobile: boolean;
  setDpr: (next: number) => void;
}

/**
 * Single non-overlapping continuous stone ground across the entire architectural estate
 * (extending from Z = +66 behind camera in Ch 1 down to Z = -146 in Ch 13).
 */
function ContinuousEstateGround({ isMobile }: { isMobile: boolean }) {
  const stoneTex = useMemo(() => getStonePaverTexture([12, 60]), []);
  const stoneBump = useMemo(
    () => (isMobile ? undefined : getStonePaverBumpTexture([12, 60])),
    [isMobile]
  );

  return (
    <mesh position={[0, 0, -40]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[64, 212]} />
      <meshStandardMaterial
        map={stoneTex}
        bumpMap={stoneBump}
        bumpScale={isMobile ? 0 : 0.018}
        roughness={0.86}
        metalness={0.04}
      />
    </mesh>
  );
}

function isBucketVisible(slot: number, bucket: number): boolean {
  const inW = (idx: number) => Math.abs(bucket - idx) <= 2.1;
  switch (slot) {
    case 0:
      return inW(0) || bucket <= 1.8;
    case 1:
      return inW(1) || inW(2) || bucket <= 3.1;
    case 2:
      return inW(3);
    case 3:
      return inW(4);
    case 4:
      return inW(5);
    case 5:
      return inW(6) || inW(7);
    case 6:
      return inW(8);
    case 7:
      return inW(9);
    case 8:
      return inW(10);
    case 9:
      return inW(11);
    case 10:
      return inW(12);
    default:
      return false;
  }
}

function computeVisibleList(bucket: number): string[] {
  const labels = [
    "ch1-sky",
    "ch2-3-mosque",
    "ch4-threshold",
    "ch5-hall",
    "ch6-story",
    "ch7-8-nikkah",
    "ch9-venue",
    "ch10-hospitality",
    "ch11-schedule",
    "ch12-garden",
    "ch13-finale",
  ];
  const out: string[] = [];
  for (let i = 0; i < labels.length; i++) {
    if (isBucketVisible(i, bucket)) out.push(labels[i]);
  }
  return out;
}

function WorldSceneRig({ dpr, isMobile, setDpr }: WorldSceneRigProps) {
  const { camera, scene, gl } = useThree();
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const accentLightRef = useRef<THREE.PointLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);

  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const [scenesMounted, setScenesMounted] = useState(false);

  // Refs for all 11 pre-mounted chapter subtrees (toggled imperatively with zero React churn)
  const slotRefs = useRef<Array<THREE.Group | null>>([]);
  const compilingAllRef = useRef(true);
  const lastBucketRef = useRef(-1);
  const mountedListRef = useRef<string[]>(["ch1-sky", "ch2-3-mosque"]);

  // Full 1st-screen preload & WebGL shader compile sequence
  useEffect(() => {
    let cancelled = false;
    scene.environment = getWarmStudioEnvTexture();

    const runPreload = async () => {
      await preloadAllExperienceAssets(
        (pct, stage) => {
          if (!cancelled) {
            updateWorldState({ loadProgress: pct, loadStage: stage });
          }
        },
        () => cancelled
      );
      if (cancelled) return;

      updateWorldState({
        loadProgress: 74,
        loadStage: "Mounting 3D estate sections...",
      });
      setScenesMounted(true);

      // Allow R3F 2 frames to commit all 11 mounted subtrees into the Three.js scene
      await new Promise<void>((res) =>
        requestAnimationFrame(() => requestAnimationFrame(() => res()))
      );
      if (cancelled) return;

      updateWorldState({
        loadProgress: 88,
        loadStage: "Compiling shaders for smooth scrolling...",
      });
      await new Promise<void>((res) => requestAnimationFrame(() => res()));
      if (cancelled) return;

      // Ensure every chapter group is visible during shader pre-compilation
      for (let i = 0; i < 11; i++) {
        const g = slotRefs.current[i];
        if (g) g.visible = true;
      }

      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore non-fatal driver warnings during precompile
      }

      compilingAllRef.current = false;

      // Apply clean runtime visibility culling around initial chapter before reveal
      const initialBucket = Math.min(
        CHAPTERS.length - 1,
        Math.max(0, Math.round(scrollRuntime.continuousChapter * 2) / 2)
      );
      for (let i = 0; i < 11; i++) {
        const g = slotRefs.current[i];
        if (g) g.visible = isBucketVisible(i, initialBucket);
      }
      lastBucketRef.current = initialBucket;
      mountedListRef.current = computeVisibleList(initialBucket);

      updateWorldState({
        mosqueReady: true,
        worldLoaded: true,
        loadProgress: 100,
        loadStage: "Ready",
      });
    };

    void runPreload();

    return () => {
      cancelled = true;
    };
  }, [camera, gl, scene]);

  const perfRef = useRef({
    accumTime: 0,
    frames: 0,
    lowFpsStreakSec: 0,
    highFpsStreakSec: 0,
  });

  const lastMoodRef = useRef<MoodName>("dawn");
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpTarget = useMemo(() => new THREE.Vector3(), []);
  const currentLookRef = useRef(new THREE.Vector3(0, 22, 42));
  const tmpBg = useMemo(() => new THREE.Color(), []);
  const tmpFog = useMemo(() => new THREE.Color(), []);
  const tmpAmb = useMemo(() => new THREE.Color(), []);
  const tmpHemiSky = useMemo(() => new THREE.Color(), []);
  const tmpHemiGnd = useMemo(() => new THREE.Color(), []);
  const tmpSun = useMemo(() => new THREE.Color(), []);
  const tmpSunOffset = useMemo(() => new THREE.Vector3(), []);
  const tmpAccentPosA = useMemo(() => new THREE.Vector3(), []);
  const tmpAccentPosB = useMemo(() => new THREE.Vector3(), []);
  const tmpAccentColA = useMemo(() => new THREE.Color(), []);
  const tmpAccentColB = useMemo(() => new THREE.Color(), []);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);

    // Sync latest browser scrollY straight at VSync so camera never lags behind swipe
    updateScrollFromDom();
    const c = scrollRuntime.continuousChapter;
    const bucket = Math.min(CHAPTERS.length - 1, Math.max(0, Math.round(c * 2) / 2));

    // Toggle scene subtree visibility purely in Three.js with zero React re-renders
    if (!compilingAllRef.current && scenesMounted && bucket !== lastBucketRef.current) {
      lastBucketRef.current = bucket;
      for (let i = 0; i < 11; i++) {
        const g = slotRefs.current[i];
        if (g) g.visible = isBucketVisible(i, bucket);
      }
      mountedListRef.current = computeVisibleList(bucket);
    }

    // 1. Interpolate camera along continuous chapter curve
    const idxA = Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(c)));
    const idxB = Math.min(CHAPTERS.length - 1, idxA + 1);
    const frac = Math.min(1, Math.max(0, c - idxA));
    let transitionFrac = frac;
    if (idxA === 5) {
      transitionFrac = smoothstep(0.72, 1.0, frac);
    } else if (idxA === 8) {
      transitionFrac = smoothstep(0.58, 1.0, frac);
    }
    const eased = smoothstep(0, 1, transitionFrac);

    const chA = CHAPTERS[idxA];
    const chB = CHAPTERS[idxB];
    const isPortrait = scrollRuntime.isPortrait;

    const ax = chA.camPos[0] + (isPortrait ? chA.portraitOffset[0] : 0);
    const ay = chA.camPos[1] + (isPortrait ? chA.portraitOffset[1] : 0);
    const az = chA.camPos[2] + (isPortrait ? chA.portraitOffset[2] : 0);

    const bx = chB.camPos[0] + (isPortrait ? chB.portraitOffset[0] : 0);
    const by = chB.camPos[1] + (isPortrait ? chB.portraitOffset[1] : 0);
    const bz = chB.camPos[2] + (isPortrait ? chB.portraitOffset[2] : 0);

    tmpPos.set(
      THREE.MathUtils.lerp(ax, bx, eased),
      THREE.MathUtils.lerp(ay, by, eased),
      THREE.MathUtils.lerp(az, bz, eased)
    );

    if (c >= 1.5 && c <= 3.0) {
      const arc = Math.sin(smoothstep(1.5, 3.0, c) * Math.PI);
      tmpPos.y += arc * (reducedMotion ? 0.6 : 1.3);
      tmpPos.x += arc * (isPortrait ? 0.8 : 1.6);
    }

    if (c >= 2.05 && c < 3.0) {
      const t = smoothstep(2.05, 3.0, c);
      if (t < 0.72) {
        tmpPos.y = Math.max(tmpPos.y, THREE.MathUtils.lerp(12.6, 2.4, t / 0.72));
        tmpPos.z = Math.max(tmpPos.z, THREE.MathUtils.lerp(24.5, 15.2, t / 0.72));
      } else {
        const sub = (t - 0.72) / 0.28;
        tmpPos.y = THREE.MathUtils.lerp(2.4, ay + (by - ay) * eased, sub);
        tmpPos.z = THREE.MathUtils.lerp(15.2, az + (bz - az) * eased, sub);
      }
    }

    const tax = chA.camTarget[0] + (isPortrait ? chA.portraitTargetOffset[0] : 0);
    const tay = chA.camTarget[1] + (isPortrait ? chA.portraitTargetOffset[1] : 0);
    const taz = chA.camTarget[2] + (isPortrait ? chA.portraitTargetOffset[2] : 0);

    const tbx = chB.camTarget[0] + (isPortrait ? chB.portraitTargetOffset[0] : 0);
    const tby = chB.camTarget[1] + (isPortrait ? chB.portraitTargetOffset[1] : 0);
    const tbz = chB.camTarget[2] + (isPortrait ? chB.portraitTargetOffset[2] : 0);

    tmpTarget.set(
      THREE.MathUtils.lerp(tax, tbx, eased),
      THREE.MathUtils.lerp(tay, tby, eased),
      THREE.MathUtils.lerp(taz, tbz, eased)
    );

    const damping = 1 - Math.exp(-(reducedMotion ? 22 : isMobile ? 18 : 13) * delta);
    camera.position.lerp(tmpPos, damping);
    currentLookRef.current.lerp(tmpTarget, damping);
    camera.lookAt(currentLookRef.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const fovA = isPortrait ? chA.portraitFov : chA.landscapeFov;
      const fovB = isPortrait ? chB.portraitFov : chB.landscapeFov;
      const targetFov = THREE.MathUtils.lerp(fovA, fovB, eased);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        const fovDamping = 1 - Math.exp(-14 * delta);
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, fovDamping);
        camera.updateProjectionMatrix();
      }
    }

    // 2. Smooth lighting, pooled accent light & mist progression
    const moodA = MOODS[chA.mood];
    const moodB = MOODS[chB.mood];

    tmpBg.copy(moodA.bg).lerp(moodB.bg, eased);
    tmpFog.copy(moodA.fog).lerp(moodB.fog, eased);
    tmpAmb.copy(moodA.ambient).lerp(moodB.ambient, eased);
    tmpHemiSky.copy(moodA.hemiSky).lerp(moodB.hemiSky, eased);
    tmpHemiGnd.copy(moodA.hemiGround).lerp(moodB.hemiGround, eased);
    tmpSun.copy(moodA.sun).lerp(moodB.sun, eased);
    tmpSunOffset.lerpVectors(moodA.sunOffset, moodB.sunOffset, eased);

    const arrivalMistFactor =
      c < 1.2
        ? THREE.MathUtils.lerp(0.032, moodA.fogDensity, smoothstep(0.15, 1.15, c))
        : THREE.MathUtils.lerp(moodA.fogDensity, moodB.fogDensity, eased);

    scene.background = tmpBg;
    if (fogRef.current) {
      fogRef.current.color.copy(tmpFog);
      fogRef.current.density = arrivalMistFactor;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.color.copy(tmpAmb);
      ambientLightRef.current.intensity = THREE.MathUtils.lerp(
        moodA.ambientIntensity,
        moodB.ambientIntensity,
        eased
      );
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(tmpHemiSky);
      hemiLightRef.current.groundColor.copy(tmpHemiGnd);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        moodA.hemiIntensity,
        moodB.hemiIntensity,
        eased
      );
    }
    if (sunLightRef.current) {
      sunLightRef.current.color.copy(tmpSun);
      sunLightRef.current.intensity = THREE.MathUtils.lerp(
        moodA.sunIntensity,
        moodB.sunIntensity,
        eased
      );
      if (!isMobile) {
        sunLightRef.current.position.set(
          currentLookRef.current.x + tmpSunOffset.x,
          tmpSunOffset.y,
          currentLookRef.current.z + tmpSunOffset.z
        );
        sunLightRef.current.target.position.copy(currentLookRef.current);
        sunLightRef.current.target.updateMatrixWorld();
      }
    }

    if (accentLightRef.current) {
      const accA = computeAccentTarget(idxA, tmpAccentPosA, tmpAccentColA);
      const accB = computeAccentTarget(idxB, tmpAccentPosB, tmpAccentColB);
      const lightLerp = 1 - Math.exp(-10 * delta);
      tmpAccentPosA.lerp(tmpAccentPosB, eased);
      accentLightRef.current.position.lerp(tmpAccentPosA, lightLerp);
      tmpAccentColA.lerp(tmpAccentColB, eased);
      accentLightRef.current.color.lerp(tmpAccentColA, lightLerp);
      accentLightRef.current.intensity = THREE.MathUtils.lerp(
        accentLightRef.current.intensity,
        THREE.MathUtils.lerp(accA.intensity, accB.intensity, eased),
        lightLerp
      );
      accentLightRef.current.distance = THREE.MathUtils.lerp(
        accA.distance,
        accB.distance,
        eased
      );
    }

    const activeMood = chA.mood;
    if (activeMood !== lastMoodRef.current) {
      lastMoodRef.current = activeMood;
      ambientAudio.updateMoodMix(activeMood);
    }

    // 3. Sustained Adaptive DPR Monitor
    const perf = perfRef.current;
    perf.accumTime += rawDelta;
    perf.frames += 1;
    if (perf.accumTime >= 0.7) {
      const avgFps = perf.frames / perf.accumTime;
      const minDpr = isMobile ? 0.85 : 1.0;
      const maxDpr = isMobile
        ? Math.min(window.devicePixelRatio || 1, 1.2)
        : Math.min(window.devicePixelRatio || 1, 1.5);
      if (avgFps < 40) {
        perf.lowFpsStreakSec += perf.accumTime;
        perf.highFpsStreakSec = 0;
        if (perf.lowFpsStreakSec >= 1.4 && dpr > minDpr) {
          perf.lowFpsStreakSec = 0;
          setDpr(Math.max(minDpr, Number((dpr - 0.15).toFixed(2))));
        }
      } else if (avgFps >= 55) {
        perf.highFpsStreakSec += perf.accumTime;
        perf.lowFpsStreakSec = 0;
        if (perf.highFpsStreakSec >= 3.0 && dpr < maxDpr) {
          perf.highFpsStreakSec = 0;
          setDpr(Math.min(maxDpr, Number((dpr + 0.15).toFixed(2))));
        }
      } else {
        perf.lowFpsStreakSec = 0;
        perf.highFpsStreakSec = 0;
      }
      perf.accumTime = 0;
      perf.frames = 0;
    }

    // 4. Diagnostics snapshot for integration QA
    if (typeof window !== "undefined") {
      const diag = window.__WEDDING_DIAGNOSTICS__;
      const cont = Number(c.toFixed(3));
      const worldLoaded = getWorldState().worldLoaded;
      if (diag) {
        diag.mountedChapters = mountedListRef.current;
        diag.dpr = dpr;
        diag.continuousChapter = cont;
        diag.geometries = gl.info.memory.geometries;
        diag.textures = gl.info.memory.textures;
        diag.worldLoaded = worldLoaded;
      } else {
        window.__WEDDING_DIAGNOSTICS__ = {
          mountedChapters: mountedListRef.current,
          dpr,
          continuousChapter: cont,
          geometries: gl.info.memory.geometries,
          textures: gl.info.memory.textures,
          worldLoaded,
        };
      }
    }
  });

  const setSlotRef = (idx: number) => (el: THREE.Group | null) => {
    slotRefs.current[idx] = el;
  };

  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={["#cbc7bf", 0.022]} />
      <ambientLight ref={ambientLightRef} intensity={0.55} color="#ddd8d3" />
      <hemisphereLight
        ref={hemiLightRef}
        args={["#e8e4dd", "#696b5c", 0.88]}
      />
      <directionalLight
        ref={sunLightRef}
        position={[18, 22, 34]}
        intensity={1.75}
        color="#ffdcb0"
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
        shadow-camera-near={1}
        shadow-camera-far={75}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />
      {/* Single pooled accent light moving seamlessly across chapters (zero shader recompilations) */}
      <pointLight
        ref={accentLightRef}
        position={[0, 22, 46]}
        intensity={14}
        distance={40}
        color="#ffd18a"
      />

      <ContinuousEstateGround isMobile={isMobile} />

      <group ref={setSlotRef(0)}>
        <SkyLanternsScene />
      </group>
      {scenesMounted && (
        <>
          <group ref={setSlotRef(1)}>
            <MosqueArrivalScene />
          </group>
          <group ref={setSlotRef(2)}>
            <ThresholdScene />
          </group>
          <group ref={setSlotRef(3)}>
            <PrayerHallScene />
          </group>
          <group ref={setSlotRef(4)}>
            <StoryCourtyardScene />
          </group>
          <group ref={setSlotRef(5)}>
            <NikkahCourtyardScene />
          </group>
          <group ref={setSlotRef(6)}>
            <VenueDioramaScene />
          </group>
          <group ref={setSlotRef(7)}>
            <HospitalityPavilionScene />
          </group>
          <group ref={setSlotRef(8)}>
            <ScheduleAlcoveScene />
          </group>
          <group ref={setSlotRef(9)}>
            <BlessingsGardenScene />
          </group>
          <group ref={setSlotRef(10)}>
            <ThousandLanternsScene />
          </group>
        </>
      )}
    </>
  );
}

interface WorldCanvasProps {
  eventSourceRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Single persistent Three.js canvas shared across the entire 13-chapter scroll journey.
 */
export function WorldCanvas({ eventSourceRef }: WorldCanvasProps) {
  const [dpr, setDpr] = useState(1.0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mobile =
      window.innerWidth < 768 ||
      (typeof window.matchMedia === "function" &&
        window.matchMedia("(pointer: coarse)").matches);
    setIsMobile(mobile);
    const maxCap = mobile ? 1.1 : 1.5;
    setDpr(Math.min(window.devicePixelRatio || 1, maxCap));
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.buttons === 0) return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      scrollRuntime.pointerX = (e.clientX / vw) * 2 - 1;
      scrollRuntime.pointerY = -((e.clientY / vh) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 h-dvh w-full overflow-hidden"
      aria-hidden="true"
    >
      <Canvas
        shadows={isMobile ? false : "soft"}
        dpr={dpr}
        camera={{ position: [0, 24.5, 58], fov: 46, near: 0.1, far: 220 }}
        gl={{
          antialias: !isMobile,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
        eventSource={eventSourceRef}
        eventPrefix="client"
      >
        <WorldSceneRig dpr={dpr} isMobile={isMobile} setDpr={setDpr} />
      </Canvas>
    </div>
  );
}
