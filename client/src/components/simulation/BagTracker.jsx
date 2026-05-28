import { motion } from 'framer-motion';
import { Luggage, Plane, Clock, MapPin, ArrowRight } from 'lucide-react';
import useSimulationStore from '../../stores/simulationStore';
import useTheme from '../../hooks/useTheme';

const priorityColors = {
  normal: '#10b981',
  priority: '#f59e0b',
  urgent: '#ef4444',
  vip: '#7c3aed',
};

const statusLabels = {
  'in-transit': 'In Transit',
  delivered: 'Delivered',
  queued: 'Queued',
  missed: 'Missed',
};

export default function BagTracker() {
  const { isDark } = useTheme();
  const bags = useSimulationStore((s) => s.bags);

  return (
    <div className={`h-full flex flex-col overflow-hidden ${isDark ? 'text-white' : 'text-gray-900'}`}>
      {/* Header */}
      <div className={`flex items-center gap-2.5 px-4 h-10 shrink-0 border-b ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}>
        <Luggage size={14} style={{ color: '#00d4ff' }} />
        <span className="text-[11px] font-semibold uppercase tracking-widest">Bag Tracker</span>
        <span
          className="ml-auto text-[10px] px-2 py-0.5 rounded-full font-mono"
          style={{ backgroundColor: 'rgba(0,212,255,0.08)', color: '#00d4ff' }}
        >
          {bags.length}
        </span>
      </div>

      {/* Bag list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 min-h-0">
        {bags.length === 0 && (
          <div className="flex items-center justify-center h-full opacity-25 text-xs">
            No bags in system
          </div>
        )}
        {bags.map((bag, i) => (
          <motion.div
            key={bag.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className={`
              p-3 rounded-xl border transition-all duration-200
              ${isDark
                ? 'bg-white/[0.02] border-white/[0.05] hover:bg-white/[0.04]'
                : 'bg-white/60 border-gray-200 hover:bg-white/80'
              }
            `}
          >
            {/* ID + Priority */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold font-mono">{bag.id}</span>
              <span
                className="text-[9px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide leading-none"
                style={{
                  backgroundColor: `${priorityColors[bag.priority]}15`,
                  color: priorityColors[bag.priority],
                }}
              >
                {bag.priority}
              </span>
            </div>

            {/* Flight + Gate */}
            <div className="flex items-center gap-1.5 text-[10px] opacity-55 mb-2">
              <Plane size={10} className="shrink-0" />
              <span>{bag.flight}</span>
              <ArrowRight size={8} className="shrink-0 opacity-40" />
              <MapPin size={10} className="shrink-0" />
              <span>{bag.gate}</span>
            </div>

            {/* Status + Progress */}
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-[10px] opacity-50">
                <Clock size={10} />
                {statusLabels[bag.status] || bag.status}
              </span>
              <div
                className="w-14 h-1 rounded-full overflow-hidden"
                style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${bag.progress || 0}%`,
                    backgroundColor: priorityColors[bag.priority],
                  }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
