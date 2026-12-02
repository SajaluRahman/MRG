import * as THREE from "three";

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCachedTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
  isColor = true
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    draw(ctx, width, height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.userData = { shared: true };
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function detRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Honed limestone courtyard stone paver albedo texture (warm #DDD8D3 & #8D8F7E tones).
 */
export function getStonePaverTexture(repeat: [number, number] = [10, 26]): THREE.CanvasTexture {
  return makeCachedTexture(
    `stone-paver-${repeat[0]}x${repeat[1]}`,
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#8a887e";
      ctx.fillRect(0, 0, w, h);

      const cols = 4;
      const rows = 8;
      const cw = w / cols;
      const ch = h / rows;
      let idx = 0;

      for (let r = 0; r < rows; r++) {
        for (let c = -1; c <= cols; c++) {
          idx++;
          const offset = (r % 2) * (cw * 0.5);
          const x = c * cw + offset;
          const y = r * ch;
          const delta = Math.round((detRand(idx) - 0.5) * 18);
          ctx.fillStyle = `rgb(${214 + delta}, ${209 + delta}, ${201 + delta})`;
          ctx.fillRect(x + 2.5, y + 2.5, cw - 5, ch - 5);

          // Mineral speckles
          for (let s = 0; s < 14; s++) {
            const sx = x + 4 + detRand(idx * 31 + s) * (cw - 8);
            const sy = y + 4 + detRand(idx * 57 + s) * (ch - 8);
            ctx.fillStyle =
              s % 2 === 0 ? "rgba(120, 118, 108, 0.14)" : "rgba(255, 252, 246, 0.16)";
            ctx.fillRect(sx, sy, 2, 2);
          }
        }
      }
    },
    repeat
  );
}

/**
 * Matching bump map for courtyard stone pavers.
 */
export function getStonePaverBumpTexture(
  repeat: [number, number] = [10, 26]
): THREE.CanvasTexture {
  return makeCachedTexture(
    `stone-paver-bump-${repeat[0]}x${repeat[1]}`,
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#303030";
      ctx.fillRect(0, 0, w, h);
      const cols = 4;
      const rows = 8;
      const cw = w / cols;
      const ch = h / rows;
      let idx = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = -1; c <= cols; c++) {
          idx++;
          const offset = (r % 2) * (cw * 0.5);
          const val = 195 + Math.round((detRand(idx) - 0.5) * 28);
          ctx.fillStyle = `rgb(${val},${val},${val})`;
          ctx.fillRect(c * cw + offset + 3, r * ch + 3, cw - 6, ch - 6);
        }
      }
    },
    repeat,
    false
  );
}

/**
 * Lime-washed architectural plaster texture with subtle organic stucco depth.
 */
export function getPlasterTexture(): THREE.CanvasTexture {
  return makeCachedTexture(
    "lime-plaster",
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#ddd8d3";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) {
        const x = detRand(i * 3) * w;
        const y = detRand(i * 7) * h;
        const r = 12 + detRand(i * 11) * 34;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
        const shade = i % 2 === 0 ? "rgba(141, 143, 126, 0.08)" : "rgba(255, 253, 249, 0.12)";
        grad.addColorStop(0, shade);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    },
    [2, 2]
  );
}

/**
 * Kerala Mangalore clay tile roof texture + bump depth.
 */
export function getRoofTileTexture(): THREE.CanvasTexture {
  return makeCachedTexture(
    "roof-tiles",
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#5c2a1c";
      ctx.fillRect(0, 0, w, h);
      const cols = 12;
      const rows = 10;
      const cw = w / cols;
      const ch = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cw;
          const y = r * ch;
          const v = Math.round((detRand(r * 31 + c) - 0.5) * 20);
          const grad = ctx.createLinearGradient(x, y, x + cw, y);
          grad.addColorStop(0, `rgb(${78 + v}, ${34 + v}, ${24 + v})`);
          grad.addColorStop(0.5, `rgb(${118 + v}, ${54 + v}, ${36 + v})`);
          grad.addColorStop(1, `rgb(${68 + v}, ${28 + v}, ${20 + v})`);
          ctx.fillStyle = grad;
          ctx.fillRect(x + 1, y + 2, cw - 2, ch - 3);
        }
      }
    },
    [4, 2]
  );
}

