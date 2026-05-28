/**
 * BagManager.js
 * Manages the lifecycle of bags in the simulation: creation, path assignment,
 * movement along edges, delivery tracking.
 */

import { v4 as uuidv4 } from 'uuid';
import { dijkstra } from '../algorithms/dijkstra.js';
import { astar } from '../algorithms/astar.js';
import { bfs } from '../algorithms/bfs.js';

/**
 * @typedef {Object} Bag
 * @property {string} id
 * @property {string} flightNumber
 * @property {string} destinationGate  – gate node id
 * @property {'NORMAL'|'PRIORITY'|'URGENT'} priority
 * @property {string} currentPosition  – current node id (when at a node)
 * @property {string|null} currentEdge – current edge id (when in transit on an edge)
 * @property {number} progress         – 0-1 fractional position along current edge
 * @property {string[]} path           – full path of node ids from origin to destination
 * @property {number} currentPathIndex – index into path (which segment we're on)
 * @property {'QUEUED'|'IN_TRANSIT'|'DELIVERED'|'MISSED'|'REROUTING'} status
 * @property {number} departureTime    – tick at which the flight departs
 * @property {number} createdAt        – tick when the bag was spawned
 * @property {number|null} deliveredAt – tick when the bag was delivered
 * @property {number} reroutes         – number of times this bag has been rerouted
 * @property {number} pathDistance     – total distance of the computed path
 * @property {string} originNode       – the check-in node where the bag started
 */

export default class BagManager {
  /**
   * @param {import('./AirportGraph.js').default} graph
   * @param {import('./EventLogger.js').default} logger
   */
  constructor(graph, logger) {
    this.graph = graph;
    this.logger = logger;

    /** @type {Map<string, Bag>} */
    this._bags = new Map();

    // ── Analytics counters ──
    this.totalSpawned = 0;
    this.totalDelivered = 0;
    this.totalMissed = 0;
    this.totalDeliveryTicks = 0;  // sum of (deliveredAt - createdAt) for all delivered bags
  }

  // ─── Creation ─────────────────────────────────────────────────────

  /**
   * Create a new bag and assign it a path.
   *
   * @param {Object} opts
   * @param {string} opts.originNode      – CHECK_IN node id
   * @param {string} opts.destinationGate – GATE node id
   * @param {string} opts.flightNumber
   * @param {'NORMAL'|'PRIORITY'|'URGENT'} [opts.priority='NORMAL']
   * @param {number} opts.departureTime   – tick
   * @param {number} opts.currentTick
   * @returns {Bag|null} – null if no path could be found
   */
  createBag({ originNode, destinationGate, flightNumber, priority = 'NORMAL', departureTime, currentTick }) {
    const bag = {
      id: uuidv4(),
      flightNumber,
      destinationGate,
      priority,
      currentPosition: originNode,
      currentEdge: null,
      progress: 0,
      path: [],
      currentPathIndex: 0,
      status: 'QUEUED',
      departureTime,
      createdAt: currentTick,
      deliveredAt: null,
      reroutes: 0,
      pathDistance: 0,
      originNode,
    };

    // Assign initial path
    const pathResult = this.assignPath(bag);
    if (!pathResult || pathResult.path.length === 0) {
      // No path exists – log and discard
      this.logger.log('bag_no_path', currentTick, {
        bagId: bag.id,
        from: originNode,
        to: destinationGate,
      });
      return null;
    }

    bag.path = pathResult.path;
    bag.pathDistance = pathResult.distance;
    bag.status = 'IN_TRANSIT';

    this._bags.set(bag.id, bag);
    this.totalSpawned++;

    this.logger.log('bag_spawned', currentTick, {
      bagId: bag.id,
      flightNumber,
      priority,
      origin: originNode,
      destination: destinationGate,
      pathLength: bag.path.length,
      departureTime,
    });

    return bag;
  }

  // ─── Path assignment ──────────────────────────────────────────────

