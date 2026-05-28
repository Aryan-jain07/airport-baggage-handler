import { motion } from 'framer-motion';

export default function NeonButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  icon: Icon,
  fullWidth = false,
}) {
  const variants = {
    primary: {
      style: {
        background: 'linear-gradient(135deg, #00d4ff, #0ea5e9)',
        boxShadow: '0 0 20px rgba(0,212,255,0.25)',
        color: '#ffffff',
      },
      hoverShadow: '0 0 30px rgba(0,212,255,0.4)',
    },
    purple: {
      style: {
        background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
        boxShadow: '0 0 20px rgba(124,58,237,0.25)',
        color: '#ffffff',
      },
      hoverShadow: '0 0 30px rgba(124,58,237,0.4)',
    },
    danger: {
      style: {
        background: 'linear-gradient(135deg, #ef4444, #f97316)',
        boxShadow: '0 0 20px rgba(239,68,68,0.25)',
        color: '#ffffff',
      },
      hoverShadow: '0 0 30px rgba(239,68,68,0.4)',
    },
    ghost: {
      style: {
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#e2e8f0',
      },
      hoverShadow: 'none',
    },
    outline: {
      style: {
        background: 'transparent',
        border: '1px solid rgba(0,212,255,0.4)',
        color: '#00d4ff',
      },
      hoverShadow: '0 0 15px rgba(0,212,255,0.15)',
    },
  };

  const sizes = {
    sm: 'px-4 py-2 text-xs rounded-lg gap-1.5',
    md: 'px-6 py-2.5 text-sm rounded-xl gap-2',
    lg: 'px-8 py-3.5 text-sm rounded-xl gap-2.5',
    xl: 'px-10 py-4 text-base rounded-2xl gap-3',
  };

  const v = variants[variant] || variants.primary;

  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${sizes[size]}
        font-semibold
        transition-all duration-300
        flex items-center justify-center
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      style={v.style}
      whileHover={!disabled ? { scale: 1.03, boxShadow: v.hoverShadow } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} />}
      {children}
    </motion.button>
  );
}
