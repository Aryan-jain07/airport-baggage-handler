/**
 * AirportGraph.js
 * Weighted directed graph representing the airport conveyor network.
 *
 * Node types: CHECK_IN, JUNCTION, SECURITY, SORTING, GATE
 * Edges represent conveyor belt segments with dynamic weights affected by congestion.
 */

/**
 * @typedef {Object} GraphNode
 * @property {string} id
 * @property {'CHECK_IN'|'JUNCTION'|'SECURITY'|'SORTING'|'GATE'} type
 * @property {string} label
 * @property {{x: number, y: number}} position
 * @property {number} queueSize   – current number of bags waiting at this node
 * @property {number} capacity    – max bags the node can handle simultaneously
 */

/**
 * @typedef {Object} GraphEdge
 * @property {string} id
 * @property {string} source
 * @property {string} target
 * @property {number} weight      – base weight (distance / time)
 * @property {number} capacity    – max bags the edge can carry at once
 * @property {number} speed       – conveyor speed multiplier (1.0 = normal)
 * @property {number} congestion  – 0 (empty) to 1 (full)
 * @property {boolean} failed     – whether this conveyor segment has failed
 * @property {number} bagCount    – current number of bags on this edge
 */

export default class AirportGraph {
  constructor() {
    /** @type {Map<string, GraphNode>} */
    this._nodes = new Map();

    /** @type {Map<string, GraphEdge>} */
    this._edges = new Map();

    /** @type {Map<string, GraphEdge[]>}  nodeId → outgoing edges */
    this._adjacency = new Map();

    /** @type {Map<string, GraphEdge[]>}  nodeId → incoming edges */
    this._reverseAdj = new Map();
  }

  // ─── Node operations ─────────────────────────────────────────────

  /**
   * Add a node to the graph.
   * @param {GraphNode} node
   */
  addNode(node) {
    const n = {
      id: node.id,
      type: node.type,
      label: node.label || node.id,
      position: node.position || { x: 0, y: 0 },
      queueSize: node.queueSize ?? 0,
      capacity: node.capacity ?? 10,
    };
    this._nodes.set(n.id, n);
    if (!this._adjacency.has(n.id)) this._adjacency.set(n.id, []);
    if (!this._reverseAdj.has(n.id)) this._reverseAdj.set(n.id, []);
  }

  /**
   * Remove a node and all connected edges.
   * @param {string} nodeId
   */
  removeNode(nodeId) {
    // Remove all edges that touch this node
    const outEdges = this._adjacency.get(nodeId) || [];
    const inEdges = this._reverseAdj.get(nodeId) || [];

    for (const edge of [...outEdges, ...inEdges]) {
      this.removeEdge(edge.id);
    }

    this._nodes.delete(nodeId);
    this._adjacency.delete(nodeId);
    this._reverseAdj.delete(nodeId);
  }

  /**
   * Get a node by id.
   * @param {string} nodeId
   * @returns {GraphNode | undefined}
   */
  getNode(nodeId) {
    return this._nodes.get(nodeId);
  }

  /**
   * Get all node ids.
   * @returns {string[]}
   */
  getNodeIds() {
    return [...this._nodes.keys()];
  }

  /**
   * Get all nodes.
   * @returns {GraphNode[]}
   */
  getAllNodes() {
    return [...this._nodes.values()];
  }

  // ─── Edge operations ──────────────────────────────────────────────

  /**
   * Add an edge (conveyor segment) to the graph.
   * @param {GraphEdge} edge
   */
  addEdge(edge) {
    const e = {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      weight: edge.weight ?? 1,
      capacity: edge.capacity ?? 5,
      speed: edge.speed ?? 1.0,
      congestion: edge.congestion ?? 0,
      failed: edge.failed ?? false,
      bagCount: edge.bagCount ?? 0,
    };

    this._edges.set(e.id, e);

    // Ensure adjacency lists exist
    if (!this._adjacency.has(e.source)) this._adjacency.set(e.source, []);
    if (!this._reverseAdj.has(e.target)) this._reverseAdj.set(e.target, []);

    this._adjacency.get(e.source).push(e);
    this._reverseAdj.get(e.target).push(e);
  }

