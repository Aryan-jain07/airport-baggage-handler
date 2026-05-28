/**
 * PriorityQueue.js
 * Binary min-heap implementation for use with Dijkstra's and A* algorithms.
 * Supports insert, extractMin, peek, decreaseKey, size, and isEmpty.
 */

export default class PriorityQueue {
  constructor() {
    /** @type {Array<{item: any, priority: number}>} */
    this._heap = [];
    /** @type {Map<any, number>} Maps item → index in the heap for O(log n) decreaseKey */
    this._indexMap = new Map();
  }

  // ─── Heap helpers ───────────────────────────────────────────────

  _parent(i) { return Math.floor((i - 1) / 2); }
  _left(i)   { return 2 * i + 1; }
  _right(i)  { return 2 * i + 2; }

  _swap(i, j) {
    const heap = this._heap;
    [heap[i], heap[j]] = [heap[j], heap[i]];
    this._indexMap.set(heap[i].item, i);
    this._indexMap.set(heap[j].item, j);
  }

  _bubbleUp(i) {
    while (i > 0) {
      const p = this._parent(i);
      if (this._heap[i].priority < this._heap[p].priority) {
        this._swap(i, p);
        i = p;
      } else break;
    }
  }

  _sinkDown(i) {
    const n = this._heap.length;
    while (true) {
      let smallest = i;
      const l = this._left(i);
      const r = this._right(i);
      if (l < n && this._heap[l].priority < this._heap[smallest].priority) smallest = l;
      if (r < n && this._heap[r].priority < this._heap[smallest].priority) smallest = r;
      if (smallest !== i) {
        this._swap(i, smallest);
        i = smallest;
      } else break;
    }
  }

  // ─── Public API ─────────────────────────────────────────────────

  /**
   * Insert an item with the given priority.
   * If the item already exists, this acts as decreaseKey when the new
   * priority is lower, otherwise it is a no-op.
   */
  insert(item, priority) {
    if (this._indexMap.has(item)) {
      this.decreaseKey(item, priority);
      return;
    }
    const entry = { item, priority };
    this._heap.push(entry);
    const idx = this._heap.length - 1;
    this._indexMap.set(item, idx);
    this._bubbleUp(idx);
  }

  /**
   * Remove and return the item with the lowest priority.
   * @returns {{item: any, priority: number} | null}
   */
  extractMin() {
    if (this._heap.length === 0) return null;
    const min = this._heap[0];
    const last = this._heap.pop();
    this._indexMap.delete(min.item);
    if (this._heap.length > 0) {
      this._heap[0] = last;
      this._indexMap.set(last.item, 0);
      this._sinkDown(0);
    }
    return min;
  }

  /**
   * Return the item with the lowest priority without removing it.
   * @returns {{item: any, priority: number} | null}
   */
  peek() {
    return this._heap.length > 0 ? this._heap[0] : null;
  }

  /**
   * Decrease the priority of an existing item.
   * If the new priority is not lower, this is a no-op.
   */
  decreaseKey(item, newPriority) {
    const idx = this._indexMap.get(item);
    if (idx === undefined) return;
    if (newPriority < this._heap[idx].priority) {
      this._heap[idx].priority = newPriority;
      this._bubbleUp(idx);
    }
  }

  /** @returns {boolean} */
  has(item) {
    return this._indexMap.has(item);
  }

  /** @returns {number} */
  size() {
    return this._heap.length;
  }

  /** @returns {boolean} */
  isEmpty() {
    return this._heap.length === 0;
  }
}