/**
 * Pure geometric 8-pointed star jali screen alpha/color texture (no figures).
 */
export function getJaliAlphaTexture(): THREE.CanvasTexture {
  const existing = textureCache.get("jali-alpha");
  if (existing) return existing;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = "#000000";
    const step = 64;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const cx = x + step / 2;
        const cy = y + step / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillRect(-13, -13, 26, 26);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-13, -13, 26, 26);
        ctx.restore();

        ctx.beginPath();
        ctx.moveTo(x, y + 9);
        ctx.lineTo(x + 9, y);
        ctx.lineTo(x, y - 9);
        ctx.lineTo(x - 9, y);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  tex.userData = { shared: true };
  tex.needsUpdate = true;
  textureCache.set("jali-alpha", tex);
  return tex;
}

/**
 * Woven sage, stone & antique gold geometric prayer hall carpet texture.
 */
export function getCarpetTexture(): THREE.CanvasTexture {
  return makeCachedTexture(
    "carpet",
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#4d5243";
      ctx.fillRect(0, 0, w, h);

      // Fine woven textile micro-grain
      for (let y = 0; y < h; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? "rgba(221,216,211,0.035)" : "rgba(0,0,0,0.05)";
        ctx.fillRect(0, y, w, 1.5);
      }

      // Antique brass & warm stone runner borders
      ctx.strokeStyle = "#c9a55b";
      ctx.lineWidth = 10;
      ctx.strokeRect(18, 18, w - 36, h - 36);

      ctx.strokeStyle = "#ddd8d3";
      ctx.lineWidth = 3.5;
      ctx.strokeRect(34, 34, w - 68, h - 68);

      // Central geometric star medallions
      const rows = 4;
      const cell = (h - 96) / rows;
      for (let i = 0; i < rows; i++) {
        const cx = w / 2;
        const cy = 48 + cell * (i + 0.5);
        ctx.save();
        ctx.translate(cx, cy);

        ctx.strokeStyle = "rgba(221, 216, 211, 0.7)";
        ctx.lineWidth = 2.5;
        for (let r = 0; r < 2; r++) {
          ctx.save();
          ctx.rotate((r * Math.PI) / 4);
          ctx.strokeRect(-32, -32, 64, 64);
          ctx.restore();
        }

        ctx.fillStyle = "rgba(141, 143, 126, 0.36)";
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
    [1, 5]
  );
}

/**
 * Rich warm carved Malabar teak woodgrain albedo texture (warm chestnut-amber, never muddy black).
 */
export function getTeakTexture(): THREE.CanvasTexture {
  return makeCachedTexture(
    "teak",
    512,
    512,
    (ctx, w, h) => {
      const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
      baseGrad.addColorStop(0, "#754829");
      baseGrad.addColorStop(0.5, "#875532");
      baseGrad.addColorStop(1, "#6b4124");
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 120; i++) {
        const y = (i / 120) * h;
        ctx.strokeStyle =
          i % 4 === 0 ? "rgba(44, 24, 12, 0.28)" : "rgba(164, 110, 68, 0.2)";
        ctx.lineWidth = 1 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(
          w * 0.33,
          y + Math.sin(i * 0.4) * 8,
          w * 0.66,
          y - Math.cos(i * 0.3) * 7,
          w,
          y
        );
        ctx.stroke();
      }
    },
    [1, 2]
  );
}

/**
 * Decorative stone-ivory & sage scroll border texture (pure ornament, zero text).
 */
export function getScrollParchmentTexture(): THREE.CanvasTexture {
  return makeCachedTexture("scroll-parchment", 512, 256, (ctx, w, h) => {
    ctx.fillStyle = "#ddd8d3";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(141, 143, 126, 0.14)";
    for (let x = 0; x < w; x += 6) {
      ctx.fillRect(x, 0, 1, h);
    }

    ctx.strokeStyle = "#5c5f50";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.strokeStyle = "#8d8f7e";
    ctx.lineWidth = 3;
    ctx.strokeRect(22, 22, w - 44, h - 44);

    const corners: Array<[number, number]> = [
      [38, 38],
      [w - 38, 38],
      [38, h - 38],
      [w - 38, h - 38],
    ];
    for (const [cx, cy] of corners) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = "#8d8f7e";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-8, -8, 16, 16);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-8, -8, 16, 16);
      ctx.restore();
    }
  });
}