  /**
   * Remove an edge by id.
   * @param {string} edgeId
   */
  removeEdge(edgeId) {
    const edge = this._edges.get(edgeId);
    if (!edge) return;

    // Remove from source's adjacency list
    const outEdges = this._adjacency.get(edge.source);
    if (outEdges) {
      const idx = outEdges.findIndex(e => e.id === edgeId);
      if (idx !== -1) outEdges.splice(idx, 1);
    }

    // Remove from target's reverse adjacency list
    const inEdges = this._reverseAdj.get(edge.target);
    if (inEdges) {
      const idx = inEdges.findIndex(e => e.id === edgeId);
      if (idx !== -1) inEdges.splice(idx, 1);
    }

    this._edges.delete(edgeId);
  }

  /**
   * Get an edge by id.
   * @param {string} edgeId
   * @returns {GraphEdge | undefined}
   */
  getEdge(edgeId) {
    return this._edges.get(edgeId);
  }

  /**
   * Get all edges.
   * @returns {GraphEdge[]}
   */
  getAllEdges() {
    return [...this._edges.values()];
  }

  /**
   * Get outgoing edges from a node.
   * @param {string} nodeId
   * @returns {GraphEdge[]}
   */
  getOutEdges(nodeId) {
    return this._adjacency.get(nodeId) || [];
  }

  /**
   * Get incoming edges to a node.
   * @param {string} nodeId
   * @returns {GraphEdge[]}
   */
  getInEdges(nodeId) {
    return this._reverseAdj.get(nodeId) || [];
  }

  /**
   * Get neighbor node ids (via outgoing edges).
   * @param {string} nodeId
   * @returns {string[]}
   */
  getNeighbors(nodeId) {
    return this.getOutEdges(nodeId).map(e => e.target);
  }

  /**
   * Find the edge between two nodes (if it exists).
   * @param {string} source
   * @param {string} target
   * @returns {GraphEdge | undefined}
   */
  getEdgeBetween(source, target) {
    const outEdges = this._adjacency.get(source) || [];
    return outEdges.find(e => e.target === target);
  }

  // ─── Weight calculations ──────────────────────────────────────────

  /**
   * Compute the dynamic weight of an edge, accounting for congestion and failures.
   *
   * Formula: baseWeight * (1 + congestion * 3) * (1 / speed)
   * Failed edges return Infinity.
   *
   * @param {GraphEdge} edge
   * @returns {number}
   */
  getDynamicWeight(edge) {
    if (edge.failed) return Infinity;
    return edge.weight * (1 + edge.congestion * 3) * (1 / edge.speed);
  }

  /**
   * Update the base weight of an edge.
   * @param {string} edgeId
   * @param {number} newWeight
   */
  updateEdgeWeight(edgeId, newWeight) {
    const edge = this._edges.get(edgeId);
    if (edge) edge.weight = newWeight;
  }

  /**
   * Update congestion on an edge.
   * @param {string} edgeId
   * @param {number} congestion – 0 to 1
   */
  updateEdgeCongestion(edgeId, congestion) {
    const edge = this._edges.get(edgeId);
    if (edge) edge.congestion = Math.max(0, Math.min(1, congestion));
  }

  // ─── Serialisation ────────────────────────────────────────────────

  /**
   * Serialise the graph to a plain object for transmission over Socket.IO.
   * @returns {{ nodes: GraphNode[], edges: GraphEdge[] }}
   */
  toJSON() {
    return {
      nodes: this.getAllNodes(),
      edges: this.getAllEdges(),
    };
  }

  /**
   * Load graph data from a plain object.
   * @param {{ nodes: GraphNode[], edges: GraphEdge[] }} data
   */
  fromJSON(data) {
    this._nodes.clear();
    this._edges.clear();
    this._adjacency.clear();
    this._reverseAdj.clear();

    for (const node of data.nodes) this.addNode(node);
    for (const edge of data.edges) this.addEdge(edge);
  }
}
