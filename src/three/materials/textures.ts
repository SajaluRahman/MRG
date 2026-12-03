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
  tex.anisotropy = 4;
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
    256,
    256,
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
          ctx.fillRect(x + 1.5, y + 1.5, cw - 3, ch - 3);

          for (let s = 0; s < 3; s++) {
            const sx = x + 3 + detRand(idx * 31 + s) * (cw - 6);
            const sy = y + 3 + detRand(idx * 57 + s) * (ch - 6);
            ctx.fillStyle =
              s % 2 === 0 ? "rgba(120, 118, 108, 0.14)" : "rgba(255, 252, 246, 0.16)";
            ctx.fillRect(sx, sy, 1.5, 1.5);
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
    256,
    256,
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
          ctx.fillRect(c * cw + offset + 2, r * ch + 2, cw - 4, ch - 4);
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
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#ddd8d3";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const x = detRand(i * 3) * w;
        const y = detRand(i * 7) * h;
        const r = 8 + detRand(i * 11) * 20;
        ctx.fillStyle =
          i % 2 === 0 ? "rgba(141, 143, 126, 0.08)" : "rgba(255, 253, 249, 0.11)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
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
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#5c2a1c";
      ctx.fillRect(0, 0, w, h);
      const cols = 8;
      const rows = 8;
      const cw = w / cols;
      const ch = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cw;
          const y = r * ch;
          const v = Math.round((detRand(r * 31 + c) - 0.5) * 20);
          ctx.fillStyle = `rgb(${94 + v}, ${42 + v}, ${29 + v})`;
          ctx.fillRect(x + 1, y + 1.5, cw - 2, ch - 2.5);
          ctx.fillStyle = `rgb(${120 + v}, ${56 + v}, ${38 + v})`;
          ctx.fillRect(x + cw * 0.25, y + 1.5, cw * 0.5, ch - 2.5);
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
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#4d5243";
      ctx.fillRect(0, 0, w, h);

      for (let y = 0; y < h; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? "rgba(221,216,211,0.035)" : "rgba(0,0,0,0.05)";
        ctx.fillRect(0, y, w, 1.5);
      }

      ctx.strokeStyle = "#c9a55b";
      ctx.lineWidth = 5;
      ctx.strokeRect(9, 9, w - 18, h - 18);

      ctx.strokeStyle = "#ddd8d3";
      ctx.lineWidth = 2;
      ctx.strokeRect(17, 17, w - 34, h - 34);

      const rows = 4;
      const cell = (h - 48) / rows;
      for (let i = 0; i < rows; i++) {
        const cx = w / 2;
        const cy = 24 + cell * (i + 0.5);
        ctx.save();
        ctx.translate(cx, cy);

        ctx.strokeStyle = "rgba(221, 216, 211, 0.7)";
        ctx.lineWidth = 1.6;
        for (let r = 0; r < 2; r++) {
          ctx.save();
          ctx.rotate((r * Math.PI) / 4);
          ctx.strokeRect(-16, -16, 32, 32);
          ctx.restore();
        }

        ctx.fillStyle = "rgba(141, 143, 126, 0.36)";
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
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
    256,
    256,
    (ctx, w, h) => {
      const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
      baseGrad.addColorStop(0, "#754829");
      baseGrad.addColorStop(0.5, "#875532");
      baseGrad.addColorStop(1, "#6b4124");
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 64; i++) {
        const y = (i / 64) * h;
        ctx.strokeStyle =
          i % 4 === 0 ? "rgba(44, 24, 12, 0.28)" : "rgba(164, 110, 68, 0.2)";
        ctx.lineWidth = 1 + (i % 2);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(
          w * 0.33,
          y + Math.sin(i * 0.4) * 5,
          w * 0.66,
          y - Math.cos(i * 0.3) * 4,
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

/**
 * Lightweight 64x32 warm studio reflection environment texture (avoids expensive offscreen CubeCamera + PMREM compilation).
 */
export function getWarmStudioEnvTexture(): THREE.CanvasTexture {
  const existing = textureCache.get("warm-studio-env");
  if (existing) return existing;

  const tex = makeCachedTexture("warm-studio-env", 64, 32, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#fff4dd");
    grad.addColorStop(0.38, "#e6dfd5");
    grad.addColorStop(0.55, "#8d8f7e");
    grad.addColorStop(1, "#484a3e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const sunGrad = ctx.createRadialGradient(w * 0.5, h * 0.28, 1, w * 0.5, h * 0.28, w * 0.28);
    sunGrad.addColorStop(0, "rgba(255, 241, 212, 0.95)");
    sunGrad.addColorStop(1, "rgba(255, 241, 212, 0)");
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);
  });
  tex.mapping = THREE.EquirectangularReflectionMapping;
  return tex;
}

export function getVenuePaverTexture(): THREE.CanvasTexture {
  return makeCachedTexture(
    "venue-paver",
    256,
    256,
    (g, w, h) => {
      g.fillStyle = "#b5a595";
      g.fillRect(0, 0, w, h);
      const bw = 32;
      const bh = 16;
      let idx = 0;
      for (let y = 0; y < h / bh; y++) {
        for (let x = -1; x < w / bw; x++) {
          idx++;
          const ox = (y % 2) * (bw / 2);
          const v = Math.round(detRand(idx) * 26 - 13);
          g.fillStyle = `rgb(${176 + v},${150 + v},${130 + v})`;
          g.fillRect(x * bw + ox + 1, y * bh + 1, bw - 2, bh - 2);
        }
      }
    },
    [10, 10]
  );
}

export function getVenuePanelTexture(wallW: number): THREE.CanvasTexture {
  return makeCachedTexture(
    `venue-panel-${wallW}`,
    128,
    256,
    (g, w, h) => {
      g.fillStyle = "#3b3c40";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#8c8d92";
      g.lineWidth = 2;
      g.strokeRect(1, 1, w - 2, h - 2);
      g.strokeStyle = "#26272a";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(0, h / 2);
      g.lineTo(w, h / 2);
      g.stroke();
    },
    [wallW / 1.9, 1]
  );
}

export function getVenueBandTexture(wallW: number): THREE.CanvasTexture {
  return makeCachedTexture(
    `venue-band-${wallW}`,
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
    [wallW / 1.4, 1.3 / 1.4]
  );
}

export function getVenueMaroonTexture(): THREE.CanvasTexture {
  return makeCachedTexture(
    "venue-maroon",
    128,
    128,
    (g, w, h) => {
      g.fillStyle = "#6d2c27";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#e8d9cf";
      g.fillStyle = "#e8d9cf";
      g.lineWidth = 2;
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          const cx = x * 32 + (y % 2) * 16;
          const cy = y * 32 + 16;
          for (let r = 7; r <= 22; r += 7.5) {
            g.beginPath();
            g.arc(cx, cy + 15, r, Math.PI * 1.1, Math.PI * 1.9);
            g.stroke();
          }
          g.beginPath();
          g.moveTo(cx, cy + 15);
          g.lineTo(cx, cy - 2);
          g.stroke();
          g.beginPath();
          g.arc(cx, cy - 4, 2.5, 0, Math.PI * 2);
          g.fill();
        }
      }
    },
    [2, 2.4]
  );
}

export function getVenueSignTexture(): THREE.CanvasTexture {
  return makeCachedTexture("venue-sign", 1024, 320, (g, w) => {
    g.clearRect(0, 0, w, 320);
    g.fillStyle = "#ffffff";
    g.textBaseline = "alphabetic";
    g.font = '600 195px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
    g.save();
    g.translate(w / 2, 190);
    const letters = ["A", "L", "M", "A"];
    const widths = letters.map((c) => g.measureText(c).width);
    const gap = 8;
    const total = widths.reduce((a, b) => a + b, 0) + gap * 3;
    let cursor = -total / 2;
    g.textAlign = "left";
    letters.forEach((c, idx) => {
      g.fillText(c, cursor, 0);
      cursor += widths[idx] + gap;
    });
    g.restore();

    g.font = '500 54px "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
    g.textAlign = "center";
    g.fillStyle = "#e4e5e8";
    g.fillText("CONVENTION CENTRE", w / 2, 270);
  });
}

const photoTextureCache = new Map<string, THREE.Texture>();
const imagePreloadCache = new Map<string, Promise<void>>();

export function getCachedPhotoTexture(key: string): THREE.Texture | null {
  return photoTextureCache.get(key) ?? null;
}

/**
 * Preloads & decodes an image URL for both DOM UI and Three.js textures.
 */
export function loadCachedPhotoTexture(
  key: string,
  url: string,
  cropAspect?: number
): Promise<THREE.Texture | null> {
  const cached = photoTextureCache.get(key);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.anisotropy = 4;
        tex.userData = { shared: true };

        if (cropAspect) {
          const img = tex.image as { width?: number; height?: number } | undefined;
          const imgAspect = img?.width && img?.height ? img.width / img.height : 0.72;
          if (imgAspect < cropAspect) {
            const repeatY = imgAspect / cropAspect;
            tex.repeat.set(1, repeatY);
            tex.offset.set(0, 1 - repeatY);
          } else if (imgAspect > cropAspect) {
            const repeatX = cropAspect / imgAspect;
            tex.repeat.set(repeatX, 1);
            tex.offset.set((1 - repeatX) * 0.5, 0);
          }
        }

        tex.needsUpdate = true;
        photoTextureCache.set(key, tex);
        resolve(tex);
      },
      undefined,
      () => resolve(null)
    );
  });
}

