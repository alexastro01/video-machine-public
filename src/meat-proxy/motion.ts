import { Easing, interpolate } from "remotion";

export type Point = readonly [x: number, y: number];

export const progress = (
  frame: number,
  start: number,
  length: number,
  easing = Easing.inOut(Easing.cubic),
) => interpolate(frame, [start, start + length], [0, 1], {
  easing,
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
});

export const arrive = (frame: number, start: number, length = 22) =>
  progress(frame, start, length, Easing.out(Easing.cubic));

export function cubicRoute(start: Point, a: Point, b: Point, end: Point) {
  const points: Point[] = [start];
  const distances = [0];
  const samples = 72;
  for (let i = 1; i <= samples; i++) {
    const t = i / samples;
    const u = 1 - t;
    const coord = (axis: 0 | 1) =>
      u ** 3 * start[axis] + 3 * u * u * t * a[axis] +
      3 * u * t * t * b[axis] + t ** 3 * end[axis];
    const point: Point = [coord(0), coord(1)];
    const previous = points[i - 1];
    points.push(point);
    distances.push(distances[i - 1] + Math.hypot(point[0] - previous[0], point[1] - previous[1]));
  }
  return { d: `M ${start.join(" ")} C ${a.join(" ")}, ${b.join(" ")}, ${end.join(" ")}`, points, distances };
}

export type Route = ReturnType<typeof cubicRoute>;

export function pointOnRoute(route: Route, fraction: number): Point {
  const { distances, points } = route;
  const target = Math.max(0, Math.min(1, fraction)) * distances.at(-1)!;
  const upper = distances.findIndex((distance) => distance >= target);
  if (upper <= 0) return points[0];
  const from = points[upper - 1];
  const to = points[upper];
  const t = (target - distances[upper - 1]) / (distances[upper] - distances[upper - 1]);
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
}
