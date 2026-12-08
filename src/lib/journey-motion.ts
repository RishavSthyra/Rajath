import { truckFaces } from "./truck-geometry";
import { TRUCK_DOCK_CLEARANCE } from "./freight-route";

const routeLengths = new WeakMap<SVGPathElement, number>();
const facePools = new WeakMap<SVGGElement, SVGPolygonElement[]>();

/** The SVG route is illustrative, never connected to a production tracking feed. */
export function paintJourney(progress: number) {
  const route = document.querySelector<SVGPathElement>("#cargo-route");
  const truck = document.querySelector<SVGGElement>(".journey-truck");
  const trace = document.querySelector<SVGPathElement>(".journey-route-trace");
  if (!route || !truck || !trace) return;
  let length = routeLengths.get(route);
  if (length === undefined) {
    length = route.getTotalLength();
    routeLengths.set(route, length);
  }
  const clamped = Math.max(0, Math.min(1, progress));
  // Keep the full vehicle on the road: its rear starts at the collection bay,
  // and its cab stops just short of the destination threshold.
  const travelled =
    TRUCK_DOCK_CLEARANCE + (length - TRUCK_DOCK_CLEARANCE * 2) * clamped;
  const point = route.getPointAtLength(travelled);
  const before = route.getPointAtLength(Math.max(0, travelled - 12));
  const after = route.getPointAtLength(Math.min(length, travelled + 12));
  const dx = after.x - before.x,
    dy = after.y - before.y;
  // Invert the isometric ground projection to get the actual vehicle heading.
  const heading = Math.atan2(
    dy - dx / (2 * 0.8660254),
    dy + dx / (2 * 0.8660254),
  );
  truck.setAttribute("transform", `translate(${point.x} ${point.y})`);
  truck.setAttribute("data-heading", heading.toFixed(4));
  truck.setAttribute("data-forward", `${dx.toFixed(3)},${dy.toFixed(3)}`);
  let pool = facePools.get(truck);
  if (!pool) {
    pool = Array.from(truck.querySelectorAll<SVGPolygonElement>("[data-truck-face]"));
    facePools.set(truck, pool);
  }
  const faces = truckFaces(heading);
  pool.forEach((polygon, index) => {
    const face = faces[index];
    polygon.setAttribute("display", face ? "inline" : "none");
    if (!face) return;
    polygon.setAttribute("points", face.points);
    polygon.setAttribute("fill", face.fill);
    polygon.setAttribute("stroke", face.stroke);
  });
  trace.style.strokeDasharray = `${length}`;
  trace.style.strokeDashoffset = `${length * (1 - clamped)}`;
  const progressBar = document.querySelector<HTMLElement>(".journey-progress");
  if (progressBar) progressBar.style.width = `${clamped * 100}%`;
  truck.dataset.progress = clamped.toFixed(4);
}
