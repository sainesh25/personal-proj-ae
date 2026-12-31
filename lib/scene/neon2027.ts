import * as THREE from "three";

type Point2 = readonly [number, number];

type Stroke = {
  points: readonly Point2[];
  closed?: boolean;
};

const DIGIT_WIDTH = 0.62;
const DIGIT_GAP = 0.26;
const STROKE_RADIUS = 0.05;

const ELLIPSE_STEPS = 24;
const ELLIPSE_CENTER: Point2 = [DIGIT_WIDTH / 2, 0.5];
const ELLIPSE_RX = 0.27;
const ELLIPSE_RY = 0.47;

function buildZeroLoop(): readonly Point2[] {
  const points: Point2[] = [];
  for (let i = 0; i < ELLIPSE_STEPS; i += 1) {
    const angle = (i / ELLIPSE_STEPS) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const x = ELLIPSE_CENTER[0] + ELLIPSE_RX * Math.sign(cos) * Math.abs(cos) ** 0.84;
    const y = ELLIPSE_CENTER[1] + ELLIPSE_RY * Math.sign(sin) * Math.abs(sin) ** 0.84;
    points.push([x, y]);
  }
  return points;
}

const STROKES: Record<string, readonly Stroke[]> = {
  "2": [
    {
      points: [
        [0.09, 0.8],
        [0.15, 0.92],
        [0.3, 0.98],
        [0.46, 0.94],
        [0.54, 0.81],
        [0.48, 0.67],
        [0.31, 0.44],
        [0.14, 0.18],
        [0.06, 0.04],
      ],
    },
    {
      points: [
        [0.05, 0.04],
        [0.3, 0.04],
        [0.58, 0.04],
      ],
    },
  ],
  "0": [{ points: buildZeroLoop(), closed: true }],
  "7": [
    {
      points: [
        [0.05, 0.96],
        [0.3, 0.96],
        [0.56, 0.96],
      ],
    },
    {
      points: [
        [0.56, 0.96],
        [0.47, 0.68],
        [0.36, 0.36],
        [0.24, 0.04],
      ],
    },
  ],
};

const TEXT = "2027";

export const NEON_2027_WIDTH =
  (TEXT.length - 1) * (DIGIT_WIDTH + DIGIT_GAP) + DIGIT_WIDTH;

/**
 * Full-strength tube colours. The scene scales the core colour down whenever
 * the numbers sit behind copy, so text keeps its contrast against the glow.
 */
export const NEON_CORE_COLOR = new THREE.Color(1.0, 0.86, 0.7).multiplyScalar(1.5);
export const NEON_HALO_COLOR = new THREE.Color(1.0, 0.42, 0.62);

export type Neon2027 = {
  group: THREE.Group;
  coreMaterial: THREE.MeshBasicMaterial;
  haloMaterial: THREE.MeshBasicMaterial;
  dispose: () => void;
};

function toCurve(stroke: Stroke, offsetX: number): THREE.CatmullRomCurve3 {
  const vectors = stroke.points.map(
    ([x, y]) => new THREE.Vector3(x + offsetX, y - 0.5, 0),
  );
  return new THREE.CatmullRomCurve3(vectors, stroke.closed ?? false, "centripetal", 0.5);
}

/**
 * Builds "2027" as extruded neon tubing: every glyph is a set of tubular
 * strokes so the numbers read as real 3D forms under bloom.
 */
export function buildNeon2027(): Neon2027 {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];

  const coreMaterial = new THREE.MeshBasicMaterial({
    color: NEON_CORE_COLOR.clone(),
    toneMapped: false,
  });

  const haloMaterial = new THREE.MeshBasicMaterial({
    color: NEON_HALO_COLOR.clone(),
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });

  const totalWidth = NEON_2027_WIDTH;
  const startX = -totalWidth / 2;

  for (let index = 0; index < TEXT.length; index += 1) {
    const glyph = TEXT[index];
    const strokes = STROKES[glyph];
    if (!strokes) continue;

    const offsetX = startX + index * (DIGIT_WIDTH + DIGIT_GAP);

    for (const stroke of strokes) {
      const curve = toCurve(stroke, offsetX);
      const tubularSegments = Math.max(12, Math.round(curve.getLength() * 26));

      const coreGeometry = new THREE.TubeGeometry(
        curve,
        tubularSegments,
        STROKE_RADIUS,
        12,
        stroke.closed ?? false,
      );
      const core = new THREE.Mesh(coreGeometry, coreMaterial);
      group.add(core);
      geometries.push(coreGeometry);

      const haloGeometry = new THREE.TubeGeometry(
        curve,
        Math.max(10, Math.round(tubularSegments / 2)),
        STROKE_RADIUS * 2.1,
        10,
        stroke.closed ?? false,
      );
      const halo = new THREE.Mesh(haloGeometry, haloMaterial);
      group.add(halo);
      geometries.push(haloGeometry);

      if (stroke.closed) continue;

      for (const end of [0, 1] as const) {
        const point = curve.getPoint(end);
        const capGeometry = new THREE.SphereGeometry(STROKE_RADIUS, 12, 10);
        const cap = new THREE.Mesh(capGeometry, coreMaterial);
        cap.position.copy(point);
        group.add(cap);
        geometries.push(capGeometry);

        const haloCapGeometry = new THREE.SphereGeometry(STROKE_RADIUS * 2.1, 10, 8);
        const haloCap = new THREE.Mesh(haloCapGeometry, haloMaterial);
        haloCap.position.copy(point);
        group.add(haloCap);
        geometries.push(haloCapGeometry);
      }
    }
  }

  return {
    group,
    coreMaterial,
    haloMaterial,
    dispose: () => {
      for (const geometry of geometries) geometry.dispose();
      coreMaterial.dispose();
      haloMaterial.dispose();
    },
  };
}
