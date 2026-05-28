import { motion } from 'framer-motion';
import { AlertTriangle, Zap, Users, PlaneTakeoff, Activity } from 'lucide-react';
import useTheme from '../../hooks/useTheme';

const emergencies = [
  { id: 'conveyor-failure', label: 'Conveyor Failure', icon: AlertTriangle, color: '#ef4444' },
  { id: 'scanner-breakdown', label: 'Scanner Down', icon: Zap, color: '#f97316' },
  { id: 'peak-rush', label: 'Peak Rush', icon: Users, color: '#f59e0b' },
  { id: 'emergency-flight', label: 'Emergency Flight', icon: PlaneTakeoff, color: '#7c3aed' },
  { id: 'traffic-spike', label: 'Traffic Spike', icon: Activity, color: '#ec4899' },
];

export default function EmergencyPanel({ onInjectFailure }) {
  const { isDark } = useTheme();

  return (
    <div className={isDark ? 'text-white' : 'text-gray-900'}>
      <div className={`flex items-center gap-2.5 px-4 h-10 border-b ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}>
        <AlertTriangle size={14} style={{ color: '#ef4444' }} />
        <span className="text-[11px] font-semibold uppercase tracking-widest">Emergency</span>
      </div>
      <div className="px-4 py-3.5 space-y-2">
        {emergencies.map((em) => {
          const Icon = em.icon;
          return (
            <motion.button
              key={em.id}
              whileHover={{ scale: 1.02, x: 2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onInjectFailure(em.id)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 cursor-pointer"
              style={{
                border: `1px solid ${em.color}25`,
                backgroundColor: `${em.color}08`,
                color: em.color,
              }}
            >
              <Icon size={13} />
              {em.label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
