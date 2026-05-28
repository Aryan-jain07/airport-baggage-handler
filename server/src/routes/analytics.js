/**
 * analytics.js (routes)
 * REST API endpoints for analytics data.
 */

import { Router } from 'express';
import { analyzeLoad } from '../algorithms/loadBalancer.js';

/**
 * Create the analytics router.
 *
 * @param {import('../simulation/SimulationEngine.js').default} engine
 * @returns {Router}
 */
export default function createAnalyticsRouter(engine) {
  const router = Router();

  /**
   * GET /api/analytics/summary
   * Full analytics summary including bag stats, load analysis, utilization, and events.
   */
  router.get('/summary', (_req, res) => {
    try {
      const analytics = engine.getAnalytics();
      res.json({ success: true, analytics });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  /**
   * GET /api/analytics/bags
   * Bag-specific analytics.
   */
  router.get('/bags', (_req, res) => {
    try {
      const bagAnalytics = engine.bagManager.getAnalytics();
      const allBags = engine.bagManager.getAllBags();

      // Compute additional metrics
      const deliveredBags = allBags.filter(b => b.status === 'DELIVERED');
      const missedBags = allBags.filter(b => b.status === 'MISSED');
      const activeBags = allBags.filter(b => b.status === 'IN_TRANSIT');

      const avgDeliveryTime = deliveredBags.length > 0
        ? deliveredBags.reduce((sum, b) => sum + (b.deliveredAt - b.createdAt), 0) / deliveredBags.length
        : 0;

      const avgReroutes = allBags.length > 0
        ? allBags.reduce((sum, b) => sum + b.reroutes, 0) / allBags.length
        : 0;

      res.json({
        success: true,
        analytics: {
          ...bagAnalytics,
          avgDeliveryTime: Math.round(avgDeliveryTime),
          avgReroutes: Math.round(avgReroutes * 100) / 100,
          activeBagDetails: activeBags.map(b => ({
            id: b.id,
            flightNumber: b.flightNumber,
            priority: b.priority,
            currentPosition: b.currentPosition,
            destination: b.destinationGate,
            progress: b.progress,
            reroutes: b.reroutes,
            ticksRemaining: b.departureTime - engine.tick,
          })),
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  /**
   * GET /api/analytics/load
   * Current load analysis across all conveyors.
   */
  router.get('/load', (_req, res) => {
    try {
      const load = analyzeLoad(engine.graph);
      res.json({ success: true, load });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  /**
   * GET /api/analytics/utilization
   * Per-edge utilization data.
   */
  router.get('/utilization', (_req, res) => {
    try {
      const utilization = engine.conveyorSystem.getUtilization();
      res.json({ success: true, utilization });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  /**
   * GET /api/analytics/events
   * Recent simulation events.
   * Query: ?count=50&type=bag_delivered
   */
  router.get('/events', (req, res) => {
    try {
      const count = parseInt(req.query.count) || 50;
      const type = req.query.type || null;
      const events = engine.logger.getRecent(count, type);
      res.json({ success: true, events });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
