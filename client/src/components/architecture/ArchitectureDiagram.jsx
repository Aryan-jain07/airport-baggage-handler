import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { ARCHITECTURE_STAGES } from '../../lib/constants';
import useTheme from '../../hooks/useTheme';

export default function ArchitectureDiagram() {
  const { isDark } = useTheme();
  const [selectedStage, setSelectedStage] = useState(null);

  return (
    <div className="max-w-lg mx-auto">
      <div className="relative flex flex-col items-center">
        {ARCHITECTURE_STAGES.map((stage, i) => {
          const Icon = LucideIcons[stage.icon] || LucideIcons.Box;
          const isSelected = selectedStage === stage.id;

          return (
            <div key={stage.id} className="flex flex-col items-center w-full">
              {/* Stage card */}
              <motion.div
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.12, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => setSelectedStage(isSelected ? null : stage.id)}
                className={`
                  relative w-full p-5 rounded-2xl cursor-pointer
                  transition-all duration-300 backdrop-blur-xl
                  ${isDark ? 'bg-white/[0.03]' : 'bg-white/70'}
                `}
                style={{
                  border: `1.5px solid ${isSelected ? stage.color : `${stage.color}30`}`,
                  boxShadow: isSelected ? `0 0 30px ${stage.color}20` : 'none',
                }}
              >
                <div className="flex items-center gap-4">
                  {/* Icon */}
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${stage.color}10` }}
                  >
                    <Icon size={20} style={{ color: stage.color }} />
                  </div>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <h3
                      className="text-sm font-bold leading-tight"
                      style={{ color: isDark ? '#ffffff' : '#111827' }}
                    >
                      {stage.title}
                    </h3>
                    <p className="text-[10px] font-mono mt-1" style={{ color: '#6b7280' }}>
                      {stage.tech}
                    </p>
                  </div>

                  {/* Step number */}
                  <div className="text-[10px] font-mono opacity-20 shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                </div>

                {/* Expanded description */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.p
                      initial={{ height: 0, opacity: 0, marginTop: 0 }}
                      animate={{ height: 'auto', opacity: 1, marginTop: 14 }}
                      exit={{ height: 0, opacity: 0, marginTop: 0 }}
                      className="text-xs leading-relaxed overflow-hidden"
                      style={{ color: isDark ? '#9ca3af' : '#4b5563' }}
                    >
                      {stage.description}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Connector */}
              {i < ARCHITECTURE_STAGES.length - 1 && (
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: i * 0.12 + 0.1 }}
                  className="flex flex-col items-center py-1.5"
                >
                  <div
                    className="w-px h-7"
                    style={{ background: `linear-gradient(to bottom, ${stage.color}60, ${ARCHITECTURE_STAGES[i + 1].color}60)` }}
                  />
                  <LucideIcons.ChevronDown
                    size={13}
                    style={{ color: ARCHITECTURE_STAGES[i + 1].color }}
                    className="opacity-40 -mt-0.5"
                  />
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
