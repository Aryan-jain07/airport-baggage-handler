/**
 * bfs.js
 * Breadth-First Search for finding alternative (unweighted-shortest) paths.
 *
 * Primarily used for emergency rerouting when conveyors fail:
 *   findAlternativePaths(graph, start, end, excludeEdges)
 * will find up to `maxPaths` distinct paths avoiding the excluded edges.
 */

/**
 * Find the shortest unweighted path from start to end using BFS,
 * optionally excluding a set of edge ids.
 *
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @param {string} start
 * @param {string} end
 * @param {Set<string>} [excludeEdges=new Set()] – edge ids to avoid
 * @returns {{ path: string[], visitedOrder: string[] }}
 */
export function bfs(graph, start, end, excludeEdges = new Set()) {
  const visited = new Set();
  const prev = new Map();
  const visitedOrder = [];
  const queue = [start];
  visited.add(start);

  while (queue.length > 0) {
    const current = queue.shift();
    visitedOrder.push(current);

    if (current === end) break;

    for (const edge of graph.getOutEdges(current)) {
      if (edge.failed) continue;
      if (excludeEdges.has(edge.id)) continue;
      const neighbor = edge.target;
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        prev.set(neighbor, current);
        queue.push(neighbor);
      }
    }
  }

  // Reconstruct
  if (!visited.has(end)) {
    return { path: [], visitedOrder };
  }

  const path = [];
  let cur = end;
  while (cur !== undefined) {
    path.unshift(cur);
    cur = prev.get(cur);
  }

  return { path, visitedOrder };
}

/**
 * Find up to `maxPaths` alternative shortest paths between start and end,
 * excluding the given edge ids.  Uses iterative BFS with edge removal
 * (Yen's-style simplified approach).
 *
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @param {string} start
 * @param {string} end
 * @param {Set<string>} [excludeEdges=new Set()]
 * @param {number} [maxPaths=3]
 * @returns {Array<{ path: string[], visitedOrder: string[] }>}
 */
export function findAlternativePathsBFS(graph, start, end, excludeEdges = new Set(), maxPaths = 3) {
  const results = [];
  const usedEdgeSets = new Set(); // serialised edge-id sets we've already tried removing

  // First, find the primary path
  const primary = bfs(graph, start, end, excludeEdges);
  if (primary.path.length === 0) return results;
  results.push(primary);

  // For each edge on the primary path, try removing it to find alternates
  for (let i = 0; i < primary.path.length - 1 && results.length < maxPaths; i++) {
    const from = primary.path[i];
    const to = primary.path[i + 1];

    // Find the edge id between from → to
    const edge = graph.getOutEdges(from).find(e => e.target === to && !excludeEdges.has(e.id));
    if (!edge) continue;

    const newExclude = new Set([...excludeEdges, edge.id]);
    const key = [...newExclude].sort().join(',');
    if (usedEdgeSets.has(key)) continue;
    usedEdgeSets.add(key);

    const alt = bfs(graph, start, end, newExclude);
    if (alt.path.length > 0) {
      // Avoid duplicates
      const pathKey = alt.path.join('→');
      if (!results.some(r => r.path.join('→') === pathKey)) {
        results.push(alt);
      }
    }
  }

  return results;
}

export default bfs;