function decodeDomImage(url: string): Promise<void> {
  const existing = imagePreloadCache.get(url);
  if (existing) return existing;

  const p = new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(() => resolve()).catch(() => resolve());
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = url;
  });
  imagePreloadCache.set(url, p);
  return p;
}

/**
 * Preloads all fonts, photography, card textures, and procedural textures before the invitation reveals.
 */
export async function preloadAllExperienceAssets(
  onProgress: (pct: number, stage: string) => void,
  isCancelled: () => boolean
): Promise<void> {
  onProgress(8, "Loading invitation photography...");

  const domImages = [
    "/images/nikkah-card.jpg",
    "/images/wedding-card.jpg",
    "/images/groom-jasalu.jpg",
    "/images/bride-rinsa.jpg",
    "/images/WhatsApp%20Image%202026-12-01%20at%2023.53.45.jpeg",
    "/images/WhatsApp%20Image%202026-12-01%20at%2023.57.27.jpeg",
  ];

  const fontsPromise =
    typeof document !== "undefined" && document.fonts?.ready
      ? Promise.race([
          document.fonts.ready.then(() => undefined),
          new Promise<void>((res) => setTimeout(res, 1100)),
        ])
      : Promise.resolve();

  await Promise.race([
    Promise.allSettled([
      fontsPromise,
      ...domImages.map((u) => decodeDomImage(u)),
      loadCachedPhotoTexture(
        "prayer-left",
        "/images/WhatsApp%20Image%202026-12-01%20at%2023.53.45.jpeg"
      ),
      loadCachedPhotoTexture(
        "prayer-right",
        "/images/WhatsApp%20Image%202026-12-01%20at%2023.57.27.jpeg"
      ),
      loadCachedPhotoTexture("story-groom", "/images/groom-jasalu.jpg", 0.9 / 1.28),
      loadCachedPhotoTexture("story-bride", "/images/bride-rinsa.jpg", 0.9 / 1.28),
    ]),
    new Promise<void>((res) => setTimeout(res, 2600)),
  ]);
  if (isCancelled()) return;

  onProgress(42, "Building courtyard & architectural textures...");

  const procJobs: Array<() => unknown> = [
    () => getStonePaverTexture([12, 60]),
    () => getStonePaverTexture([6, 4]),
    () => getStonePaverTexture([4, 2.5]),
    () => getStonePaverBumpTexture([12, 60]),
    () => getPlasterTexture(),
    () => getTeakTexture(),
    () => getRoofTileTexture(),
    () => getCarpetTexture(),
    () => getJaliAlphaTexture(),
    () => getScrollParchmentTexture(),
    () => getClickHerePlaqueTexture("Click here"),
    () => getClickHerePlaqueTexture("Click or drag here"),
    () => getVenuePaverTexture(),
    () => getVenuePanelTexture(25),
    () => getVenueBandTexture(25),
    () => getVenueMaroonTexture(),
    () => getVenueSignTexture(),
    () => getWaterRippleBumpTexture(),
    () => getWarmStudioEnvTexture(),
  ];

  for (let i = 0; i < procJobs.length; i += 3) {
    if (isCancelled()) return;
    procJobs[i]?.();
    procJobs[i + 1]?.();
    procJobs[i + 2]?.();
    const frac = Math.min(1, (i + 3) / procJobs.length);
    onProgress(Math.round(42 + frac * 26), "Building courtyard & architectural textures...");
    await new Promise<void>((res) => requestAnimationFrame(() => res()));
  }
}

/**
 * Incrementally warms shared procedural textures during idle windows if needed.
 */
export function prewarmSharedTexturesStepwise(): () => void {
  const jobs: Array<() => unknown> = [
    () => getPlasterTexture(),
    () => getTeakTexture(),
    () => getRoofTileTexture(),
    () => getCarpetTexture(),
    () => getJaliAlphaTexture(),
    () => getScrollParchmentTexture(),
    () => getClickHerePlaqueTexture("Click here"),
    () => getClickHerePlaqueTexture("Click or drag here"),
    () => getVenuePaverTexture(),
    () => getVenuePanelTexture(25),
    () => getVenueBandTexture(25),
    () => getVenueMaroonTexture(),
    () => getVenueSignTexture(),
    () => getWaterRippleBumpTexture(),
  ];

  let idx = 0;
  let timer = 0;
  let cancelled = false;

  const step = () => {
    if (cancelled || idx >= jobs.length) return;
    jobs[idx++]();
    timer = window.setTimeout(step, 85);
  };

  timer = window.setTimeout(step, 450);
  return () => {
    cancelled = true;
    window.clearTimeout(timer);
  };
}
