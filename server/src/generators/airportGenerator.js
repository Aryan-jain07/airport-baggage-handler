/**
 * airportGenerator.js
 * Generates realistic airport conveyor network layouts.
 *
 * Produces a graph with CHECK_IN → SECURITY → SORTING → JUNCTION → GATE
 * topology, ensuring all gates are reachable from all check-in counters.
 * Positions are assigned for visualization (x: left→right flow, y: spread).
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * Airport size configurations.
 */
const SIZES = {
  small: {
    checkIns: 3,
    security: 2,
    sorting: 2,
    junctions: 4,
    gates: 4,
  },
  medium: {
    checkIns: 5,
    security: 3,
    sorting: 3,
    junctions: 6,
    gates: 8,
  },
  large: {
    checkIns: 8,
    security: 5,
    sorting: 4,
    junctions: 10,
    gates: 12,
  },
};

/**
 * Generate a random airport layout.
 *
 * @param {'small'|'medium'|'large'} [size='medium']
 * @returns {{ nodes: Object[], edges: Object[] }}
 */
export function generateAirport(size = 'medium') {
  const config = SIZES[size] || SIZES.medium;
  const nodes = [];
  const edges = [];

  // ── Helpers ──────────────────────────────────────────────────────

  const makeId = (prefix, index) => `${prefix}_${index}`;

  /**
   * Spread nodes vertically in a column at a given x.
   * @param {number} count
   * @param {number} x
   * @param {number} totalHeight
   * @returns {Array<{x: number, y: number}>}
   */
  function columnPositions(count, x, totalHeight = 600) {
    const positions = [];
    const gap = totalHeight / (count + 1);
    for (let i = 0; i < count; i++) {
      positions.push({ x, y: Math.round(gap * (i + 1)) });
    }
    return positions;
  }

  function addEdge(source, target, weight, capacity = 5, speed = 1.0) {
    edges.push({
      id: `e_${source}_${target}`,
      source,
      target,
      weight: weight + Math.random() * 2,  // slight randomness
      capacity: capacity + Math.floor(Math.random() * 3),
      speed,
      congestion: 0,
      failed: false,
      bagCount: 0,
    });
  }

  // ── Generate nodes by layer ──────────────────────────────────────

  const canvasHeight = size === 'large' ? 800 : size === 'medium' ? 600 : 400;

  // Layer 1: Check-in counters (x ≈ 50)
  const checkInPositions = columnPositions(config.checkIns, 50, canvasHeight);
  const checkInIds = [];
  for (let i = 0; i < config.checkIns; i++) {
    const id = makeId('checkin', i);
    checkInIds.push(id);
    nodes.push({
      id,
      type: 'CHECK_IN',
      label: `Check-In ${i + 1}`,
      position: checkInPositions[i],
      queueSize: 0,
      capacity: 8,
    });
  }

  // Layer 2: Security scanners (x ≈ 200)
  const securityPositions = columnPositions(config.security, 200, canvasHeight);
  const securityIds = [];
  for (let i = 0; i < config.security; i++) {
    const id = makeId('security', i);
    securityIds.push(id);
    nodes.push({
      id,
      type: 'SECURITY',
      label: `Security ${i + 1}`,
      position: securityPositions[i],
      queueSize: 0,
      capacity: 6,
    });
  }

  // Layer 3: Sorting hubs (x ≈ 400)
  const sortingPositions = columnPositions(config.sorting, 400, canvasHeight);
  const sortingIds = [];
  for (let i = 0; i < config.sorting; i++) {
    const id = makeId('sorting', i);
    sortingIds.push(id);
    nodes.push({
      id,
      type: 'SORTING',
      label: `Sorting ${i + 1}`,
      position: sortingPositions[i],
      queueSize: 0,
      capacity: 12,
    });
  }

  // Layer 4: Junctions (x ≈ 600)
  const junctionPositions = columnPositions(config.junctions, 600, canvasHeight);
  const junctionIds = [];
  for (let i = 0; i < config.junctions; i++) {
    const id = makeId('junction', i);
    junctionIds.push(id);
    nodes.push({
      id,
      type: 'JUNCTION',
      label: `Junction ${String.fromCharCode(65 + i)}`,
      position: junctionPositions[i],
      queueSize: 0,
      capacity: 10,
    });
  }

  // Layer 5: Gates (x ≈ 850)
  const gatePositions = columnPositions(config.gates, 850, canvasHeight);
  const gateIds = [];
  for (let i = 0; i < config.gates; i++) {
    const id = makeId('gate', i);
    gateIds.push(id);
    nodes.push({
      id,
      type: 'GATE',
      label: `Gate ${String.fromCharCode(65 + i)}${Math.floor(i / 26) > 0 ? Math.floor(i / 26) : ''}`,
      position: gatePositions[i],
      queueSize: 0,
      capacity: 4,
    });
  }

  // ── Generate edges (layered connectivity) ────────────────────────

  // Check-in → Security: each check-in connects to 1-2 nearby security scanners
  for (let ci = 0; ci < checkInIds.length; ci++) {
    // Connect to nearest security node
    const primarySec = Math.floor(ci * config.security / config.checkIns);
    addEdge(checkInIds[ci], securityIds[primarySec], 5, 4, 1.0);

    // Sometimes add an alternate route to the next security node
    const altSec = (primarySec + 1) % config.security;
    if (altSec !== primarySec && Math.random() > 0.3) {
      addEdge(checkInIds[ci], securityIds[altSec], 7, 3, 0.9);
    }
  }

  // Security → Sorting: each security connects to 1-2 sorting hubs
  for (let si = 0; si < securityIds.length; si++) {
    const primarySort = Math.floor(si * config.sorting / config.security);
    addEdge(securityIds[si], sortingIds[primarySort], 6, 5, 1.0);

    const altSort = (primarySort + 1) % config.sorting;
    if (altSort !== primarySort && Math.random() > 0.4) {
      addEdge(securityIds[si], sortingIds[altSort], 8, 4, 0.8);
    }
  }

  // Sorting → Junctions: each sorting hub connects to 2-3 junctions
  for (let si = 0; si < sortingIds.length; si++) {
    const junctionsPerSort = Math.max(2, Math.floor(config.junctions / config.sorting));
    const startJunction = Math.floor(si * config.junctions / config.sorting);

    for (let j = 0; j < junctionsPerSort && (startJunction + j) < config.junctions; j++) {
      addEdge(sortingIds[si], junctionIds[startJunction + j], 4, 6, 1.0);
    }

    // Cross-link: connect to one random junction not already connected
    const randomJunction = Math.floor(Math.random() * config.junctions);
    if (randomJunction !== startJunction) {
      addEdge(sortingIds[si], junctionIds[randomJunction], 8, 3, 0.7);
    }
  }

  // Junctions → Gates: each junction connects to 1-3 gates
  for (let ji = 0; ji < junctionIds.length; ji++) {
    const gatesPerJunction = Math.max(1, Math.ceil(config.gates / config.junctions));
    const startGate = Math.floor(ji * config.gates / config.junctions);

    for (let g = 0; g < gatesPerJunction && (startGate + g) < config.gates; g++) {
      addEdge(junctionIds[ji], gateIds[startGate + g], 3, 4, 1.0);
    }
  }

  // Junction ↔ Junction cross-links (for redundancy / alternative paths)
  for (let ji = 0; ji < junctionIds.length - 1; ji++) {
    // Connect adjacent junctions
    addEdge(junctionIds[ji], junctionIds[ji + 1], 2, 6, 1.2);
    addEdge(junctionIds[ji + 1], junctionIds[ji], 2, 6, 1.2);
  }

  // ── Ensure full connectivity: every gate reachable from every check-in ─

  // Simple check: for each gate, make sure at least one junction connects to it
  const connectedGates = new Set();
  for (const edge of edges) {
    if (edge.target.startsWith('gate_')) connectedGates.add(edge.target);
  }
  for (const gateId of gateIds) {
    if (!connectedGates.has(gateId)) {
      // Connect from the nearest junction
      const gateIdx = parseInt(gateId.split('_')[1]);
      const nearestJunction = junctionIds[Math.min(gateIdx % config.junctions, config.junctions - 1)];
      addEdge(nearestJunction, gateId, 5, 3, 0.9);
    }
  }

  return { nodes, edges };
}

export default generateAirport;
