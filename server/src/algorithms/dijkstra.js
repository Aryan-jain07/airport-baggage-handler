/**
 * dijkstra.js
 * Classic Dijkstra's shortest-path algorithm on the AirportGraph.
 *
 * Returns the shortest path, total distance (weight), and the order
 * in which nodes were visited (for frontend animation).
 */

import PriorityQueue from './PriorityQueue.js';

/**
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @param {string} startNode  – source node id
 * @param {string} endNode    – target node id
 * @returns {{ path: string[], distance: number, visitedOrder: string[] }}
 */
export function dijkstra(graph, startNode, endNode) {
  const dist = new Map();   // nodeId → shortest distance from start
  const prev = new Map();   // nodeId → previous nodeId on shortest path
  const visitedOrder = [];  // nodes in the order they are settled

  const pq = new PriorityQueue();

  // Initialise all nodes with ∞ distance
  for (const nodeId of graph.getNodeIds()) {
    dist.set(nodeId, Infinity);
  }
  dist.set(startNode, 0);
  pq.insert(startNode, 0);

  while (!pq.isEmpty()) {
    const { item: u, priority: uDist } = pq.extractMin();

    // Skip stale entries
    if (uDist > dist.get(u)) continue;

    visitedOrder.push(u);

    // Early exit when we settle the target
    if (u === endNode) break;

    for (const edge of graph.getOutEdges(u)) {
      // Skip failed conveyors
      if (edge.failed) continue;

      const v = edge.target;
      const w = graph.getDynamicWeight(edge);
      const alt = uDist + w;

      if (alt < dist.get(v)) {
        dist.set(v, alt);
        prev.set(v, u);
        pq.insert(v, alt);   // insert or decreaseKey
      }
    }
  }

  // Reconstruct the path
  const path = [];
  if (dist.get(endNode) === Infinity) {
    return { path: [], distance: Infinity, visitedOrder };
  }

  let cur = endNode;
  while (cur !== undefined) {
    path.unshift(cur);
    cur = prev.get(cur);
  }

  return {
    path,
    distance: dist.get(endNode),
    visitedOrder,
  };
}

export default dijkstra;
