// Works out where everything goes in 3D, using only maths (no Three.js).

// ---------- Where the outer atoms go ----------
// The central atom is at (0, 0, 0). Each outer atom is given as [x, y, z],
// at a distance of 1 from the centre. The angle is only needed for a v-shape,
// because that is the only shape with more than one possible angle.
export function outerPositions(shape, angle) {
  const rad = degrees => degrees * Math.PI / 180;   // JavaScript uses radians

  if (shape === "linear") return [[-1, 0, 0], [1, 0, 0]];

  if (shape === "trigonal planar") {
    // Three points evenly spaced around a flat circle.
    return [90, 210, 330].map(a => [Math.cos(rad(a)), Math.sin(rad(a)), 0]);
  }

  if (shape === "tetrahedral") {
    // Four alternate corners of a cube are the corners of a tetrahedron.
    // Dividing by √3 makes each distance equal to 1.
    const c = 1 / Math.sqrt(3);
    return [[c, c, c], [c, -c, -c], [-c, c, -c], [-c, -c, c]];
  }

  if (shape === "pyramidal") {
    // Three points evenly spaced around a circle that sits below the centre.
    // This circle radius makes the angle between any two bonds exactly 107°.
    const radius = Math.sqrt((1 - Math.cos(rad(107))) / 1.5);
    const height = -Math.sqrt(1 - radius * radius);
    return [90, 210, 330].map(a =>
      [radius * Math.cos(rad(a)), height, radius * Math.sin(rad(a))]);
  }

  if (shape === "v-shape") {
    // Each bond is half of the bond angle away from straight down.
    const half = rad(angle / 2);
    return [[-Math.sin(half), -Math.cos(half), 0], [Math.sin(half), -Math.cos(half), 0]];
  }
}

// ---------- Small vector tools ----------
// A vector is a direction in 3D, written as [x, y, z].
// A "unit vector" is a vector with a length of 1.
export function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

// a * m + b * n
function combine(a, m, b, n) {
  return a.map((value, i) => value * m + b[i] * n);
}

export function toUnit(a) {
  const length = Math.sqrt(dot(a, a));
  return a.map(value => value / length);
}

// Gives a vector at 90° to both a and b.
export function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

// ---------- Where the lone pairs go ----------
// Gives one unit vector for each lone pair on the central atom.
export function lonePairDirections(result) {
  if (!result.lonePairs) return [];
  const bonds = outerPositions(result.shape, result.angle);

  // b points along the middle of the bonds: add them all together.
  let b = [0, 0, 0];
  for (const bond of bonds) b = combine(b, 1, bond, 1);
  b = toUnit(b);

  // One lone pair goes directly opposite the middle of the bonds.
  if (result.lonePairs === 1) return [combine(b, -1, b, 0)];

  // Two lone pairs (v-shape): both on the side away from the bonds, one in
  // front of the plane of the molecule and one behind it.
  const n = toUnit(cross(bonds[0], bonds[1]));   // at 90° to the plane
  const a = 57.5 * Math.PI / 180;
  return [
    combine(b, -Math.cos(a), n,  Math.sin(a)),
    combine(b, -Math.cos(a), n, -Math.sin(a))
  ];
}

// ---------- The bond angle arc ----------
// Which two bonds are marked for each shape (counting from 0).
export const MARKED_BONDS = {
  "linear": [0, 1], "trigonal planar": [1, 2], "tetrahedral": [1, 3],
  "pyramidal": [1, 2], "v-shape": [0, 1]
};

// Gives points along a curve of radius 1, from the first marked bond to the second.
export function arcPoints(result) {
  const bonds = outerPositions(result.shape, result.angle);
  const [i, j] = MARKED_BONDS[result.shape];
  const from = bonds[i];
  const to = bonds[j];

  // The angle between the two bonds, found from their directions.
  // Math.max and Math.min stop tiny decimal errors going outside -1 to 1.
  const cosine = Math.max(-1, Math.min(1, dot(from, to)));
  const angle = Math.acos(cosine);

  // "side" is at 90° to the first bond, in the plane of the arc.
  // Linear bonds don't define a plane, so there we choose straight up.
  const side = result.shape === "linear" ? [0, 1, 0]
    : toUnit(combine(to, 1, from, -cosine));

  // Turn from the first bond to the second in 60 small steps.
  const points = [];
  for (let step = 0; step <= 60; step++) {
    const turn = angle * step / 60;
    points.push(combine(from, Math.cos(turn), side, Math.sin(turn)));
  }
  return points;
}

// ---------- Starting view ----------
// The direction the camera looks from, chosen so the marked angle faces it.
// It is slightly to one side, so the model still looks 3D.
export const START_VIEWS = {
  "linear": [0.2, 0.25, 1], "trigonal planar": [0.3, 0.25, 1],
  "tetrahedral": [1, 0.25, 0.45], "pyramidal": [0.6, 0.6, -1],
  "v-shape": [0.65, 0.2, 1]
};
