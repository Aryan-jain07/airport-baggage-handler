import { motion } from 'framer-motion';
import { TrendingDown, Clock, Gauge, AlertTriangle, ShieldCheck } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import useTheme from '../../hooks/useTheme';

const metrics = [
  { key: 'congestion', label: 'Congestion Level', traditional: 72, adaptive: 38, unit: '%', icon: Gauge, better: 'lower' },
  { key: 'delivery', label: 'Avg Delivery Time', traditional: 22.5, adaptive: 14.3, unit: 'min', icon: Clock, better: 'lower' },
  { key: 'missed', label: 'Missed Flights', traditional: 12, adaptive: 2, unit: '', icon: AlertTriangle, better: 'lower' },
  { key: 'throughput', label: 'Throughput', traditional: 540, adaptive: 847, unit: 'bags/hr', icon: TrendingDown, better: 'higher' },
  { key: 'recovery', label: 'Failure Recovery', traditional: 45, adaptive: 8, unit: 'sec', icon: ShieldCheck, better: 'lower' },
];

export default function ComparisonView() {
  const { isDark } = useTheme();

  return (
    <GlassCard animate={false} padding="p-6">
      <h3
        className="text-sm font-bold mb-6"
        style={{ color: isDark ? '#ffffff' : '#111827' }}
      >
        Before vs After Optimization
      </h3>

      <div className="space-y-1.5">
        {/* Table header */}
        <div
          className="grid gap-5 text-[10px] uppercase tracking-widest font-medium px-4 pb-3 mb-1"
          style={{
            gridTemplateColumns: '1fr 100px 180px',
            color: isDark ? '#6b7280' : '#9ca3af',
            borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)'}`,
          }}
        >
          <span>Metric</span>
          <span className="text-center">Traditional</span>
          <span className="text-center">Adaptive</span>
        </div>

        {metrics.map((m, i) => {
          const improvement = m.better === 'lower'
            ? ((m.traditional - m.adaptive) / m.traditional * 100).toFixed(0)
            : ((m.adaptive - m.traditional) / m.traditional * 100).toFixed(0);
          const Icon = m.icon;

          return (
            <motion.div
              key={m.key}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="grid gap-5 items-center px-4 py-3.5 rounded-xl"
              style={{
                gridTemplateColumns: '1fr 100px 180px',
                backgroundColor: isDark ? 'rgba(255,255,255,0.015)' : 'rgba(0,0,0,0.015)',
              }}
            >
              {/* Metric name */}
              <div className="flex items-center gap-2.5 text-xs min-w-0">
                <Icon size={14} style={{ color: '#00d4ff' }} className="shrink-0" />
                <span style={{ color: isDark ? '#d1d5db' : '#374151' }}>{m.label}</span>
              </div>

              {/* Traditional */}
              <div className="text-center">
                <span className="text-sm font-bold font-mono" style={{ color: '#ef4444' }}>
                  {typeof m.traditional === 'number' && m.traditional % 1 !== 0
                    ? m.traditional.toFixed(1)
                    : m.traditional}
                </span>
                {m.unit && <span className="text-[10px] opacity-40 ml-1">{m.unit}</span>}
              </div>

              {/* Adaptive */}
              <div className="text-center flex items-center justify-center gap-3">
                <span>
                  <span className="text-sm font-bold font-mono" style={{ color: '#10b981' }}>
                    {typeof m.adaptive === 'number' && m.adaptive % 1 !== 0
                      ? m.adaptive.toFixed(1)
                      : m.adaptive}
                  </span>
                  {m.unit && <span className="text-[10px] opacity-40 ml-1">{m.unit}</span>}
                </span>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap"
                  style={{ backgroundColor: 'rgba(16,185,129,0.12)', color: '#10b981' }}
                >
                  {improvement > 0 ? '+' : ''}{improvement}%
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
