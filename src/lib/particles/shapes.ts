/**
 * Point clouds for the particle field. Every shape is generated in code, so
 * there are no 3D model files to download. Shapes fit in a radius of about 2.
 */
export type ShapeName =
  | "year"
  | "scatter"
  | "services"
  | "merge"
  | "bell"
  | "trophy"
  | "house"
  | "envelope";

type Vec3 = [number, number, number];
type Sampler = () => Vec3;
type Random = () => number;

/** Seeded generator (mulberry32), so shapes are identical on every load. */
export function createRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted(random: Random, parts: [weight: number, sampler: Sampler][]): Sampler {
  const total = parts.reduce((sum, [weight]) => sum + weight, 0);
  return () => {
    let roll = random() * total;
    for (const [weight, sampler] of parts) {
      roll -= weight;
      if (roll <= 0) return sampler();
    }
    return parts[parts.length - 1][1]();
  };
}

const jitter = (random: Random, amount: number) => (random() - 0.5) * 2 * amount;

function line(random: Random, a: Vec3, b: Vec3, thickness = 0.03): Sampler {
  return () => {
    const t = random();
    return [0, 1, 2].map(
      (axis) => a[axis] + (b[axis] - a[axis]) * t + jitter(random, thickness),
    ) as Vec3;
  };
}

function box(random: Random, center: Vec3, size: Vec3, edgeShare = 0.55): Sampler {
  return () => {
    const point = [random() - 0.5, random() - 0.5, random() - 0.5];
    const face = Math.floor(random() * 3);
    point[face] = random() < 0.5 ? -0.5 : 0.5;
    if (random() < edgeShare) {
      const second = (face + 1 + Math.floor(random() * 2)) % 3;
      point[second] = random() < 0.5 ? -0.5 : 0.5;
    }
    return point.map(
      (value, axis) => center[axis] + value * size[axis] + jitter(random, 0.012),
    ) as Vec3;
  };
}

function sphere(random: Random, center: Vec3, radius: number): Sampler {
  return () => {
    const z = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const ring = Math.sqrt(1 - z * z);
    return [
      center[0] + Math.cos(angle) * ring * radius,
      center[1] + Math.sin(angle) * ring * radius,
      center[2] + z * radius,
    ];
  };
}

/** Spins a [radius, height] outline around the Y axis. */
function lathe(random: Random, outline: [number, number][]): Sampler {
  const segments = outline.slice(1).map((end, index) => {
    const start = outline[index];
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const weight = length * (0.12 + (start[0] + end[0]) / 2);
    const sampler: Sampler = () => {
      const t = random();
      const radius = start[0] + (end[0] - start[0]) * t;
      const angle = random() * Math.PI * 2;
      return [Math.cos(angle) * radius, start[1] + (end[1] - start[1]) * t, Math.sin(angle) * radius];
    };
    return [weight, sampler] as [number, Sampler];
  });
  return pickWeighted(random, segments);
}

function arc(
  random: Random,
  center: Vec3,
  radius: [number, number],
  from: number,
  to: number,
  tube: number,
): Sampler {
  return () => {
    const angle = from + (to - from) * random();
    const around = random() * Math.PI * 2;
    const spread = Math.cos(around) * tube;
    return [
      center[0] + Math.cos(angle) * (radius[0] + spread),
      center[1] + Math.sin(angle) * (radius[1] + spread),
      center[2] + Math.sin(around) * tube,
    ];
  };
}

/** The last two digits of the year, drawn as text and given some depth. */
function year(random: Random, digits: string): Sampler {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 320;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return sphere(random, [0, 0, 0], 1.7);
  context.font = "900 330px 'Arial Narrow', Arial, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.fillText(digits, 200, 280, 380);
  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 128;

  const inside: [number, number][] = [];
  const edge: [number, number][] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!filled(x, y)) continue;
      inside.push([x, y]);
      if (!filled(x - 2, y) || !filled(x + 2, y) || !filled(x, y - 2) || !filled(x, y + 2)) {
        edge.push([x, y]);
      }
    }
  }
  return () => {
    const onEdge = random() < 0.6;
    const source = onEdge ? edge : inside;
    const [x, y] = source[Math.floor(random() * source.length)];
    const z = onEdge ? jitter(random, 0.32) : random() < 0.5 ? -0.32 : 0.32;
    return [(x + random() - 200) / 88, (160 - y - random()) / 88, z];
  };
}

/** A gateway cube wired to the services around it. */
function services(random: Random): Sampler {
  const nodes: Vec3[] = [
    [-1.6, 1.1, 0.3],
    [0.1, 1.6, -0.5],
    [1.65, 0.8, 0.4],
    [1.45, -1.05, -0.4],
    [-0.1, -1.6, 0.5],
    [-1.65, -0.75, -0.3],
  ];
  return pickWeighted(random, [
    [3.4, box(random, [0, 0, 0], [0.95, 0.95, 0.95])],
    ...nodes.map((node) => [1.2, box(random, node, [0.5, 0.5, 0.5])] as [number, Sampler]),
    ...nodes.map((node) => [0.42, line(random, [0, 0, 0], node, 0.018)] as [number, Sampler]),
    ...nodes.map(
      (node, index) =>
        [0.16, line(random, node, nodes[(index + 1) % nodes.length], 0.01)] as [number, Sampler],
    ),
  ]);
}

