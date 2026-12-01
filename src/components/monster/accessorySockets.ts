/**
 * UNIT REVIEW ARCADE — MONSTER ACCESSORY SOCKET SYSTEM
 * 
 * Maps accessories to specific attachment anchors (sockets) per monster body shape.
 * Ensures hats sit naturally on head crowns, glasses align with eye centers,
 * scarves drape smoothly across chest lines, and wings sprout correctly from shoulder blades.
 */

import type { MonsterBodyShape, ShopItemCategory } from '../../types/monster';

export interface SocketTransform {
  x: number;
  y: number;
  scale: number;
  rotation?: number;
}

export interface BodyShapeSockets {
  hat: SocketTransform;
  glasses: SocketTransform;
  clothing: SocketTransform;
  wings: SocketTransform;
  aura: SocketTransform;
}

/**
 * Normalized 200x200 canvas socket offsets per body shape.
 * Standard base reference point is centered at (100, 100).
 */
export const BODY_SHAPE_SOCKETS: Record<MonsterBodyShape, BodyShapeSockets> = {
  blob: {
    hat: { x: 0, y: 0, scale: 1.0, rotation: 0 },
    glasses: { x: 0, y: 0, scale: 1.0 },
    clothing: { x: 0, y: 0, scale: 1.0 },
    wings: { x: 0, y: 0, scale: 1.0 },
    aura: { x: 0, y: 0, scale: 1.0 },
  },
  fuzzy: {
    hat: { x: 0, y: -2, scale: 1.04, rotation: 0 },
    glasses: { x: 0, y: 0, scale: 1.02 },
    clothing: { x: 0, y: 1, scale: 1.02 },
    wings: { x: 0, y: -2, scale: 1.06 },
    aura: { x: 0, y: 0, scale: 1.05 },
  },
  sprout: {
    hat: { x: 0, y: -8, scale: 0.92, rotation: 0 },
    glasses: { x: 0, y: 0, scale: 0.95 },
    clothing: { x: 0, y: 4, scale: 0.94 },
    wings: { x: 0, y: 3, scale: 0.95 },
    aura: { x: 0, y: 0, scale: 0.98 },
  },
  slime: {
    hat: { x: 0, y: 10, scale: 1.08, rotation: 0 },
    glasses: { x: 0, y: 0, scale: 1.02 },
    clothing: { x: 0, y: 8, scale: 1.05 },
    wings: { x: 0, y: 8, scale: 1.06 },
    aura: { x: 0, y: 6, scale: 1.04 },
  },
  chubby: {
    hat: { x: 0, y: 1, scale: 1.02, rotation: 0 },
    glasses: { x: 0, y: 0, scale: 1.02 },
    clothing: { x: 0, y: 3, scale: 1.1 },
    wings: { x: 0, y: 2, scale: 1.12 },
    aura: { x: 0, y: 0, scale: 1.08 },
  },
  star: {
    hat: { x: 0, y: -7, scale: 0.88, rotation: 0 },
    glasses: { x: 0, y: 0, scale: 0.96 },
    clothing: { x: 0, y: -1, scale: 0.92 },
    wings: { x: 0, y: -2, scale: 1.02 },
    aura: { x: 0, y: 0, scale: 1.06 },
  },
};

/**
 * Computes an SVG transform string for the specified category and body shape.
 * Origin is anchored around (100, 100) so scaling and rotation occur around the monster's center.
 */
export function getSocketTransform(
  bodyShape: MonsterBodyShape = 'blob',
  category: ShopItemCategory
): string {
  const sockets = BODY_SHAPE_SOCKETS[bodyShape] || BODY_SHAPE_SOCKETS.blob;
  const socket = sockets[category as keyof BodyShapeSockets];
  if (!socket) return '';

  const { x, y, scale, rotation } = socket;
  if (x === 0 && y === 0 && scale === 1.0 && (!rotation || rotation === 0)) {
    return '';
  }

  // Transform around center (100, 100)
  let transform = `translate(${x}, ${y})`;
  if (scale !== 1.0) {
    transform += ` translate(100, 100) scale(${scale}) translate(-100, -100)`;
  }
  if (rotation && rotation !== 0) {
    transform += ` rotate(${rotation}, 100, 100)`;
  }

  return transform;
}