/**
 * Subtle pool water ripple bump map.
 */
export function getWaterRippleBumpTexture(): THREE.CanvasTexture {
  return makeCachedTexture(
    "water-bump",
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 42; i++) {
        const cx = detRand(i * 13) * w;
        const cy = detRand(i * 29) * h;
        const r = 16 + detRand(i * 41) * 34;
        ctx.strokeStyle = i % 2 === 0 ? "rgba(215,215,215,0.22)" : "rgba(60,60,60,0.22)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    [3, 3],
    false
  );
}

/**
 * Non-figurative story frame stand-in canvas texture (architectural/botanical motif).
 */
export function getStoryStandInTexture(
  motif: "hills" | "lantern" | "arch" | "jasmine" | "crescent"
): THREE.CanvasTexture {
  return makeCachedTexture(`story-${motif}`, 512, 384, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#66685a");
    grad.addColorStop(1, "#373930");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "#ddd8d3";
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = "#8d8f7e";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    ctx.save();
    ctx.translate(w / 2, h / 2);

    if (motif === "hills") {
      ctx.fillStyle = "#8d8f7e";
      ctx.beginPath();
      ctx.moveTo(-210, 130);
      ctx.quadraticCurveTo(-90, -20, 20, 70);
      ctx.quadraticCurveTo(130, -35, 210, 130);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(221, 216, 211, 0.45)";
      ctx.beginPath();
      ctx.arc(0, -50, 38, 0, Math.PI * 2);
      ctx.fill();
    } else if (motif === "lantern") {
      ctx.strokeStyle = "#ddd8d3";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -135);
      ctx.lineTo(0, -85);
      ctx.stroke();

      ctx.fillStyle = "rgba(221, 216, 211, 0.35)";
      ctx.beginPath();
      ctx.moveTo(0, -85);
      ctx.lineTo(48, -28);
      ctx.lineTo(36, 72);
      ctx.lineTo(0, 102);
      ctx.lineTo(-36, 72);
      ctx.lineTo(-48, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (motif === "arch") {
      ctx.strokeStyle = "#ddd8d3";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-75, 115);
      ctx.lineTo(-75, -15);
      ctx.quadraticCurveTo(-75, -95, 0, -120);
      ctx.quadraticCurveTo(75, -95, 75, -15);
      ctx.lineTo(75, 115);
      ctx.stroke();
    } else if (motif === "jasmine") {
      ctx.fillStyle = "#ddd8d3";
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        ctx.beginPath();
        ctx.ellipse(0, -42, 14, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = "#8d8f7e";
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#ddd8d3";
      ctx.beginPath();
      ctx.arc(0, -10, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#484a3f";
      ctx.beginPath();
      ctx.arc(18, -18, 48, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  });
}

/**
 * Crisp dark-pill "Click here" gallery plaque texture shared across interactive 3D props.
 */
export function getClickHerePlaqueTexture(label = "Click here"): THREE.CanvasTexture {
  const isLong = label.length > 12;
  const width = isLong ? 768 : 512;
  const height = 160;
  return makeCachedTexture(`click-here-plaque-${label}`, width, height, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    const r = 68;
    const pad = 12;
    const x0 = pad;
    const y0 = pad;
    const bw = w - pad * 2;
    const bh = h - pad * 2;

    ctx.beginPath();
    ctx.moveTo(x0 + r, y0);
    ctx.lineTo(x0 + bw - r, y0);
    ctx.quadraticCurveTo(x0 + bw, y0, x0 + bw, y0 + r);
    ctx.lineTo(x0 + bw, y0 + bh - r);
    ctx.quadraticCurveTo(x0 + bw, y0 + bh, x0 + bw - r, y0 + bh);
    ctx.lineTo(x0 + r, y0 + bh);
    ctx.quadraticCurveTo(x0, y0 + bh, x0, y0 + bh - r);
    ctx.lineTo(x0, y0 + r);
    ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
    ctx.closePath();

    ctx.fillStyle = "rgba(37, 39, 32, 0.94)";
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#DDD8D3";
    ctx.stroke();

    ctx.fillStyle = "#DDD8D3";
    ctx.font = `600 ${isLong ? 52 : 58}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, w / 2, h / 2 + 2);
  });
}