  /**
   * Compute and assign a path for a bag.
   * Uses A* for URGENT bags (faster heuristic search) and Dijkstra for others.
   *
   * @param {Bag} bag
   * @returns {{ path: string[], distance: number } | null}
   */
  assignPath(bag) {
    const start = bag.currentPosition;
    const end = bag.destinationGate;

    let result;
    if (bag.priority === 'URGENT') {
      result = astar(this.graph, start, end);
    } else {
      result = dijkstra(this.graph, start, end);
    }

    if (result.distance === Infinity || result.path.length === 0) {
      return null;
    }

    return { path: result.path, distance: result.distance };
  }

  /**
   * Reroute a bag from its current position (e.g., when a conveyor fails).
   *
   * @param {string} bagId
   * @param {number} currentTick
   * @param {Set<string>} [excludeEdges=new Set()]
   * @returns {boolean} – true if successfully rerouted
   */
  rerouteBag(bagId, currentTick, excludeEdges = new Set()) {
    const bag = this._bags.get(bagId);
    if (!bag || bag.status !== 'IN_TRANSIT') return false;

    // Try Dijkstra first from current position
    const result = dijkstra(this.graph, bag.currentPosition, bag.destinationGate);

    if (result.path.length > 0 && result.distance < Infinity) {
      const oldPath = [...bag.path];
      bag.path = result.path;
      bag.pathDistance = result.distance;
      bag.currentPathIndex = 0;
      bag.currentEdge = null;
      bag.progress = 0;
      bag.reroutes++;

      this.logger.log('bag_rerouted', currentTick, {
        bagId: bag.id,
        flightNumber: bag.flightNumber,
        oldPath,
        newPath: bag.path,
        reroutes: bag.reroutes,
        reason: 'conveyor_failure',
      });
      return true;
    }

    // Fallback: BFS ignoring weights but using edge exclusion
    const bfsResult = bfs(this.graph, bag.currentPosition, bag.destinationGate, excludeEdges);
    if (bfsResult.path.length > 0) {
      bag.path = bfsResult.path;
      bag.currentPathIndex = 0;
      bag.currentEdge = null;
      bag.progress = 0;
      bag.reroutes++;

      this.logger.log('bag_rerouted', currentTick, {
        bagId: bag.id,
        flightNumber: bag.flightNumber,
        newPath: bag.path,
        reroutes: bag.reroutes,
        reason: 'emergency_bfs',
      });
      return true;
    }

    return false;
  }

  // ─── Movement ─────────────────────────────────────────────────────

  /**
   * Advance a bag along its path by deltaTime.
   *
   * Bags move from node to node along edges. `progress` tracks position
   * along the current edge (0 = at source, 1 = at target).
   *
   * @param {Bag} bag
   * @param {number} deltaTime – time elapsed this tick (adjusted for speed)
   * @param {number} currentTick
   * @returns {'moving'|'arrived_node'|'delivered'|'stuck'} – status after move
   */
  moveBag(bag, deltaTime, currentTick) {
    if (bag.status !== 'IN_TRANSIT') return 'stuck';

    const pathIndex = bag.currentPathIndex;

    // Already at the end of the path
    if (pathIndex >= bag.path.length - 1) {
      return this._deliverBag(bag, currentTick);
    }

    const fromNode = bag.path[pathIndex];
    const toNode = bag.path[pathIndex + 1];
    const edge = this.graph.getEdgeBetween(fromNode, toNode);

    if (!edge) {
      // Edge was removed – bag is stuck
      return 'stuck';
    }

    if (edge.failed) {
      // Edge failed while bag was on it – bag needs rerouting
      bag.currentPosition = fromNode;
      bag.currentEdge = null;
      bag.progress = 0;
      return 'stuck';
    }

    // Set current edge
    bag.currentEdge = edge.id;

    // Advance progress
    const dynamicWeight = this.graph.getDynamicWeight(edge);
    const speed = (edge.speed * deltaTime) / Math.max(0.1, dynamicWeight);
    bag.progress += speed;

    if (bag.progress >= 1.0) {
      // Arrived at next node
      bag.progress = 0;
      bag.currentPathIndex++;
      bag.currentPosition = toNode;
      bag.currentEdge = null;

      // Check if this was the final node
      if (bag.currentPathIndex >= bag.path.length - 1) {
        return this._deliverBag(bag, currentTick);
      }

      return 'arrived_node';
    }

    return 'moving';
  }

