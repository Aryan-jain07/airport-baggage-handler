/**
 * ConveyorSystem.js
 * Manages conveyor belt state: congestion recalculation, failures, repairs, utilization.
 */

export default class ConveyorSystem {
  /**
   * @param {import('./AirportGraph.js').default} graph
   * @param {import('./EventLogger.js').default} logger
   */
  constructor(graph, logger) {
    this.graph = graph;
    this.logger = logger;
  }

  /**
   * Recalculate congestion for an edge based on current bag count vs capacity.
   * Congestion = bagCount / capacity, clamped to [0, 1].
   *
   * @param {string} edgeId
   * @param {number} bagCount – number of bags currently on this edge
   */
  updateCongestion(edgeId, bagCount) {
    const edge = this.graph.getEdge(edgeId);
    if (!edge) return;

    edge.bagCount = bagCount;
    const newCongestion = Math.min(1, bagCount / Math.max(1, edge.capacity));
    edge.congestion = newCongestion;
  }

  /**
   * Recalculate congestion for ALL edges based on bag positions.
   * @param {Map<string, number>} edgeBagCounts – edgeId → number of bags
   */
  updateAllCongestion(edgeBagCounts) {
    for (const edge of this.graph.getAllEdges()) {
      const count = edgeBagCounts.get(edge.id) || 0;
      this.updateCongestion(edge.id, count);
    }
  }

  /**
   * Mark an edge as failed (conveyor breakdown).
   * @param {string} edgeId
   * @param {number} tick – current simulation tick
   * @returns {boolean} – true if the edge was successfully failed
   */
  simulateFailure(edgeId, tick) {
    const edge = this.graph.getEdge(edgeId);
    if (!edge || edge.failed) return false;

    edge.failed = true;
    edge.congestion = 0;
    edge.bagCount = 0;

    this.logger.log('conveyor_failed', tick, {
      edgeId,
      source: edge.source,
      target: edge.target,
    });

    return true;
  }

  /**
   * Repair a failed edge.
   * @param {string} edgeId
   * @param {number} tick
   * @returns {boolean}
   */
  repairEdge(edgeId, tick) {
    const edge = this.graph.getEdge(edgeId);
    if (!edge || !edge.failed) return false;

    edge.failed = false;

    this.logger.log('conveyor_repaired', tick, {
      edgeId,
      source: edge.source,
      target: edge.target,
    });

    return true;
  }

  /**
   * Get utilization statistics for all edges.
   * @returns {{
   *   edges: Array<{id: string, source: string, target: string, congestion: number, bagCount: number, capacity: number, failed: boolean, utilization: number}>,
   *   summary: { totalEdges: number, failedEdges: number, avgUtilization: number, maxUtilization: number }
   * }}
   */
  getUtilization() {
    const allEdges = this.graph.getAllEdges();
    let totalUtil = 0;
    let maxUtil = 0;
    let failedCount = 0;

    const edges = allEdges.map(edge => {
      if (edge.failed) {
        failedCount++;
        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          congestion: 0,
          bagCount: 0,
          capacity: edge.capacity,
          failed: true,
          utilization: 0,
        };
      }

      const utilization = edge.bagCount / Math.max(1, edge.capacity);
      totalUtil += utilization;
      maxUtil = Math.max(maxUtil, utilization);

      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        congestion: edge.congestion,
        bagCount: edge.bagCount,
        capacity: edge.capacity,
        failed: false,
        utilization,
      };
    });

    const activeEdges = allEdges.length - failedCount;

    return {
      edges,
      summary: {
        totalEdges: allEdges.length,
        failedEdges: failedCount,
        avgUtilization: activeEdges > 0 ? totalUtil / activeEdges : 0,
        maxUtilization: maxUtil,
      },
    };
  }

  /**
   * Get a list of all currently failed edges.
   * @returns {Array<{id: string, source: string, target: string}>}
   */
  getFailedEdges() {
    return this.graph.getAllEdges()
      .filter(e => e.failed)
      .map(e => ({ id: e.id, source: e.source, target: e.target }));
  }
}
