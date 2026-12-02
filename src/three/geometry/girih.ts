import * as THREE from "three";

export interface BakedGirihPattern {
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
}

/**
 * Pre-bakes a multi-ring Islamic geometric star-and-polygon (girih) pattern in XZ.
 * Each line segment vertex stores an `aReveal` threshold [0..1] based on radial distance
 * from the center so the GPU only updates `uReveal` at runtime with zero geometry rebuilds.
 */
export function createBakedGirihPattern(maxRadius = 3.6): BakedGirihPattern {
  const segments: Array<{
    ax: number;
    az: number;
    bx: number;
    bz: number;
    reveal: number;
  }> = [];

  const pushSeg = (ax: number, az: number, bx: number, bz: number) => {
    const midR = Math.hypot((ax + bx) * 0.5, (az + bz) * 0.5);
    const reveal = Math.min(1, Math.max(0.01, midR / maxRadius));
    segments.push({ ax, az, bx, bz, reveal });
  };

  // Concentric 10-fold / 20-fold Islamic star polygons radiating outward
  const rings = [
    { rInner: 0.25, rOuter: 0.72, folds: 10 },
    { rInner: 0.72, rOuter: 1.42, folds: 10 },
    { rInner: 1.42, rOuter: 2.24, folds: 10 },
    { rInner: 2.24, rOuter: 3.15, folds: 20 },
  ];

  for (const ring of rings) {
    const { rInner, rOuter, folds } = ring;
    const step = (Math.PI * 2) / folds;
    const rMid = (rInner + rOuter) * 0.5;

    for (let i = 0; i < folds; i++) {
      const a0 = i * step;
      const aHalf = a0 + step * 0.5;
      const a1 = (i + 1) * step;
      const aPrevHalf = a0 - step * 0.5;

      const xIn0 = Math.cos(a0) * rInner;
      const zIn0 = Math.sin(a0) * rInner;
      const xIn1 = Math.cos(a1) * rInner;
      const zIn1 = Math.sin(a1) * rInner;

      const xOut0 = Math.cos(a0) * rOuter;
      const zOut0 = Math.sin(a0) * rOuter;
      const xOutHalf = Math.cos(aHalf) * rOuter;
      const zOutHalf = Math.sin(aHalf) * rOuter;

      const xMidHalf = Math.cos(aHalf) * rMid;
      const zMidHalf = Math.sin(aHalf) * rMid;
      const xMidPrev = Math.cos(aPrevHalf) * rMid;
      const zMidPrev = Math.sin(aPrevHalf) * rMid;

      // Star zigzag spokes
      pushSeg(xIn0, zIn0, xMidHalf, zMidHalf);
      pushSeg(xMidHalf, zMidHalf, xIn1, zIn1);

      // Interlaced girih kite facets
      pushSeg(xMidPrev, zMidPrev, xOut0, zOut0);
      pushSeg(xOut0, zOut0, xMidHalf, zMidHalf);

      // Outer decagonal/icosagonal perimeter rosette arcs
      pushSeg(xOut0, zOut0, xOutHalf, zOutHalf);
      pushSeg(xOutHalf, zOutHalf, Math.cos(a1) * rOuter, Math.sin(a1) * rOuter);

      // Inner structural web
      pushSeg(xIn0, zIn0, xIn1, zIn1);
    }
  }

  // Sort segments outward from center for orderly GPU attributes
  segments.sort((u, v) => u.reveal - v.reveal);

  const positions = new Float32Array(segments.length * 6);
  const reveals = new Float32Array(segments.length * 2);

  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    const pIdx = i * 6;
    positions[pIdx] = s.ax;
    positions[pIdx + 1] = 0.015;
    positions[pIdx + 2] = s.az;
    positions[pIdx + 3] = s.bx;
    positions[pIdx + 4] = 0.015;
    positions[pIdx + 5] = s.bz;

    const rIdx = i * 2;
    reveals[rIdx] = s.reveal;
    reveals[rIdx + 1] = s.reveal;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aReveal", new THREE.BufferAttribute(reveals, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uReveal: { value: 0.05 },
      uGoldColor: { value: new THREE.Color("#e8c166") },
      uWhiteColor: { value: new THREE.Color("#f7f1e3") },
    },
    vertexShader: /* glsl */ `
      attribute float aReveal;
      varying float vReveal;
      void main() {
        vReveal = aReveal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uReveal;
      uniform vec3 uGoldColor;
      uniform vec3 uWhiteColor;
      varying float vReveal;
      void main() {
        float edge = smoothstep(uReveal, uReveal - 0.08, vReveal);
        if (edge < 0.02) discard;
        vec3 col = mix(uWhiteColor, uGoldColor, smoothstep(0.0, 0.9, vReveal));
        gl_FragColor = vec4(col, edge * 0.92);
      }
    `,
  });

  return { geometry, material };
}
