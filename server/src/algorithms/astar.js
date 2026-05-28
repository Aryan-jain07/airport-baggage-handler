/**
 * astar.js
 * A* shortest-path search using Euclidean distance as the heuristic.
 *
 * Leverages node positions { x, y } to guide search towards the goal,
 * producing fewer explored nodes than Dijkstra in spatial graphs.
 */

import PriorityQueue from './PriorityQueue.js';

/**
 * Euclidean distance heuristic between two nodes.
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @param {string} a – node id
 * @param {string} b – node id
 * @returns {number}
 */
function heuristic(graph, a, b) {
  const posA = graph.getNode(a)?.position;
  const posB = graph.getNode(b)?.position;
  if (!posA || !posB) return 0;
  const dx = posA.x - posB.x;
  const dy = posA.y - posB.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @param {string} startNode
 * @param {string} endNode
 * @returns {{ path: string[], distance: number, visitedOrder: string[], exploredNodes: number }}
 */
export function astar(graph, startNode, endNode) {
  const gScore = new Map();   // nodeId → cost from start along best known path
  const fScore = new Map();   // nodeId → g + h
  const prev = new Map();
  const visitedOrder = [];
  const closedSet = new Set();

  const pq = new PriorityQueue();

  for (const nodeId of graph.getNodeIds()) {
    gScore.set(nodeId, Infinity);
    fScore.set(nodeId, Infinity);
  }

  gScore.set(startNode, 0);
  fScore.set(startNode, heuristic(graph, startNode, endNode));
  pq.insert(startNode, fScore.get(startNode));

  let exploredNodes = 0;

  while (!pq.isEmpty()) {
    const { item: current } = pq.extractMin();

    if (closedSet.has(current)) continue;
    closedSet.add(current);
    visitedOrder.push(current);
    exploredNodes++;

    // Reached the goal
    if (current === endNode) break;

    for (const edge of graph.getOutEdges(current)) {
      if (edge.failed) continue;

      const neighbor = edge.target;
      if (closedSet.has(neighbor)) continue;

      const tentativeG = gScore.get(current) + graph.getDynamicWeight(edge);

      if (tentativeG < gScore.get(neighbor)) {
        prev.set(neighbor, current);
        gScore.set(neighbor, tentativeG);
        const f = tentativeG + heuristic(graph, neighbor, endNode);
        fScore.set(neighbor, f);
        pq.insert(neighbor, f); // insert or decreaseKey
      }
    }
  }

  // Reconstruct path
  if (gScore.get(endNode) === Infinity) {
    return { path: [], distance: Infinity, visitedOrder, exploredNodes };
  }

  const path = [];
  let cur = endNode;
  while (cur !== undefined) {
    path.unshift(cur);
    cur = prev.get(cur);
  }

  return {
    path,
    distance: gScore.get(endNode),
    visitedOrder,
    exploredNodes,
  };
}

export default astar;