/** A git graph: two branches leave the main line and merge back into it. */
function merge(random: Random): Sampler {
  const branch = (from: number, to: number, x: number): Sampler => () => {
    const t = random();
    const ease = Math.min(1, Math.min(t, 1 - t) / 0.28);
    const bend = ease * ease * (3 - 2 * ease);
    return [
      -0.55 + (x + 0.55) * bend + jitter(random, 0.035),
      from + (to - from) * t + jitter(random, 0.02),
      0.25 * bend + jitter(random, 0.035),
    ];
  };
  const commit = (x: number, y: number, z = 0, radius = 0.2): [number, Sampler] => [
    radius * 5,
    sphere(random, [x, y, z], radius),
  ];
  return pickWeighted(random, [
    [2.2, line(random, [-0.55, -2, 0], [-0.55, 2, 0], 0.035)],
    [2.2, branch(-1.5, 1.45, 1.2)],
    [1.4, branch(-0.9, 0.75, -1.45)],
    commit(-0.55, -1.5),
    commit(-0.55, -0.9, 0, 0.15),
    commit(-0.55, 0.75, 0, 0.15),
    commit(-0.55, 1.5, 0, 0.32),
    commit(1.2, -0.45, 0.25),
    commit(1.2, 0.35, 0.25),
    commit(-1.45, -0.08, 0.25),
  ]);
}

function bell(random: Random): Sampler {
  return pickWeighted(random, [
    [
      9,
      lathe(random, [
        [0.02, 1.35],
        [0.45, 1.25],
        [0.78, 0.95],
        [0.92, 0.45],
        [1.0, -0.25],
        [1.2, -0.75],
        [1.55, -1.1],
        [1.55, -1.25],
      ]),
    ],
    [1.6, lathe(random, [[1.55, -1.1], [1.56, -1.25]])],
    [0.9, sphere(random, [0, -1.45, 0], 0.32)],
    [0.6, arc(random, [0, 1.52, 0], [0.2, 0.2], 0, Math.PI * 2, 0.05)],
  ]);
}

function trophy(random: Random): Sampler {
  return pickWeighted(random, [
    [
      8,
      lathe(random, [
        [1.12, 1.7],
        [1.08, 1.0],
        [0.85, 0.35],
        [0.4, -0.1],
        [0.16, -0.3],
        [0.16, -0.95],
        [0.5, -1.1],
      ]),
    ],
    [1.3, lathe(random, [[1.12, 1.68], [1.13, 1.74]])],
    [1.1, arc(random, [1.08, 1.0, 0], [0.62, 0.52], -Math.PI * 0.62, Math.PI * 0.5, 0.06)],
    [1.1, arc(random, [-1.08, 1.0, 0], [0.62, 0.52], Math.PI * 0.5, Math.PI * 1.62, 0.06)],
    [2.4, box(random, [0, -1.4, 0], [1.35, 0.55, 1.35])],
  ]);
}

function house(random: Random): Sampler {
  const roof: Sampler = () => {
    const side = random() < 0.5 ? -1 : 1;
    const t = random() < 0.25 ? Math.round(random()) : random();
    const z = random() < 0.35 ? (random() < 0.5 ? -1 : 1) : random() * 2 - 1;
    return [side * 1.75 * (1 - t), 0.3 + 1.35 * t, z * 1.12];
  };
  const front = 0.96;
  return pickWeighted(random, [
    [5, box(random, [0, -0.6, 0], [2.7, 1.8, 1.9], 0.6)],
    [4.4, roof],
    [1.3, box(random, [0, -1.0, front], [0.55, 1.0, 0.04], 0.9)],
    [0.8, box(random, [-0.85, -0.45, front], [0.5, 0.5, 0.04], 0.95)],
    [0.8, box(random, [0.85, -0.45, front], [0.5, 0.5, 0.04], 0.95)],
    [0.8, box(random, [0.95, 1.25, -0.3], [0.32, 0.8, 0.32])],
  ]);
}

function envelope(random: Random): Sampler {
  const z = 0.16;
  return pickWeighted(random, [
    [5, box(random, [0, 0, 0], [3.7, 2.4, 0.3], 0.5)],
    [1.5, line(random, [-1.85, 1.2, z], [0, -0.2, z], 0.03)],
    [1.5, line(random, [1.85, 1.2, z], [0, -0.2, z], 0.03)],
    [0.6, line(random, [-1.85, -1.2, z], [-0.55, 0.12, z], 0.02)],
    [0.6, line(random, [1.85, -1.2, z], [0.55, 0.12, z], 0.02)],
  ]);
}

function scatter(random: Random): Sampler {
  return () => [jitter(random, 7), jitter(random, 4), jitter(random, 4)];
}

export function createShape(name: ShapeName, count: number, yearDigits: string): Float32Array {
  const random = createRandom(name.length * 7919 + count);
  const samplers: Record<ShapeName, () => Sampler> = {
    year: () => year(random, yearDigits),
    scatter: () => scatter(random),
    services: () => services(random),
    merge: () => merge(random),
    bell: () => bell(random),
    trophy: () => trophy(random),
    house: () => house(random),
    envelope: () => envelope(random),
  };
  const sample = samplers[name]();
  const positions = new Float32Array(count * 3);
  for (let index = 0; index < count; index++) positions.set(sample(), index * 3);
  return positions;
}
