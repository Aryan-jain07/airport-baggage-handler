import { motion } from 'framer-motion';
import { Plane, Users, AlertTriangle, Siren } from 'lucide-react';
import { SCENARIOS } from '../../lib/constants';
import useTheme from '../../hooks/useTheme';

const iconMap = { Plane, Users, AlertTriangle, Siren };

export default function ScenarioSelector({ onSelect }) {
  const { isDark } = useTheme();

  return (
    <div>
      <label className="text-[10px] uppercase tracking-widest opacity-40 mb-2.5 block font-medium">Scenarios</label>
      <div className="space-y-2">
        {SCENARIOS.map((scenario) => {
          const Icon = iconMap[scenario.icon] || Plane;
          return (
            <motion.button
              key={scenario.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(scenario.id)}
              className={`
                w-full flex items-start gap-3 px-3.5 py-2.5 rounded-lg text-xs cursor-pointer text-left
                border transition-all duration-200
                ${isDark
                  ? 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05] text-white'
                  : 'bg-white/60 border-gray-200 hover:bg-white/80 text-gray-900'
                }
              `}
            >
              <Icon size={12} style={{ color: '#00d4ff' }} className="shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-medium leading-tight">{scenario.name}</div>
                <div className="text-[10px] opacity-40 leading-snug mt-1">{scenario.description}</div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
