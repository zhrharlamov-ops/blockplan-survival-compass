export interface Point { x: number; z: number }
export type CoordinateDirection = "toNether" | "toOverworld";

export interface ConvertedPoint {
  exact: Point;
  rounded: Point;
}

function cleanZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

/** Convert horizontal block coordinates. Y is unchanged and therefore not accepted here. */
export function convertPoint(point: Point, direction: CoordinateDirection): ConvertedPoint {
  const factor = direction === "toNether" ? 1 / 8 : 8;
  const exact = { x: cleanZero(point.x * factor), z: cleanZero(point.z * factor) };
  return {
    exact,
    rounded: { x: cleanZero(Math.round(exact.x)), z: cleanZero(Math.round(exact.z)) },
  };
}

export function horizontalDistance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.z - a.z);
}

export function coordinateDifference(a: Point, b: Point): Point {
  return { x: cleanZero(b.x - a.x), z: cleanZero(b.z - a.z) };
}
