// Small orthographic 3D model projected into SVG. Heading rotates on the ground
// plane; the cab remains ahead of the trailer instead of rotating a flat sprite.
type Point = [number, number, number];
type Face = { points: Point[]; fill: string; stroke?: string; layer?: number };
export function truckFaces(heading: number) {
  const c = Math.cos(heading),
    s = Math.sin(heading);
  const faces: Face[] = [];
  const world = ([x, y, z]: Point): Point => [x * c - y * s, x * s + y * c, z];
  const project = (point: Point) => {
    const [u, v, z] = world(point);
    return `${((u - v) * 0.8660254).toFixed(2)},${((u + v) * 0.5 - z).toFixed(2)}`;
  };
  const add = (points: Point[], fill: string, stroke?: string, layer = 0) =>
    faces.push({ points, fill, stroke, layer });
  function box(
    x0: number,
    x1: number,
    y0: number,
    y1: number,
    z0: number,
    z1: number,
    colors: string[],
  ) {
    // Only camera-facing sides; roofs stay horizontal while the truck turns.
    if (c + s > 0)
      add(
        [
          [x1, y0, z0],
          [x1, y1, z0],
          [x1, y1, z1],
          [x1, y0, z1],
        ],
        colors[1],
      );
    else
      add(
        [
          [x0, y1, z0],
          [x0, y0, z0],
          [x0, y0, z1],
          [x0, y1, z1],
        ],
        colors[1],
      );
    if (c - s > 0)
      add(
        [
          [x1, y1, z0],
          [x0, y1, z0],
          [x0, y1, z1],
          [x1, y1, z1],
        ],
        colors[2],
      );
    else
      add(
        [
          [x0, y0, z0],
          [x1, y0, z0],
          [x1, y0, z1],
          [x0, y0, z1],
        ],
        colors[2],
      );
    add(
      [
        [x0, y0, z1],
        [x1, y0, z1],
        [x1, y1, z1],
        [x0, y1, z1],
      ],
      colors[0],
    );
  }
  box(-64, 63, -18, 18, 10, 15, ["#454761", "#26273e", "#383a50"]);
  box(-64, 29, -20, 20, 17, 61, ["#f0f2df", "#b3be85", "#d6dfa8"]);
  // Trailer ribbing on the visible side, projected with the body.
  const side = c - s > 0 ? 20.2 : -20.2;
  for (let x = -59; x < 28; x += 7)
    add(
      [
        [x, side, 20],
        [x, side, 58],
      ],
      "none",
      "#a7b57b",
      100,
    );
  box(34, 63, -19, 19, 15, 49, ["#fafbf3", "#c1c6d3", "#e1e4e8"]);
  // Front windscreen, grille, headlights, and bumper are attached to the cab.
  if (c + s > 0) {
    add(
      [
        [63.2, -15, 31],
        [63.2, 15, 31],
        [63.2, 15, 44],
        [63.2, -15, 44],
      ],
      "#272b49",
      undefined,
      101,
    );
    add(
      [
        [63.4, -13, 20],
        [63.4, 13, 20],
        [63.4, 13, 27],
        [63.4, -13, 27],
      ],
      "#525a72",
      undefined,
      101,
    );
    for (const y of [-15, 10])
      add(
        [
          [63.5, y, 17],
          [63.5, y + 5, 17],
          [63.5, y + 5, 20],
          [63.5, y, 20],
        ],
        "#f2facf",
        undefined,
        101.2,
      );
    add(
      [
        [64, -19, 13],
        [64, 19, 13],
        [64, 19, 16],
        [64, -19, 16],
      ],
      "#e8ebef",
      undefined,
      101.2,
    );
  }
  const cabSide = c - s > 0 ? 19.3 : -19.3;
  add(
    [
      [39, cabSide, 33],
      [59, cabSide, 33],
      [59, cabSide, 44],
      [39, cabSide, 44],
    ],
    "#363c5c",
    undefined,
    101,
  );
  add(
    [
      [41, cabSide, 27],
      [47, cabSide, 27],
    ],
    "none",
    "#81899a",
    101,
  );
  // Wheels are vertical circles, not rotated ellipses pasted on the road.
  for (const x of [-48, -32, 50])
    for (const y of [-21, 21]) {
      const points: Point[] = [];
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        points.push([x + Math.cos(a) * 8, y, 9 + Math.sin(a) * 8]);
      }
      add(points, "#111526", "#30364b", 1.4);
      const rim: Point[] = [];
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        rim.push([
          x + Math.cos(a) * 3.4,
          y + (y > 0 ? 0.1 : -0.1),
          9 + Math.sin(a) * 3.4,
        ]);
      }
      add(rim, "#9da5b7", undefined, 1.5);
    }
  const depth = (face: Face) =>
    face.points.reduce((sum, p) => {
      const [u, v, z] = world(p);
      return sum + u + v + z * 1.65;
    }, 0) /
      face.points.length +
    (face.layer || 0);
  faces.sort((a, b) => depth(a) - depth(b));
  return faces.map((face) => ({
    points: face.points.map(project).join(" "),
    fill: face.fill,
    stroke: face.stroke || "none",
  }));
}

// A fixed pool lets animation update geometry without destroying/reparsing SVG
// nodes on every frame. Unused faces stay hidden when the viewing angle changes.
export function truckMarkup(heading: number) {
  const faces = truckFaces(heading);
  return `<ellipse cx="0" cy="2" rx="75" ry="22" fill="#0e1038" opacity=".3"/>` +
    Array.from({ length: 64 }, (_, index) => {
      const face = faces[index];
      return `<polygon data-truck-face="${index}" points="${face?.points || ""}" fill="${face?.fill || "none"}" stroke="${face?.stroke || "none"}" stroke-width="1" stroke-linejoin="round"${face ? "" : ' display="none"'}/>`;
    }).join("");
}
