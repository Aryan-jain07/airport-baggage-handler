/**
 * queueScheduler.js
 * Junction queue management with FIFO ordering, priority override, and aging.
 *
 * At each junction node, bags queue up and are released based on:
 *   1. Priority (URGENT > PRIORITY > NORMAL)
 *   2. Age (waiting time) — prevents starvation of lower-priority bags
 *   3. FIFO within the same effective priority
 */

/** Priority numeric values (lower = more urgent) */
const PRIORITY_VALUES = {
  URGENT: 0,
  PRIORITY: 1,
  NORMAL: 2,
};

/** After this many ticks of waiting, a bag's effective priority is boosted by one level */
const AGING_THRESHOLD = 30; // ticks

/** Maximum number of bags a junction can release per tick */
const DEFAULT_THROUGHPUT = 2;

/**
 * @typedef {Object} QueuedBag
 * @property {string} bagId
 * @property {string} priority – 'URGENT' | 'PRIORITY' | 'NORMAL'
 * @property {number} enqueuedTick – tick when the bag entered this queue
 * @property {number} effectivePriority – computed priority accounting for aging
 */

/**
 * Manages per-junction queues.
 */
export class QueueScheduler {
  constructor() {
    /** @type {Map<string, QueuedBag[]>} junction node id → queue */
    this._queues = new Map();
  }

  /**
   * Enqueue a bag at a junction.
   * @param {string} junctionId
   * @param {string} bagId
   * @param {string} priority
   * @param {number} currentTick
   */
  enqueue(junctionId, bagId, priority, currentTick) {
    if (!this._queues.has(junctionId)) {
      this._queues.set(junctionId, []);
    }
    this._queues.get(junctionId).push({
      bagId,
      priority,
      enqueuedTick: currentTick,
      effectivePriority: PRIORITY_VALUES[priority] ?? PRIORITY_VALUES.NORMAL,
    });
  }

  /**
   * Remove a bag from a junction queue (e.g., when it is released or rerouted).
   * @param {string} junctionId
   * @param {string} bagId
   */
  dequeue(junctionId, bagId) {
    const queue = this._queues.get(junctionId);
    if (!queue) return;
    const idx = queue.findIndex(q => q.bagId === bagId);
    if (idx !== -1) queue.splice(idx, 1);
  }

  /**
   * Get the current queue length at a junction.
   * @param {string} junctionId
   * @returns {number}
   */
  getQueueLength(junctionId) {
    return this._queues.get(junctionId)?.length ?? 0;
  }

  /**
   * Process one tick at a junction: apply aging, sort by effective priority,
   * and return the bag ids that should proceed this tick.
   *
   * @param {string} junctionId
   * @param {number} currentTick
   * @param {number} [throughput] – max bags to release this tick (defaults to node capacity or 2)
   * @returns {string[]} – bag ids that are released
   */
  processTick(junctionId, currentTick, throughput = DEFAULT_THROUGHPUT) {
    const queue = this._queues.get(junctionId);
    if (!queue || queue.length === 0) return [];

    // 1. Apply aging — boost effective priority for bags that have waited long
    for (const entry of queue) {
      const waitTime = currentTick - entry.enqueuedTick;
      const agingBoost = Math.floor(waitTime / AGING_THRESHOLD);
      const basePriority = PRIORITY_VALUES[entry.priority] ?? PRIORITY_VALUES.NORMAL;
      // Lower number = higher priority; clamp at 0
      entry.effectivePriority = Math.max(0, basePriority - agingBoost);
    }

    // 2. Sort: by effective priority (ascending), then by enqueue time (FIFO)
    queue.sort((a, b) => {
      if (a.effectivePriority !== b.effectivePriority) {
        return a.effectivePriority - b.effectivePriority;
      }
      return a.enqueuedTick - b.enqueuedTick;
    });

    // 3. Release up to `throughput` bags
    const released = queue.splice(0, throughput);
    return released.map(entry => entry.bagId);
  }

  /**
   * Get detailed info about a junction's queue (for analytics / frontend display).
   * @param {string} junctionId
   * @param {number} currentTick
   * @returns {{ total: number, byPriority: {URGENT: number, PRIORITY: number, NORMAL: number}, oldestWait: number }}
   */
  getQueueInfo(junctionId, currentTick) {
    const queue = this._queues.get(junctionId) || [];
    const byPriority = { URGENT: 0, PRIORITY: 0, NORMAL: 0 };
    let oldestWait = 0;

    for (const entry of queue) {
      byPriority[entry.priority] = (byPriority[entry.priority] || 0) + 1;
      oldestWait = Math.max(oldestWait, currentTick - entry.enqueuedTick);
    }

    return { total: queue.length, byPriority, oldestWait };
  }

  /**
   * Clear all queues (on simulation reset).
   */
  reset() {
    this._queues.clear();
  }
}

export default QueueScheduler;
