import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PanelLeftOpen, PanelRightOpen, Wifi, WifiOff, Clock, Package, Gauge, AlertTriangle } from 'lucide-react';
import AirportGraphView from '../components/simulation/AirportGraphView';
import ControlPanel from '../components/controls/ControlPanel';
import EmergencyPanel from '../components/controls/EmergencyPanel';
import EventLog from '../components/simulation/EventLog';
import BagTracker from '../components/simulation/BagTracker';
import useSimulation from '../hooks/useSimulation';
import useTheme from '../hooks/useTheme';

export default function LiveSimulation() {
  const { isDark } = useTheme();
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const sim = useSimulation();

  const kpis = [
    { label: 'Avg Delivery', value: `${sim.analytics.avgDeliveryTime?.toFixed(1)}m`, icon: Clock, color: '#00d4ff' },
    { label: 'Throughput', value: sim.analytics.throughput, icon: Package, color: '#10b981' },
    { label: 'Congestion', value: `${(sim.analytics.congestionLevel * 100).toFixed(0)}%`, icon: Gauge, color: sim.analytics.congestionLevel > 0.7 ? '#ef4444' : '#f59e0b' },
    { label: 'Delayed', value: sim.analytics.delayedBags, icon: AlertTriangle, color: '#f59e0b' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col"
      style={{ height: 'calc(100vh - 64px)' }}
    >
      {/* Top KPI bar */}
      <div
        className={`flex items-center gap-4 px-5 shrink-0 border-b ${isDark ? 'border-white/[0.05]' : 'border-gray-200'}`}
        style={{ height: 44 }}
      >
        {/* Connection status */}
        <div
          className="flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-full shrink-0 font-medium"
          style={sim.connectionStatus === 'connected'
            ? { backgroundColor: 'rgba(16,185,129,0.08)', color: '#10b981' }
            : { backgroundColor: 'rgba(245,158,11,0.08)', color: '#f59e0b' }
          }
        >
          {sim.connectionStatus === 'connected' ? <Wifi size={10} /> : <WifiOff size={10} />}
          {sim.connectionStatus === 'connected' ? 'Live' : 'Demo'}
        </div>

        {/* KPIs */}
        <div className="flex-1 flex items-center justify-center gap-8 overflow-hidden">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="flex items-center gap-2 shrink-0">
                <Icon size={12} style={{ color: kpi.color }} />
                <span className="text-[10px] opacity-40 hidden sm:inline">{kpi.label}</span>
                <span className="text-xs font-bold font-mono" style={{ color: kpi.color }}>{kpi.value}</span>
              </div>
            );
          })}
        </div>

        {/* Panel toggles */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setLeftOpen(!leftOpen)}
            className={`p-1.5 rounded-md cursor-pointer transition-colors ${isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-gray-100'} ${leftOpen ? 'opacity-100' : 'opacity-30'}`}
          >
            <PanelLeftOpen size={15} />
          </button>
          <button
            onClick={() => setRightOpen(!rightOpen)}
            className={`p-1.5 rounded-md cursor-pointer transition-colors ${isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-gray-100'} ${rightOpen ? 'opacity-100' : 'opacity-30'}`}
          >
            <PanelRightOpen size={15} />
          </button>
        </div>
      </div>

      {/* Alert banner */}
      <AnimatePresence>
        {sim.activeAlerts.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="shrink-0"
            style={{ backgroundColor: 'rgba(239,68,68,0.06)', borderBottom: '1px solid rgba(239,68,68,0.15)' }}
          >
            <div className="flex items-center gap-3 px-5 py-2.5 text-xs" style={{ color: '#ef4444' }}>
              <AlertTriangle size={14} className="animate-pulse shrink-0" />
              <span className="font-medium flex-1 min-w-0 truncate">{sim.activeAlerts[sim.activeAlerts.length - 1]?.message}</span>
              <button
                onClick={() => sim.clearAlerts()}
                className="shrink-0 text-[10px] px-2.5 py-1 rounded-md cursor-pointer transition-colors"
                style={{ border: '1px solid rgba(239,68,68,0.25)', color: '#ef4444' }}
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left sidebar */}
        <AnimatePresence>
          {leftOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 270, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`shrink-0 overflow-hidden border-r flex flex-col ${isDark ? 'border-white/[0.05]' : 'border-gray-200'}`}
              style={{ backgroundColor: isDark ? 'rgba(10,14,26,0.5)' : 'rgba(255,255,255,0.5)' }}
            >
              <div className="w-[270px] h-full flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto min-h-0">
                  <ControlPanel
                    isRunning={sim.isRunning}
                    speed={sim.speed}
                    onStart={sim.startSimulation}
                    onPause={sim.pauseSimulation}
                    onResume={sim.resumeSimulation}
                    onReset={sim.resetSimulation}
                    onSetSpeed={sim.setSpeed}
                    onLoadPreset={sim.loadPreset}
                  />
                </div>
                <div className="shrink-0" style={{ borderTop: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.06)' }}>
                  <EmergencyPanel onInjectFailure={sim.injectFailure} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Graph area */}
        <div className="flex-1 min-w-0 min-h-0">
          <AirportGraphView />
        </div>

        {/* Right sidebar */}
        <AnimatePresence>
          {rightOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={`shrink-0 overflow-hidden border-l flex flex-col ${isDark ? 'border-white/[0.05]' : 'border-gray-200'}`}
              style={{ backgroundColor: isDark ? 'rgba(10,14,26,0.5)' : 'rgba(255,255,255,0.5)' }}
            >
              <div className="w-[280px] h-full flex flex-col overflow-hidden">
                <div className="flex-1 overflow-hidden min-h-0">
                  <BagTracker />
                </div>
                <div className="h-[36%] shrink-0 overflow-hidden" style={{ borderTop: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.06)' }}>
                  <EventLog />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
