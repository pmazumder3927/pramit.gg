import type { DrawingPoint } from "./types";

// One-Euro-style low-pass: each new raw point is blended with the previous
// smoothed point. Higher alpha = more responsive, less smoothing. ~0.4 is a
// good default for finger/mouse input that doesn't introduce visible lag.
export function lowPass(
  prev: DrawingPoint | null,
  next: DrawingPoint,
  alpha: number,
): DrawingPoint {
  if (!prev) return next;
  return {
    x: prev.x + (next.x - prev.x) * alpha,
    y: prev.y + (next.y - prev.y) * alpha,
    p:
      typeof next.p === "number" || typeof prev.p === "number"
        ? (prev.p ?? next.p ?? 0.5) +
          ((next.p ?? prev.p ?? 0.5) - (prev.p ?? next.p ?? 0.5)) * alpha
        : undefined,
    t: next.t,
  };
}

// Total Euclidean length of a polyline.
export function pathLength(points: DrawingPoint[]): number {
  let length = 0;
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    length += Math.hypot(dx, dy);
  }
  return length;
}

// Ramer-Douglas-Peucker simplification — drops points that don't change the
// shape much. We use it before serializing strokes for storage so payloads
// stay small. Returns a fresh array; preserves first and last points.
export function simplify(
  points: DrawingPoint[],
  tolerance: number,
): DrawingPoint[] {
  if (points.length <= 2) return points.slice();
  const result: DrawingPoint[] = [];
  rdp(points, 0, points.length - 1, tolerance * tolerance, result);
  result.push(points[points.length - 1]);
  return result;
}

function rdp(
  points: DrawingPoint[],
  first: number,
  last: number,
  tol2: number,
  out: DrawingPoint[],
) {
  let maxDist = 0;
  let index = first;
  const a = points[first];
  const b = points[last];

  for (let i = first + 1; i < last; i += 1) {
    const d2 = pointSegmentDist2(points[i], a, b);
    if (d2 > maxDist) {
      maxDist = d2;
      index = i;
    }
  }

  if (maxDist > tol2) {
    rdp(points, first, index, tol2, out);
    rdp(points, index, last, tol2, out);
  } else {
    out.push(a);
  }
}

function pointSegmentDist2(p: DrawingPoint, a: DrawingPoint, b: DrawingPoint) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) {
    const ex = p.x - a.x;
    const ey = p.y - a.y;
    return ex * ex + ey * ey;
  }
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const sx = a.x + dx * t - p.x;
  const sy = a.y + dy * t - p.y;
  return sx * sx + sy * sy;
}
