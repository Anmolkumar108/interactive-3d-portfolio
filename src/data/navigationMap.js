/**
 * Collision-free waypoint navigation graph, AABB obstacle map,
 * destination stand points, and natural-language command parser for FUTUREVERSE.
 */

export const ROOM_WALK_BOUNDS = {
  minX: -2.75,
  maxX: 2.75,
  minZ: -2.75,
  maxZ: 2.75,
};

// Solid AABB obstacles inside the 6.4m x 6.4m studio (with character radius padding)
export const STUDIO_OBSTACLES = [
  { id: 'desk', minX: -1.48, maxX: 1.48, minZ: -2.9, maxZ: -1.62 },
  { id: 'chair', minX: -0.38, maxX: 0.38, minZ: -1.78, maxZ: -1.12 },
  { id: 'bookshelf', minX: -3.2, maxX: -2.62, minZ: -2.35, maxZ: -1.05 },
  { id: 'plant-back-left', minX: -3.1, maxX: -2.2, minZ: -3.1, maxZ: -2.2 },
  { id: 'plant-front-left', minX: -3.1, maxX: -2.18, minZ: 2.22, maxZ: 3.1 },
  { id: 'achievements-cabinet', minX: 1.92, maxX: 3.15, minZ: -3.15, maxZ: -1.92 },
  { id: 'side-table', minX: 2.08, maxX: 3.05, minZ: -0.45, maxZ: 0.55 },
  { id: 'contact-terminal', minX: 1.82, maxX: 2.98, minZ: 1.82, maxZ: 2.98 },
];

// Walkable floor hub waypoints forming a collision-free navigation graph
export const WAYPOINT_NODES = {
  entrance: { x: 0, z: 2.05, neighbors: ['frontCenter'] },
  frontCenter: { x: 0, z: 1.35, neighbors: ['entrance', 'center', 'frontLeft', 'frontRight'] },
  center: { x: 0, z: 0.15, neighbors: ['frontCenter', 'midLeft', 'midRight', 'deskFront'] },
  deskFront: { x: 0.54, z: -0.92, neighbors: ['center', 'midLeft', 'midRight', 'deskApproachLeft'] },
  deskApproachLeft: { x: -0.88, z: -1.12, neighbors: ['deskFront', 'midLeft', 'backLeft'] },
  frontLeft: { x: -1.48, z: 1.48, neighbors: ['frontCenter', 'midLeft'] },
  midLeft: { x: -1.55, z: 0.1, neighbors: ['frontLeft', 'center', 'deskFront', 'deskApproachLeft', 'backLeft'] },
  backLeft: { x: -1.65, z: -1.38, neighbors: ['midLeft', 'deskApproachLeft'] },
  frontRight: { x: 1.48, z: 1.48, neighbors: ['frontCenter', 'midRight'] },
  midRight: { x: 1.42, z: 0.05, neighbors: ['frontRight', 'center', 'deskFront', 'backRight'] },
  backRight: { x: 1.62, z: -1.52, neighbors: ['midRight'] },
};

// Exact destination configs for all 9 navigation sections + sit-at-desk
export const DESTINATION_CONFIG = {
  welcome: {
    id: 'welcome',
    label: 'Home',
    standPos: [0, 0, 1.15],
    approachNode: 'frontCenter',
    lookAt: [0, 2.26, -0.58],
    promptText: 'Inspect Welcome Display',
  },
  computer: {
    id: 'computer',
    label: 'Portfolio',
    standPos: [0.54, 0, -0.92],
    approachNode: 'deskFront',
    lookAt: [0, 1.12, -2.35],
    sitAtDesk: true,
    promptText: 'Use Developer Workstation',
  },
  photo: {
    id: 'photo',
    label: 'About',
    standPos: [-0.88, 0, -1.16],
    approachNode: 'deskApproachLeft',
    lookAt: [-0.4, 1.15, -2.35],
    promptText: 'Inspect Identity Card & About',
  },
  bookshelf: {
    id: 'bookshelf',
    label: 'Education',
    standPos: [-1.68, 0, -1.18],
    approachNode: 'backLeft',
    lookAt: [-3.1, 1.55, -1.18],
    promptText: 'Inspect Bookshelf & Education',
  },
  keyboard: {
    id: 'keyboard',
    label: 'Skills',
    standPos: [1.66, 0, -1.56],
    approachNode: 'backRight',
    lookAt: [2.42, 2.0, -3.08],
    promptText: 'Inspect Technical Skills',
  },
  projects: {
    id: 'projects',
    label: 'Projects',
    standPos: [1.42, 0, 0.05],
    approachNode: 'midRight',
    lookAt: [3.15, 1.7, 0],
    promptText: 'Inspect Project Showcase',
  },
  trophy: {
    id: 'trophy',
    label: 'Achievements',
    standPos: [1.54, 0, -1.54],
    approachNode: 'backRight',
    lookAt: [2.52, 0.98, -2.52],
    promptText: 'Inspect Trophy Showcase',
  },
  certificates: {
    id: 'certificates',
    label: 'Certificates',
    standPos: [-1.52, 0, 1.42],
    approachNode: 'frontLeft',
    lookAt: [-3.15, 1.64, 1.42],
    promptText: 'Inspect Certificates',
  },
  phone: {
    id: 'phone',
    label: 'Contact',
    standPos: [1.46, 0, 1.5],
    approachNode: 'frontRight',
    lookAt: [2.35, 1.05, 2.38],
    promptText: 'Open Contact Terminal',
  },
};

/**
 * Resolves AABB collisions against room walls and interior furniture.
 * Allows skipping chair collision when character is sitting/standing up at the chair.
 */
