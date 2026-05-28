/**
 * simulation.js (routes)
 * REST API endpoints for controlling and querying the simulation.
 */

import { Router } from 'express';
import { getPresets, getPreset } from '../generators/presets.js';

/**
 * Create the simulation router.
 *
 * @param {import('../simulation/SimulationEngine.js').default} engine
 * @returns {Router}
 */
export default function createSimulationRouter(engine) {
  const router = Router();

  /**
   * GET /api/simulation/presets
   * List all available preset scenarios.
   */
  router.get('/presets', (_req, res) => {
    try {
      const presets = getPresets();
      res.json({ success: true, presets });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  /**
   * GET /api/simulation/state
   * Get the current simulation state.
   */
  router.get('/state', (_req, res) => {
    try {
      const state = engine.getState();
      res.json({ success: true, state });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  /**
   * POST /api/simulation/start
   * Start or restart the simulation.
   * Body (optional): { size, trafficIntensity, presetId }
   */
  router.post('/start', (req, res) => {
    try {
      const { size, trafficIntensity, presetId } = req.body || {};

      if (presetId) {
        const preset = getPreset(presetId);
        if (!preset) {
          return res.status(400).json({ success: false, error: `Unknown preset: ${presetId}` });
        }
        engine.reset({
          size: preset.size,
          trafficIntensity: preset.trafficIntensity,
          autoFailures: preset.autoFailures,
        });
        engine.setSpeed(preset.speed);
        engine.failureProbability = preset.failureProbability;
      } else {
        engine.reset({
          size: size || 'medium',
          trafficIntensity: trafficIntensity ?? 0.5,
        });
      }

      engine.start();
      res.json({ success: true, message: 'Simulation started', tick: engine.tick });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  /**
   * POST /api/simulation/reset
   * Reset the simulation with optional new parameters.
   * Body (optional): { size, trafficIntensity }
   */
  router.post('/reset', (req, res) => {
    try {
      const { size, trafficIntensity } = req.body || {};
      engine.reset({
        size: size || 'medium',
        trafficIntensity: trafficIntensity ?? 0.5,
      });
      res.json({ success: true, message: 'Simulation reset', state: engine.getState() });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  /**
   * POST /api/simulation/pause
   */
  router.post('/pause', (_req, res) => {
    engine.pause();
    res.json({ success: true, message: 'Simulation paused' });
  });

  /**
   * POST /api/simulation/resume
   */
  router.post('/resume', (_req, res) => {
    engine.resume();
    res.json({ success: true, message: 'Simulation resumed' });
  });

  return router;
}
