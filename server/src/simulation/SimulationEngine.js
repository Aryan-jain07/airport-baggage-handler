/**
 * SimulationEngine.js
 * Core simulation loop: tick-based engine that spawns bags, moves them along
 * conveyor paths, updates congestion, handles failures, and emits state.
 */

import AirportGraph from './AirportGraph.js';
import BagManager from './BagManager.js';
import ConveyorSystem from './ConveyorSystem.js';
import EventLogger from './EventLogger.js';
import QueueScheduler from '../algorithms/queueScheduler.js';
import { analyzeLoad, redistributeTraffic } from '../algorithms/loadBalancer.js';
import { generateAirport } from '../generators/airportGenerator.js';
import { generateBag } from '../generators/bagGenerator.js';

/** Base tick rate: 10 ticks per second (100 ms per tick) */
const BASE_TICK_MS = 100;

export default class SimulationEngine {
  constructor() {
    // Core components
    this.graph = new AirportGraph();
    this.logger = new EventLogger();
    this.bagManager = new BagManager(this.graph, this.logger);
    this.conveyorSystem = new ConveyorSystem(this.graph, this.logger);
    this.queueScheduler = new QueueScheduler();

    // Simulation state
    this.tick = 0;
    this.speed = 1.0;         // 0.5x to 5x
    this.running = false;
    this.paused = false;
    this._intervalId = null;

    // Configuration
    this.airportSize = 'medium';
    this.trafficIntensity = 0.5;   // 0 (low) to 1 (rush hour)
    this.autoFailures = false;
    this.failureProbability = 0.002; // per tick per edge

    // Callbacks
    this._onTick = null;         // called every tick with full state
    this._onEvent = null;        // called on events
    this._onAnalytics = null;    // called every N ticks with analytics

    // Load-balancing interval
    this._loadBalanceInterval = 50; // ticks between load-balance checks

    // Analytics emission interval
    this._analyticsInterval = 10;
  }

  // ─── Lifecycle ────────────────────────────────────────────────────

  /**
   * Initialize or reset with a new airport layout.
   * @param {Object} [opts]
   * @param {'small'|'medium'|'large'} [opts.size='medium']
   * @param {number} [opts.trafficIntensity=0.5]
   * @param {boolean} [opts.autoFailures=false]
   * @param {Object} [opts.presetGraph] – pre-built graph data { nodes, edges }
   */
  initialize(opts = {}) {
    this.airportSize = opts.size || this.airportSize;
    this.trafficIntensity = opts.trafficIntensity ?? this.trafficIntensity;
    this.autoFailures = opts.autoFailures ?? this.autoFailures;

    // Reset state
    this.tick = 0;
    this.running = false;
    this.paused = false;
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }

    this.logger.clear();
    this.bagManager.reset();
    this.queueScheduler.reset();

    // Build or load the airport graph
    if (opts.presetGraph) {
      this.graph.fromJSON(opts.presetGraph);
    } else {
      const airportData = generateAirport(this.airportSize);
      this.graph.fromJSON(airportData);
    }

    // Reinject the graph reference into dependent systems
    this.bagManager.graph = this.graph;
    this.conveyorSystem.graph = this.graph;