export function resolveStudioCollision(x, z, { ignoreChair = false } = {}) {
  let nextX = Math.max(ROOM_WALK_BOUNDS.minX, Math.min(ROOM_WALK_BOUNDS.maxX, x));
  let nextZ = Math.max(ROOM_WALK_BOUNDS.minZ, Math.min(ROOM_WALK_BOUNDS.maxZ, z));

  for (const box of STUDIO_OBSTACLES) {
    if (ignoreChair && box.id === 'chair') continue;

    if (
      nextX > box.minX &&
      nextX < box.maxX &&
      nextZ > box.minZ &&
      nextZ < box.maxZ
    ) {
      const penLeft = Math.abs(nextX - box.minX);
      const penRight = Math.abs(box.maxX - nextX);
      const penTop = Math.abs(nextZ - box.minZ);
      const penBottom = Math.abs(box.maxZ - nextZ);
      const minPen = Math.min(penLeft, penRight, penTop, penBottom);

      if (minPen === penLeft) nextX = box.minX;
      else if (minPen === penRight) nextX = box.maxX;
      else if (minPen === penTop) nextZ = box.minZ;
      else nextZ = box.maxZ;
    }
  }

  return { x: nextX, z: nextZ };
}

/**
 * Computes a collision-free waypoint path from (startX, startZ) to destinationId using BFS.
 */
export function computeNavigationPath(startX, startZ, destinationId) {
  const dest = DESTINATION_CONFIG[destinationId];
  if (!dest) return [];

  // Find closest waypoint node to character's current position
  let startNodeKey = 'center';
  let minDistSq = Infinity;
  for (const [key, node] of Object.entries(WAYPOINT_NODES)) {
    const dx = node.x - startX;
    const dz = node.z - startZ;
    const dSq = dx * dx + dz * dz;
    if (dSq < minDistSq) {
      minDistSq = dSq;
      startNodeKey = key;
    }
  }

  const targetNodeKey = dest.approachNode;
  const queue = [[startNodeKey]];
  const visited = new Set([startNodeKey]);
  let nodeChain = [targetNodeKey];

  while (queue.length > 0) {
    const path = queue.shift();
    const current = path[path.length - 1];
    if (current === targetNodeKey) {
      nodeChain = path;
      break;
    }
    const neighbors = WAYPOINT_NODES[current]?.neighbors ?? [];
    for (const nextKey of neighbors) {
      if (!visited.has(nextKey)) {
        visited.add(nextKey);
        queue.push([...path, nextKey]);
      }
    }
  }

  const points = nodeChain.map((k) => [WAYPOINT_NODES[k].x, WAYPOINT_NODES[k].z]);
  const [finalX, finalZ] = [dest.standPos[0], dest.standPos[2]];
  const last = points[points.length - 1];
  if (!last || Math.hypot(last[0] - finalX, last[1] - finalZ) > 0.005) {
    points.push([finalX, finalZ]);
  }
  return points;
}

/**
 * Parses natural-language visitor commands into destination / action intents.
 */
export function parseVisitorCommand(rawText) {
  const text = rawText.trim().toLowerCase();
  if (!text) return null;

  if (text.includes('sit') || text.includes('chair') || text.includes('desktop') || text.includes('desk') || text.includes('computer') || text.includes('portfolio')) {
    return { type: 'navigate', destinationId: 'computer', label: 'Developer Desk' };
  }
  if (text.includes('achiev') || text.includes('trophy') || text.includes('award') || text.includes('hacksphere') || text.includes('hackathon')) {
    return { type: 'navigate', destinationId: 'trophy', label: 'Achievements' };
  }
  if (text.includes('certif') || text.includes('credential') || text.includes('adca') || text.includes('generative') || text.includes('deloitte') || text.includes('forage') || text.includes('freecodecamp')) {
    return { type: 'navigate', destinationId: 'certificates', label: 'Certificates' };
  }
  if (text.includes('educat') || text.includes('book') || text.includes('study') || text.includes('bca') || text.includes('sityog') || text.includes('bseb') || text.includes('degree')) {
    return { type: 'navigate', destinationId: 'bookshelf', label: 'Education' };
  }
  if (text.includes('skill') || text.includes('tech') || text.includes('keyboard') || text.includes('python') || text.includes('cyber') || text.includes('stack')) {
    return { type: 'navigate', destinationId: 'keyboard', label: 'Skills' };
  }
  if (text.includes('project') || text.includes('kisansetu') || text.includes('studymate') || text.includes('sanskari') || text.includes('calculator') || text.includes('futureverse') || text.includes('work')) {
    return { type: 'navigate', destinationId: 'projects', label: 'Projects' };
  }
  if (text.includes('about') || text.includes('who') || text.includes('anmol') || text.includes('profile') || text.includes('photo') || text.includes('card')) {
    return { type: 'navigate', destinationId: 'photo', label: 'About' };
  }
  if (text.includes('contact') || text.includes('phone') || text.includes('email') || text.includes('github') || text.includes('linkedin') || text.includes('leetcode') || text.includes('resume')) {
    return { type: 'navigate', destinationId: 'phone', label: 'Contact' };
  }
  if (text.includes('home') || text.includes('welcome') || text.includes('start')) {
    return { type: 'navigate', destinationId: 'welcome', label: 'Home' };
  }
  if (text.includes('stand')) {
    return { type: 'stand', label: 'Stand Up' };
  }
  if (text.includes('reset')) {
    return { type: 'reset', label: 'Reset View' };
  }

  return null;
}
