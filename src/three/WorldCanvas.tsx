"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CHAPTERS, type MoodName } from "@/config/chapters";
import { scrollRuntime } from "@/lib/scrollStore";
import { getWorldState, useWorldSelector } from "@/lib/worldState";
import { ambientAudio } from "@/lib/audio";
import {
  getStonePaverBumpTexture,
  getStonePaverTexture,
  getWarmStudioEnvTexture,
  prewarmSharedTexturesStepwise,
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
 * (extending from Z = +66 behind camera in Ch 1 down to Z = -146 in Ch 13)
 * so there is never a floor gap or coplanar Y = 0 z-fighting seam.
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

function WorldSceneRig({ dpr, isMobile, setDpr }: WorldSceneRigProps) {
  const { camera, scene, gl } = useThree();
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);

  const reducedMotion = useWorldSelector((s) => s.reducedMotion);
  const [mosqueWarm, setMosqueWarm] = useState(false);
  const [activeBucket, setActiveBucket] = useState(0);

  // Assign lightweight 64x32 warm studio environment map & warm Mosque + textures smoothly
  useEffect(() => {
    scene.environment = getWarmStudioEnvTexture();
    const stopPrewarm = prewarmSharedTexturesStepwise();
    const timer = setTimeout(() => setMosqueWarm(true), 80);
    return () => {
      clearTimeout(timer);
      stopPrewarm();
    };
  }, [scene]);

  const mountedKeyRef = useRef("");
  const mountedListRef = useRef<string[]>(["ch1-sky"]);

  // Adaptive DPR tracking: adjusts ONLY after sustained performance changes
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

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const c = scrollRuntime.continuousChapter;
    const bucket = Math.min(CHAPTERS.length - 1, Math.max(0, Math.round(c * 2) / 2));
    if (Math.abs(bucket - activeBucket) >= 0.49) {
      setActiveBucket(bucket);
    }

    // 1. Interpolate camera along continuous chapter curve
    const idxA = Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(c)));
    const idxB = Math.min(CHAPTERS.length - 1, idxA + 1);
    const frac = Math.min(1, Math.max(0, c - idxA));
    let transitionFrac = frac;
    if (idxA === 5) {
      // Hold inside Story courtyard so both Jasalu (1/2) & Rinsa (2/2) stay in view before gliding to Nikkah
      transitionFrac = smoothstep(0.72, 1.0, frac);
    } else if (idxA === 8) {
      // Hold on Alma Convention Center diorama while sticky venue card is pinned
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

    // Ensure Ch 3 -> Ch 4 descent sweeps safely around outside & down in front of the Z=13.6 gateway before entering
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

    // Frame-rate-independent damping ensures consistent smooth camera motion across 30/60/120Hz displays
    const damping = 1 - Math.exp(-(reducedMotion ? 16 : 9.5) * delta);
    camera.position.lerp(tmpPos, damping);
    currentLookRef.current.lerp(tmpTarget, damping);
    camera.lookAt(currentLookRef.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const fovA = isPortrait ? chA.portraitFov : chA.landscapeFov;
      const fovB = isPortrait ? chB.portraitFov : chB.landscapeFov;
      const targetFov = THREE.MathUtils.lerp(fovA, fovB, eased);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        const fovDamping = 1 - Math.exp(-10.5 * delta);
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, fovDamping);
        camera.updateProjectionMatrix();
      }
    }

    // 2. Smooth lighting & mist mood progression: Dawn -> Daylight -> Dusk -> Night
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
      sunLightRef.current.position.set(
        currentLookRef.current.x + tmpSunOffset.x,
        tmpSunOffset.y,
        currentLookRef.current.z + tmpSunOffset.z
      );
      sunLightRef.current.target.position.copy(currentLookRef.current);
      sunLightRef.current.target.updateMatrixWorld();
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
      const minDpr = isMobile ? 0.9 : 1.0;
      const maxDpr = isMobile
        ? Math.min(window.devicePixelRatio || 1, 1.25)
        : Math.min(window.devicePixelRatio || 1, 1.6);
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

    // 4. Diagnostics snapshot for integration QA (avoid allocating per-frame arrays)
    if (typeof window !== "undefined") {
      const key = `${bucket}|${mosqueWarm}`;
      if (key !== mountedKeyRef.current) {
        mountedKeyRef.current = key;
        mountedListRef.current = computeMountedList(bucket, mosqueWarm);
      }
      const diag = window.__WEDDING_DIAGNOSTICS__;
      const cont = Number(c.toFixed(3));
      if (diag) {
        diag.mountedChapters = mountedListRef.current;
        diag.dpr = dpr;
        diag.continuousChapter = cont;
        diag.geometries = gl.info.memory.geometries;
        diag.textures = gl.info.memory.textures;
      } else {
        window.__WEDDING_DIAGNOSTICS__ = {
          mountedChapters: mountedListRef.current,
          dpr,
          continuousChapter: cont,
          geometries: gl.info.memory.geometries,
          textures: gl.info.memory.textures,
        };
      }
    }
  });

  // Determine windowed mount flags: warm nearby chapters before showing, dispose distant chapters
  const inWindow = (chapterIdx: number) => Math.abs(activeBucket - chapterIdx) <= 2.1;

  const showSky = inWindow(0) || activeBucket <= 1.8;
  const showMosque = mosqueWarm && (inWindow(1) || inWindow(2) || activeBucket <= 3.1);
  const showThreshold = inWindow(3);
  const showPrayerHall = inWindow(4);
  const showStory = inWindow(5);
  const showNikkah = inWindow(6) || inWindow(7);
  const showVenue = inWindow(8);
  const showHospitality = inWindow(9);
  const showSchedule = inWindow(10);
  const showBlessingsGarden = inWindow(11);
  const showFinale = inWindow(12);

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
        castShadow
        shadow-mapSize={isMobile ? [512, 512] : [1024, 1024]}
        shadow-bias={-0.0006}
        shadow-camera-near={1}
        shadow-camera-far={75}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />

      <ContinuousEstateGround isMobile={isMobile} />

      {showSky && <SkyLanternsScene />}
      {showMosque && <MosqueArrivalScene />}
      {showThreshold && <ThresholdScene />}
      {showPrayerHall && <PrayerHallScene />}
      {showStory && <StoryCourtyardScene />}
      {showNikkah && <NikkahCourtyardScene />}
      {showVenue && <VenueDioramaScene />}
      {showHospitality && <HospitalityPavilionScene />}
      {showSchedule && <ScheduleAlcoveScene />}
      {showBlessingsGarden && <BlessingsGardenScene />}
      {showFinale && <ThousandLanternsScene />}
    </>
  );
}