    this.logger.log('simulation_initialized', 0, {
      size: this.airportSize,
      nodes: this.graph.getNodeIds().length,
      edges: this.graph.getAllEdges().length,
      trafficIntensity: this.trafficIntensity,
    });
  }

  /**
   * Start the simulation loop.
   */
  start() {
    if (this.running) return;
    if (this.graph.getNodeIds().length === 0) {
      this.initialize();
    }

    this.running = true;
    this.paused = false;

    this.logger.log('simulation_started', this.tick, { speed: this.speed });

    this._intervalId = setInterval(() => {
      if (!this.paused) this._processTick();
    }, BASE_TICK_MS / this.speed);
  }

  /**
   * Pause the simulation.
   */
  pause() {
    this.paused = true;
    this.logger.log('simulation_paused', this.tick, {});
  }

  /**
   * Resume from pause.
   */
  resume() {
    if (!this.running) return this.start();
    this.paused = false;
    this.logger.log('simulation_resumed', this.tick, {});
  }

  /**
   * Reset the simulation with a new airport.
   * @param {Object} [opts]
   */
  reset(opts = {}) {
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
    this.running = false;
    this.paused = false;
    this.initialize(opts);
  }

  /**
   * Stop the simulation completely.
   */
  stop() {
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }
    this.running = false;
    this.paused = false;
  }

  /**
   * Set simulation speed.
   * @param {number} speed – 0.5 to 5
   */
  setSpeed(speed) {
    this.speed = Math.max(0.5, Math.min(5, speed));
    if (this._intervalId) {
      clearInterval(this._intervalId);
      this._intervalId = setInterval(() => {
        if (!this.paused) this._processTick();
      }, BASE_TICK_MS / this.speed);
    }
  }

  // ─── Main tick loop ───────────────────────────────────────────────

  _processTick() {
    this.tick++;

    // 1. Spawn new bags based on traffic intensity
    this._spawnBags();

    // 2. Move all active bags
    this._moveBags();

    // 3. Update congestion on all edges
    this._updateCongestion();

    // 4. Check for missed flights
    this.bagManager.checkMissedFlights(this.tick);

    // 5. Optional: random failures
    if (this.autoFailures) {
      this._randomFailures();
    }

    // 6. Periodic load balancing
    if (this.tick % this._loadBalanceInterval === 0) {
      this._performLoadBalancing();
    }

    // 7. Emit state every tick
    if (this._onTick) {
      this._onTick(this.getState());
    }

    // 8. Emit analytics periodically
    if (this.tick % this._analyticsInterval === 0 && this._onAnalytics) {
      this._onAnalytics(this.getAnalytics());
    }
  }

  // ─── Spawning ─────────────────────────────────────────────────────

  _spawnBags() {
    // Determine how many bags to spawn this tick based on traffic intensity.
    // At intensity 0: ~0.05 bags/tick, at 1: ~0.5 bags/tick on average
    const baseRate = 0.05 + this.trafficIntensity * 0.45;
    // Add some randomness: Poisson-like distribution
    const roll = Math.random();
    let bagsToSpawn = 0;
    if (roll < baseRate) bagsToSpawn = 1;
    if (roll < baseRate * 0.3) bagsToSpawn = 2;  // occasionally 2 at once
    if (roll < baseRate * 0.05) bagsToSpawn = 3; // rarely 3

    const checkIns = this.graph.getAllNodes().filter(n => n.type === 'CHECK_IN');
    const gates = this.graph.getAllNodes().filter(n => n.type === 'GATE');

    if (checkIns.length === 0 || gates.length === 0) return;

    for (let i = 0; i < bagsToSpawn; i++) {
      const origin = checkIns[Math.floor(Math.random() * checkIns.length)];
      const gate = gates[Math.floor(Math.random() * gates.length)];

      const bagData = generateBag(origin.id, gate.id, this.tick);
      this.bagManager.createBag({
        originNode: bagData.originNode,
        destinationGate: bagData.destinationGate,
        flightNumber: bagData.flightNumber,
        priority: bagData.priority,
        departureTime: bagData.departureTime,
        currentTick: this.tick,
      });
    }
  }

  // ─── Movement ─────────────────────────────────────────────────────

  _moveBags() {
    const activeBags = this.bagManager.getActiveBags();
    const deltaTime = 1.0; // one tick worth of time

    for (const bag of activeBags) {
      const result = this.bagManager.moveBag(bag, deltaTime, this.tick);

      if (result === 'stuck') {
        // Try rerouting
        const failedEdges = this.conveyorSystem.getFailedEdges();
        const excludeIds = new Set(failedEdges.map(e => e.id));
        this.bagManager.rerouteBag(bag.id, this.tick, excludeIds);
      }
    }
  }

  // ─── Congestion ───────────────────────────────────────────────────

  _updateCongestion() {
    const edgeBagCounts = this.bagManager.getEdgeBagCounts();
    this.conveyorSystem.updateAllCongestion(edgeBagCounts);

    // Also update node queue sizes
    const nodeBagCounts = this.bagManager.getNodeBagCounts();
    for (const [nodeId, count] of nodeBagCounts) {
      const node = this.graph.getNode(nodeId);
      if (node) node.queueSize = count;
    }
    // Reset nodes not in the count
    for (const node of this.graph.getAllNodes()) {
      if (!nodeBagCounts.has(node.id)) {
        node.queueSize = 0;
      }
    }
  }

  // ─── Failures ─────────────────────────────────────────────────────

  _randomFailures() {
    const edges = this.graph.getAllEdges();
    for (const edge of edges) {
      if (edge.failed) continue;
      if (Math.random() < this.failureProbability) {
        this.injectFailure(edge.id);
      }
    }

    // Auto-repair: small chance each tick that a failed edge is repaired
    for (const edge of edges) {
      if (edge.failed && Math.random() < 0.01) {
        this.conveyorSystem.repairEdge(edge.id, this.tick);
        // Reroute bags that were stuck due to this edge
        this._rerouteBagsOnEdge(edge.id);
      }
    }
  }

  // ─── Load balancing ───────────────────────────────────────────────

  _performLoadBalancing() {
    const activeBags = this.bagManager.getActiveBags();
    const result = redistributeTraffic(this.graph, activeBags);

    for (const reroute of result.suggestedReroutes) {
      const bag = this.bagManager.getBag(reroute.bagId);
      if (bag && bag.status === 'IN_TRANSIT') {
        bag.path = reroute.newPath;
        bag.currentPathIndex = 0;
        bag.progress = 0;
        bag.currentEdge = null;
        bag.reroutes++;

        this.logger.log('bag_rerouted', this.tick, {
          bagId: bag.id,
          reason: 'load_balance',
          newPath: reroute.newPath,
        });
      }
    }
  }

  // ─── Public actions ───────────────────────────────────────────────

  /**
   * Inject a failure on a specific edge.
   * @param {string} edgeId
   */
  injectFailure(edgeId) {
    const didFail = this.conveyorSystem.simulateFailure(edgeId, this.tick);
    if (didFail) {
      this._rerouteBagsOnEdge(edgeId);
    }
  }

  /**
   * Repair a failed edge.
   * @param {string} edgeId
   */
  repairEdge(edgeId) {
    this.conveyorSystem.repairEdge(edgeId, this.tick);
  }

  /**
   * Reroute all bags that are currently on a specific edge.
   * @param {string} edgeId
   */
  _rerouteBagsOnEdge(edgeId) {
    const activeBags = this.bagManager.getActiveBags();
    const failedEdges = this.conveyorSystem.getFailedEdges();
    const excludeIds = new Set(failedEdges.map(e => e.id));

    for (const bag of activeBags) {
      if (bag.currentEdge === edgeId) {
        // Snap bag back to the source node of the failed edge
        const edge = this.graph.getEdge(edgeId);
        if (edge) bag.currentPosition = edge.source;
        bag.currentEdge = null;
        bag.progress = 0;

        this.bagManager.rerouteBag(bag.id, this.tick, excludeIds);
      }
    }
  }

  /**
   * Manually add a bag to the simulation.
   * @param {Object} opts – same as BagManager.createBag opts
   * @returns {import('./BagManager.js').Bag | null}
   */
  addBag(opts) {
    return this.bagManager.createBag({ ...opts, currentTick: this.tick });
  }

  /**
   * Update the graph (add/remove nodes or edges, modify properties).
   * @param {Object} update
   * @param {'addNode'|'removeNode'|'addEdge'|'removeEdge'|'updateEdge'} update.action
   * @param {Object} update.data
   */
  updateGraph(update) {
    switch (update.action) {
      case 'addNode':
        this.graph.addNode(update.data);
        break;
      case 'removeNode':
        this.graph.removeNode(update.data.id);
        break;
      case 'addEdge':
        this.graph.addEdge(update.data);
        break;
      case 'removeEdge':
        this.graph.removeEdge(update.data.id);
        break;
      case 'updateEdge': {
        const edge = this.graph.getEdge(update.data.id);
        if (edge) {
          if (update.data.weight !== undefined) edge.weight = update.data.weight;
          if (update.data.capacity !== undefined) edge.capacity = update.data.capacity;
          if (update.data.speed !== undefined) edge.speed = update.data.speed;
        }
        break;
      }
    }
  }

  // ─── Event callbacks ──────────────────────────────────────────────

  onTick(fn) { this._onTick = fn; }
  onEvent(fn) {
    this._onEvent = fn;
    this.logger.on('*', fn);
  }
  onAnalytics(fn) { this._onAnalytics = fn; }

  // ─── State serialisation ──────────────────────────────────────────

  /**
   * Get the full simulation state (emitted every tick).
   */
  getState() {
    return {
      tick: this.tick,
      running: this.running,
      paused: this.paused,
      speed: this.speed,
      graph: this.graph.toJSON(),
      bags: this.bagManager.serialize(),
      analytics: this.bagManager.getAnalytics(),
    };
  }

  /**
   * Get analytics summary.
   */
  getAnalytics() {
    const bagAnalytics = this.bagManager.getAnalytics();
    const loadAnalysis = analyzeLoad(this.graph);
    const utilization = this.conveyorSystem.getUtilization();
    const eventCounts = this.logger.getCounts();

    return {
      tick: this.tick,
      bags: bagAnalytics,
      load: loadAnalysis,
      utilization: utilization.summary,
      events: eventCounts,
      recentEvents: this.logger.getRecent(20),
    };
  }
}