  /**
   * Mark a bag as delivered.
   * @param {Bag} bag
   * @param {number} currentTick
   * @returns {'delivered'}
   */
  _deliverBag(bag, currentTick) {
    bag.status = 'DELIVERED';
    bag.deliveredAt = currentTick;
    bag.currentEdge = null;
    bag.progress = 0;
    this.totalDelivered++;
    this.totalDeliveryTicks += (currentTick - bag.createdAt);

    this.logger.log('bag_delivered', currentTick, {
      bagId: bag.id,
      flightNumber: bag.flightNumber,
      priority: bag.priority,
      deliveryTime: currentTick - bag.createdAt,
      reroutes: bag.reroutes,
    });

    return 'delivered';
  }

  /**
   * Check all in-transit bags for missed flights.
   * @param {number} currentTick
   */
  checkMissedFlights(currentTick) {
    for (const bag of this._bags.values()) {
      if (bag.status === 'IN_TRANSIT' && currentTick >= bag.departureTime) {
        bag.status = 'MISSED';
        this.totalMissed++;

        this.logger.log('bag_missed', currentTick, {
          bagId: bag.id,
          flightNumber: bag.flightNumber,
          priority: bag.priority,
          missedBy: currentTick - bag.departureTime,
        });
      }
    }
  }

  // ─── Queries ──────────────────────────────────────────────────────

  /** Get all active (in-transit) bags */
  getActiveBags() {
    return [...this._bags.values()].filter(b => b.status === 'IN_TRANSIT');
  }

  /** Get all bags (any status) */
  getAllBags() {
    return [...this._bags.values()];
  }

  /** Get a bag by id */
  getBag(bagId) {
    return this._bags.get(bagId);
  }

  /** Count bags on each edge (for congestion calculation) */
  getEdgeBagCounts() {
    const counts = new Map();
    for (const bag of this._bags.values()) {
      if (bag.status === 'IN_TRANSIT' && bag.currentEdge) {
        counts.set(bag.currentEdge, (counts.get(bag.currentEdge) || 0) + 1);
      }
    }
    return counts;
  }

  /** Count bags at each node (for queue visualization) */
  getNodeBagCounts() {
    const counts = new Map();
    for (const bag of this._bags.values()) {
      if (bag.status === 'IN_TRANSIT' && !bag.currentEdge) {
        counts.set(bag.currentPosition, (counts.get(bag.currentPosition) || 0) + 1);
      }
    }
    return counts;
  }

  /**
   * Get analytics summary.
   * @returns {Object}
   */
  getAnalytics() {
    const active = this.getActiveBags();
    const priorityCounts = { NORMAL: 0, PRIORITY: 0, URGENT: 0 };
    for (const bag of active) {
      priorityCounts[bag.priority]++;
    }

    return {
      totalSpawned: this.totalSpawned,
      totalDelivered: this.totalDelivered,
      totalMissed: this.totalMissed,
      activeBags: active.length,
      averageDeliveryTime: this.totalDelivered > 0
        ? Math.round(this.totalDeliveryTicks / this.totalDelivered)
        : 0,
      deliveryRate: this.totalSpawned > 0
        ? Math.round((this.totalDelivered / this.totalSpawned) * 100)
        : 0,
      priorityCounts,
    };
  }

  /**
   * Serialise all bags for state emission.
   * @returns {Bag[]}
   */
  serialize() {
    return this.getAllBags().map(bag => ({
      ...bag,
    }));
  }

  /**
   * Clear all bags (on simulation reset).
   */
  reset() {
    this._bags.clear();
    this.totalSpawned = 0;
    this.totalDelivered = 0;
    this.totalMissed = 0;
    this.totalDeliveryTicks = 0;
  }
}
