import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, CheckCircle } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import ComplexityBadge from './ComplexityBadge';
import GlassCard from '../common/GlassCard';
import useTheme from '../../hooks/useTheme';

export default function AlgorithmCard({ algorithm }) {
  const [expanded, setExpanded] = useState(false);
  const { isDark } = useTheme();
  const Icon = LucideIcons[algorithm.icon] || LucideIcons.Code2;

  return (
    <GlassCard
      hover
      padding="p-0"
      onClick={() => setExpanded(!expanded)}
      animate={false}
      className="overflow-hidden cursor-pointer"
    >
      {/* Color bar */}
      <div className="h-1" style={{ background: `linear-gradient(90deg, ${algorithm.color}, transparent)` }} />

      <div className="p-4 sm:p-5">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${algorithm.color}15`, border: `1px solid ${algorithm.color}30` }}
          >
            <Icon size={20} style={{ color: algorithm.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className={`text-sm font-bold leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {algorithm.name}
            </h3>
            <p className="text-[10px] opacity-50 mt-0.5">{algorithm.category}</p>
          </div>
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="opacity-40 shrink-0 mt-1"
          >
            <ChevronDown size={16} />
          </motion.div>
        </div>

        {/* Brief */}
        <p className={`text-xs mt-3 leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          {algorithm.brief}
        </p>

        {/* Complexity */}
        <div className="mt-3">
          <ComplexityBadge time={algorithm.timeComplexity} space={algorithm.spaceComplexity} />
        </div>
      </div>

      {/* Expanded details */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className={`px-4 sm:px-5 pb-5 space-y-4 border-t pt-4 ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}>
              {/* Description */}
              <div>
                <h4 className="text-[10px] font-semibold uppercase tracking-wider opacity-50 mb-1.5">How It Works</h4>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {algorithm.description}
                </p>
              </div>

              {/* Airport Role */}
              <div>
                <h4 className="text-[10px] font-semibold uppercase tracking-wider opacity-50 mb-1.5">Airport Role</h4>
                <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {algorithm.airportRole}
                </p>
              </div>

              {/* Advantages */}
              <div>
                <h4 className="text-[10px] font-semibold uppercase tracking-wider opacity-50 mb-1.5">Advantages</h4>
                <ul className="space-y-1.5">
                  {algorithm.advantages.map((adv, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs">
                      <CheckCircle size={12} style={{ color: algorithm.color }} className="shrink-0 mt-0.5" />
                      <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>{adv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
