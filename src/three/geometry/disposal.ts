import * as THREE from "three";

/**
 * Checks whether an Object3D and all ancestors up to Scene are currently visible.
 */
export function isObjectVisible(object: THREE.Object3D | null | undefined): boolean {
  let cur: THREE.Object3D | null | undefined = object;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

/**
 * Safely disposes GPU geometries, materials, and chapter-owned textures inside an Object3D subtree.
 * Preserves textures flagged with `userData.shared = true` (cached shared procedural textures).
 */
export function disposeObject3D(root: THREE.Object3D | null | undefined): void {
  if (!root) return;

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }

    const mat = (mesh as unknown as { material?: THREE.Material | THREE.Material[] }).material;
    if (!mat) return;

    const materials = Array.isArray(mat) ? mat : [mat];
    for (const m of materials) {
      for (const value of Object.values(m)) {
        if (value && typeof value === "object" && "isTexture" in value) {
          const tex = value as THREE.Texture;
          if (!tex.userData?.shared) {
            tex.dispose();
          }
        }
      }
      m.dispose();
    }
  });
}
