import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import * as Icons from 'lucide-react';
import AnimatedCounter from '../common/AnimatedCounter';
import useTheme from '../../hooks/useTheme';

export default function KPICard({
  label,
  value,
  icon = 'Activity',
  trend = 0,
  suffix = '',
  prefix = '',
  decimals = 0,
  color = 'cyan',
  delay = 0,
}) {
  const { isDark } = useTheme();
  const IconComponent = Icons[icon] || Icons.Activity;

  const colorHex = {
    cyan: '#00d4ff',
    purple: '#7c3aed',
    emerald: '#10b981',
    amber: '#f59e0b',
    danger: '#ef4444',
  };

  const hex = colorHex[color] || colorHex.cyan;

  const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
  const isPositiveTrend = (trend > 0 && (color === 'emerald' || color === 'purple')) ||
                          (trend < 0 && (color === 'cyan' || color === 'amber' || color === 'danger'));
  const trendColor = trend !== 0 ? (isPositiveTrend ? '#10b981' : '#ef4444') : '#6b7280';

  return (
    <motion.div
      className={`
        rounded-2xl backdrop-blur-xl p-5 transition-all duration-300
        ${isDark
          ? 'bg-white/[0.03] border border-white/[0.06]'
          : 'bg-white/70 border border-black/[0.05] shadow-sm'
        }
      `}
      style={{
        boxShadow: isDark ? undefined : undefined,
      }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="p-2.5 rounded-xl"
          style={{ backgroundColor: `${hex}10` }}
        >
          <IconComponent size={18} style={{ color: hex }} />
        </div>
        {trend !== 0 && (
          <div className="flex items-center gap-1 text-xs font-medium" style={{ color: trendColor }}>
            <TrendIcon size={12} />
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <div
        className="text-2xl font-black mb-1.5 font-mono"
        style={{ color: isDark ? '#ffffff' : '#111827' }}
      >
        <AnimatedCounter
          value={value}
          prefix={prefix}
          suffix={suffix}
          decimals={decimals}
        />
      </div>
      <div className="text-xs" style={{ color: '#6b7280' }}>
        {label}
      </div>
    </motion.div>
  );
}
