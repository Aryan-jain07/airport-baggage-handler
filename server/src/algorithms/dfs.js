/**
 * dfs.js
 * Depth-First Search for finding alternative paths and graph connectivity checks.
 *
 * Used alongside BFS for emergency rerouting when conveyors fail.
 */

/**
 * Find a path from start to end using iterative DFS,
 * optionally excluding a set of edge ids.
 *
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @param {string} start
 * @param {string} end
 * @param {Set<string>} [excludeEdges=new Set()]
 * @returns {{ path: string[], visitedOrder: string[] }}
 */
export function dfs(graph, start, end, excludeEdges = new Set()) {
  const visited = new Set();
  const prev = new Map();
  const visitedOrder = [];
  const stack = [start];

  while (stack.length > 0) {
    const current = stack.pop();

    if (visited.has(current)) continue;
    visited.add(current);
    visitedOrder.push(current);

    if (current === end) break;

    // Push neighbors in reverse order so that the first neighbor is explored first
    const edges = graph.getOutEdges(current);
    for (let i = edges.length - 1; i >= 0; i--) {
      const edge = edges[i];
      if (edge.failed) continue;
      if (excludeEdges.has(edge.id)) continue;
      const neighbor = edge.target;
      if (!visited.has(neighbor)) {
        prev.set(neighbor, current);
        stack.push(neighbor);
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
 * Find ALL simple paths from start to end (up to maxPaths) using recursive DFS
 * with backtracking. Excludes specified edges.
 *
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @param {string} start
 * @param {string} end
 * @param {Set<string>} [excludeEdges=new Set()]
 * @param {number} [maxPaths=5]
 * @returns {Array<string[]>}  Array of paths, each path is an array of node ids.
 */
export function findAllPaths(graph, start, end, excludeEdges = new Set(), maxPaths = 5) {
  const results = [];
  const visited = new Set();

  function backtrack(current, path) {
    if (results.length >= maxPaths) return;

    if (current === end) {
      results.push([...path]);
      return;
    }

    for (const edge of graph.getOutEdges(current)) {
      if (edge.failed) continue;
      if (excludeEdges.has(edge.id)) continue;
      const neighbor = edge.target;
      if (visited.has(neighbor)) continue;

      visited.add(neighbor);
      path.push(neighbor);
      backtrack(neighbor, path);
      path.pop();
      visited.delete(neighbor);
    }
  }

  visited.add(start);
  backtrack(start, [start]);

  return results;
}

/**
 * Find alternative paths for emergency rerouting, combining DFS with
 * edge exclusion (mirrors BFS API).
 *
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @param {string} start
 * @param {string} end
 * @param {Set<string>} [excludeEdges=new Set()]
 * @param {number} [maxPaths=3]
 * @returns {Array<{ path: string[], visitedOrder: string[] }>}
 */
export function findAlternativePathsDFS(graph, start, end, excludeEdges = new Set(), maxPaths = 3) {
  const allPaths = findAllPaths(graph, start, end, excludeEdges, maxPaths);
  return allPaths.map(path => ({
    path,
    visitedOrder: path, // DFS backtracking doesn't produce a clean visited order
  }));
}

export default dfs;
