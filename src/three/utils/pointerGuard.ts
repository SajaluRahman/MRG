import type { ThreeEvent } from "@react-three/fiber";

/**
 * Prevents 3D raycast interaction when the guest tapped or dragged on an HTML control/card above the canvas.
 */
export function isUiTarget(e: ThreeEvent<PointerEvent | MouseEvent>): boolean {
  const target = e.nativeEvent?.target;
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest(
      'header, button, a, input, textarea, select, label, [role="dialog"], [data-ui-interactive="true"], .glass-panel-dark, .glass-panel-ivory'
    )
  );
}
