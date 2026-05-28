import { motion } from 'framer-motion';
import useTheme from '../../hooks/useTheme';

export default function GlassCard({
  children,
  className = '',
  glowColor = 'cyan',
  padding = 'p-5',
  hover = true,
  onClick,
  animate = true,
  delay = 0,
}) {
  const { isDark } = useTheme();

  const glowMap = {
    cyan: 'hover:shadow-[0_0_30px_rgba(0,212,255,0.12)]',
    purple: 'hover:shadow-[0_0_30px_rgba(124,58,237,0.12)]',
    emerald: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.12)]',
    amber: 'hover:shadow-[0_0_30px_rgba(245,158,11,0.12)]',
    danger: 'hover:shadow-[0_0_30px_rgba(239,68,68,0.12)]',
    none: '',
  };

  const baseClasses = `
    rounded-2xl backdrop-blur-xl
    ${isDark
      ? 'bg-white/[0.03] border border-white/[0.07]'
      : 'bg-white/70 border border-black/[0.06] shadow-sm'
    }
    ${padding}
    ${hover ? `transition-all duration-300 ${glowMap[glowColor] || glowMap.cyan}` : ''}
    ${hover && isDark ? 'hover:border-white/[0.12]' : ''}
    ${hover && !isDark ? 'hover:shadow-md' : ''}
    ${onClick ? 'cursor-pointer' : ''}
    ${className}
  `;

  if (!animate) {
    return (
      <div className={baseClasses} onClick={onClick}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={baseClasses}
      onClick={onClick}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={hover ? { y: -3 } : {}}
      whileTap={onClick ? { scale: 0.99 } : {}}
    >
      {children}
    </motion.div>
  );
}