function computeMountedList(bucket: number, mosqueWarm: boolean): string[] {
  const list: string[] = [];
  const inW = (idx: number) => Math.abs(bucket - idx) <= 2.1;
  if (inW(0) || bucket <= 1.8) list.push("ch1-sky");
  if (mosqueWarm && (inW(1) || inW(2) || bucket <= 3.1)) list.push("ch2-3-mosque");
  if (inW(3)) list.push("ch4-threshold");
  if (inW(4)) list.push("ch5-hall");
  if (inW(5)) list.push("ch6-story");
  if (inW(6) || inW(7)) list.push("ch7-8-nikkah");
  if (inW(8)) list.push("ch9-venue");
  if (inW(9)) list.push("ch10-hospitality");
  if (inW(10)) list.push("ch11-schedule");
  if (inW(11)) list.push("ch12-garden");
  if (inW(12)) list.push("ch13-finale");
  return list;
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
    const maxCap = mobile ? 1.15 : 1.5;
    setDpr(Math.min(window.devicePixelRatio || 1, maxCap));
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      scrollRuntime.pointerX = (e.clientX / vw) * 2 - 1;
      scrollRuntime.pointerY = -((e.clientY / vh) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  void getWorldState;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 h-dvh w-full overflow-hidden"
      aria-hidden="true"
    >
      <Canvas
        shadows={isMobile ? "basic" : "soft"}
        dpr={dpr}
        camera={{ position: [0, 24.5, 58], fov: 46, near: 0.1, far: 220 }}
        gl={{
          antialias: true,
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
