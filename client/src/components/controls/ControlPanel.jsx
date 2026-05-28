import { Play, Pause, RotateCcw, FastForward, Gauge, Package, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import useTheme from '../../hooks/useTheme';
import ScenarioSelector from './ScenarioSelector';

export default function ControlPanel({
  isRunning, speed, onStart, onPause, onResume, onReset, onSetSpeed, onLoadPreset,
}) {
  const { isDark } = useTheme();

  return (
    <div className={`flex flex-col ${isDark ? 'text-white' : 'text-gray-900'}`}>
      {/* Header */}
      <div className={`flex items-center gap-2.5 px-4 h-10 shrink-0 border-b ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}>
        <Gauge size={14} style={{ color: '#00d4ff' }} />
        <span className="text-[11px] font-semibold uppercase tracking-widest">Controls</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* Playback */}
        <div>
          <label className="text-[10px] uppercase tracking-widest opacity-40 mb-2.5 block font-medium">Playback</label>
          <div className="flex gap-2.5">
            {!isRunning ? (
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={onStart}
                className="flex-1 flex items-center justify-center gap-2 h-9 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                style={{ backgroundColor: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)' }}
              >
                <Play size={13} /> Play
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={onPause}
                className="flex-1 flex items-center justify-center gap-2 h-9 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                style={{ backgroundColor: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.25)' }}
              >
                <Pause size={13} /> Pause
              </motion.button>
            )}
            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={onReset}
              className={`w-9 h-9 flex items-center justify-center rounded-lg text-xs cursor-pointer transition-colors ${isDark ? 'bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08]' : 'bg-gray-100 border border-gray-200 hover:bg-gray-200'}`}
            >
              <RotateCcw size={13} />
            </motion.button>
          </div>
        </div>

        {/* Speed */}
        <div>
          <label className="text-[10px] uppercase tracking-widest opacity-40 mb-2.5 flex items-center justify-between font-medium">
            <span className="flex items-center gap-1.5"><FastForward size={10} /> Speed</span>
            <span className="font-mono text-xs" style={{ color: '#00d4ff' }}>{speed.toFixed(1)}x</span>
          </label>
          <input
            type="range" min="0.5" max="5" step="0.5"
            value={speed}
            onChange={(e) => onSetSpeed(parseFloat(e.target.value))}
            className="w-full h-1 rounded-full appearance-none cursor-pointer"
            style={{ background: `linear-gradient(to right, #00d4ff ${((speed - 0.5) / 4.5) * 100}%, ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'} 0)`, accentColor: '#00d4ff' }}
          />
          <div className="flex justify-between text-[9px] opacity-25 mt-1.5 font-mono">
            <span>0.5x</span><span>5x</span>
          </div>
        </div>

        {/* Scenarios */}
        <ScenarioSelector onSelect={onLoadPreset} />

        {/* Status */}
        <div>
          <label className="text-[10px] uppercase tracking-widest opacity-40 mb-2.5 block font-medium">Status</label>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="opacity-60 flex items-center gap-2"><Package size={11} /> Bag Rate</span>
              <span className="font-mono text-xs" style={{ color: '#00d4ff' }}>~5/min</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="opacity-60 flex items-center gap-2"><AlertTriangle size={11} /> Failure Rate</span>
              <span className="font-mono text-xs" style={{ color: '#f59e0b' }}>2%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
