export const PORTAL_MIN_W = 2, PORTAL_MAX_W = 21, PORTAL_MIN_H = 3, PORTAL_MAX_H = 21;

export interface PortalResult {
  valid: boolean;
  error?: string;
  obsidian: number;
  corners: number;
  innerBlocks: number;
  outerW: number;
  outerH: number;
}

/** Interior width/height (the purple area). Corners are optional in vanilla Java. */
export function portalObsidian(width: number, height: number, withCorners: boolean): PortalResult {
  const outerW = width + 2, outerH = height + 2;
  const base = { obsidian: 0, corners: 0, innerBlocks: 0, outerW, outerH };
  if (!Number.isInteger(width) || !Number.isInteger(height)) return { ...base, valid: false, error: "Размеры должны быть целыми числами." };
  if (width < PORTAL_MIN_W || width > PORTAL_MAX_W) return { ...base, valid: false, error: `Ширина проёма: от ${PORTAL_MIN_W} до ${PORTAL_MAX_W} блоков.` };
  if (height < PORTAL_MIN_H || height > PORTAL_MAX_H) return { ...base, valid: false, error: `Высота проёма: от ${PORTAL_MIN_H} до ${PORTAL_MAX_H} блоков.` };
  const corners = withCorners ? 4 : 0;
  return { valid: true, obsidian: 2 * width + 2 * height + corners, corners, innerBlocks: width * height, outerW, outerH };
}
