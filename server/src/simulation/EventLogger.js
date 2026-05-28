/**
 * EventLogger.js
 * Centralized event logging for the simulation.
 *
 * Logs events such as bag_spawned, bag_delivered, bag_rerouted, conveyor_failed,
 * conveyor_repaired, bag_missed, simulation_started, etc.
 * Keeps an in-memory ring buffer and supports event listeners.
 */

const MAX_LOG_SIZE = 2000;

/**
 * @typedef {Object} SimulationEvent
 * @property {string} type
 * @property {number} tick
 * @property {number} timestamp – Date.now()
 * @property {Object} data – event-specific payload
 */

export default class EventLogger {
  constructor() {
    /** @type {SimulationEvent[]} */
    this._events = [];

    /** @type {Map<string, Function[]>} event type → listeners */
    this._listeners = new Map();
  }

  /**
   * Log an event.
   * @param {string} type
   * @param {number} tick
   * @param {Object} data
   * @returns {SimulationEvent}
   */
  log(type, tick, data = {}) {
    const event = {
      type,
      tick,
      timestamp: Date.now(),
      data,
    };

    this._events.push(event);

    // Ring buffer: trim from front
    if (this._events.length > MAX_LOG_SIZE) {
      this._events.splice(0, this._events.length - MAX_LOG_SIZE);
    }

    // Notify listeners
    const listeners = this._listeners.get(type) || [];
    for (const fn of listeners) {
      try { fn(event); } catch { /* swallow listener errors */ }
    }

    // Also notify '*' (wildcard) listeners
    const wildcardListeners = this._listeners.get('*') || [];
    for (const fn of wildcardListeners) {
      try { fn(event); } catch { /* swallow */ }
    }

    return event;
  }

  /**
   * Register a listener for a specific event type (or '*' for all).
   * @param {string} type
   * @param {Function} fn
   */
  on(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }

  /**
   * Remove a listener.
   * @param {string} type
   * @param {Function} fn
   */
  off(type, fn) {
    const listeners = this._listeners.get(type);
    if (!listeners) return;
    const idx = listeners.indexOf(fn);
    if (idx !== -1) listeners.splice(idx, 1);
  }

  /**
   * Get recent events, optionally filtered by type.
   * @param {number} [count=50]
   * @param {string} [type]
   * @returns {SimulationEvent[]}
   */
  getRecent(count = 50, type = null) {
    let events = this._events;
    if (type) events = events.filter(e => e.type === type);
    return events.slice(-count);
  }

  /**
   * Get all events.
   * @returns {SimulationEvent[]}
   */
  getAll() {
    return [...this._events];
  }

  /**
   * Get event counts by type (for analytics).
   * @returns {Record<string, number>}
   */
  getCounts() {
    const counts = {};
    for (const event of this._events) {
      counts[event.type] = (counts[event.type] || 0) + 1;
    }
    return counts;
  }

  /**
   * Clear all logged events.
   */
  clear() {
    this._events = [];
  }

  /**
   * Remove all listeners.
   */
  removeAllListeners() {
    this._listeners.clear();
  }
}
