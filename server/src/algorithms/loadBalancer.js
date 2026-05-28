/**
 * loadBalancer.js
 * Greedy load-balancing algorithm for distributing bag traffic across conveyors.
 *
 * - analyzeLoad(graph)                → identifies overloaded edges
 * - redistributeTraffic(graph, bags)  → suggests reroutes for bags
 */

import { dijkstra } from './dijkstra.js';

/** Threshold above which an edge is considered overloaded */
const CONGESTION_THRESHOLD = 0.75;

/**
 * Analyse the current load across all edges and identify overloaded ones.
 *
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @returns {{
 *   totalEdges: number,
 *   overloadedEdges: Array<{id: string, source: string, target: string, congestion: number, capacity: number}>,
 *   averageCongestion: number,
 *   maxCongestion: number,
 *   utilizationDistribution: {low: number, medium: number, high: number, critical: number}
 * }}
 */
export function analyzeLoad(graph) {
  const edges = graph.getAllEdges();
  const overloadedEdges = [];
  let totalCongestion = 0;
  let maxCongestion = 0;
  const distribution = { low: 0, medium: 0, high: 0, critical: 0 };

  for (const edge of edges) {
    if (edge.failed) continue;

    totalCongestion += edge.congestion;
    maxCongestion = Math.max(maxCongestion, edge.congestion);

    // Categorise utilisation
    if (edge.congestion < 0.3)            distribution.low++;
    else if (edge.congestion < 0.6)       distribution.medium++;
    else if (edge.congestion < CONGESTION_THRESHOLD) distribution.high++;
    else                                   distribution.critical++;

    if (edge.congestion >= CONGESTION_THRESHOLD) {
      overloadedEdges.push({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        congestion: edge.congestion,
        capacity: edge.capacity,
      });
    }
  }

  const activeEdges = edges.filter(e => !e.failed);
  return {
    totalEdges: activeEdges.length,
    overloadedEdges,
    averageCongestion: activeEdges.length > 0 ? totalCongestion / activeEdges.length : 0,
    maxCongestion,
    utilizationDistribution: distribution,
  };
}

/**
 * Suggest reroutes for bags currently on overloaded edges.
 *
 * Greedy approach: for each bag on an overloaded edge, recompute path
 * using current dynamic weights. If the new path avoids the overloaded
 * segment, suggest the reroute.
 *
 * @param {import('../simulation/AirportGraph.js').default} graph
 * @param {Array<import('../simulation/BagManager.js').Bag>} bags – active bags
 * @returns {{
 *   suggestedReroutes: Array<{bagId: string, oldPath: string[], newPath: string[], savings: number}>,
 *   estimatedCongestionReduction: number
 * }}
 */
export function redistributeTraffic(graph, bags) {
  const { overloadedEdges } = analyzeLoad(graph);
  if (overloadedEdges.length === 0) {
    return { suggestedReroutes: [], estimatedCongestionReduction: 0 };
  }

  const overloadedEdgeIds = new Set(overloadedEdges.map(e => e.id));
  const suggestedReroutes = [];
  let totalSavings = 0;

  for (const bag of bags) {
    if (bag.status !== 'IN_TRANSIT') continue;
    if (!bag.path || bag.path.length < 2) continue;

    // Check if the bag's remaining path uses any overloaded edge
    const remainingPath = bag.path.slice(bag.currentPathIndex || 0);
    let usesOverloaded = false;

    for (let i = 0; i < remainingPath.length - 1; i++) {
      const edgeBetween = graph.getEdgeBetween(remainingPath[i], remainingPath[i + 1]);
      if (edgeBetween && overloadedEdgeIds.has(edgeBetween.id)) {
        usesOverloaded = true;
        break;
      }
    }

    if (!usesOverloaded) continue;

    // Compute a new path from the bag's current position to its destination
    const currentNode = bag.currentPosition || remainingPath[0];
    const destination = bag.path[bag.path.length - 1];
    const result = dijkstra(graph, currentNode, destination);

    if (result.path.length === 0 || result.distance === Infinity) continue;

    // Check if the new path actually avoids overloaded edges
    let newUsesOverloaded = false;
    for (let i = 0; i < result.path.length - 1; i++) {
      const edgeBetween = graph.getEdgeBetween(result.path[i], result.path[i + 1]);
      if (edgeBetween && overloadedEdgeIds.has(edgeBetween.id)) {
        newUsesOverloaded = true;
        break;
      }
    }

    if (!newUsesOverloaded || result.distance < bag.pathDistance * 0.9) {
      const savings = (bag.pathDistance || Infinity) - result.distance;
      suggestedReroutes.push({
        bagId: bag.id,
        oldPath: remainingPath,
        newPath: result.path,
        savings: Math.max(0, savings),
      });
      totalSavings += Math.max(0, savings);
    }
  }

  // Estimate congestion reduction: each rerouted bag removes ~(1/capacity) congestion
  // from the overloaded edges it was on
  const estimatedCongestionReduction = suggestedReroutes.length > 0
    ? Math.min(0.3, suggestedReroutes.length * 0.05)
    : 0;

  return { suggestedReroutes, estimatedCongestionReduction };
}

export default { analyzeLoad, redistributeTraffic };
