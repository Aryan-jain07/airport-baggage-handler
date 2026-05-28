import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Plane,
  Play,
  Code2,
  BarChart3,
  Info,
  Workflow,
  Presentation,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import useTheme from '../../hooks/useTheme';

const navLinks = [
  { path: '/', label: 'Home', icon: Plane },
  { path: '/simulation', label: 'Simulation', icon: Play },
  { path: '/algorithms', label: 'Algorithms', icon: Code2 },
  { path: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { path: '/architecture', label: 'Architecture', icon: Workflow },
  { path: '/about', label: 'About', icon: Info },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark } = useTheme();
  const location = useLocation();

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 glass-nav"
      style={{ height: 64 }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-full">
        <div className="flex items-center justify-between h-full">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
            <motion.div
              className="text-2xl leading-none"
              whileHover={{ rotate: -15 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              ✈
            </motion.div>
            <span className={`text-base font-bold leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>
              <span className="gradient-text">AirFlow</span>{' '}
              <span className="font-light opacity-70">Optimizer</span>
            </span>
          </NavLink>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={`
                    relative px-3 py-2 rounded-lg text-xs font-medium
                    flex items-center gap-1.5 transition-colors duration-200
                    ${isActive
                      ? isDark ? 'text-[#00d4ff]' : 'text-blue-600'
                      : isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                    }
                  `}
                >
                  <Icon size={14} />
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full"
                      style={{
                        backgroundColor: '#00d4ff',
                        boxShadow: '0 0 10px rgba(0, 212, 255, 0.5)',
                      }}
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                </NavLink>
              );
            })}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            <motion.button
              className={`
                hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                border transition-colors cursor-pointer
                ${isDark
                  ? 'border-[#7c3aed]/40 text-[#7c3aed] hover:bg-[#7c3aed]/10'
                  : 'border-purple-400/40 text-purple-600 hover:bg-purple-50'
                }
              `}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Presentation size={14} />
              Present
            </motion.button>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg cursor-pointer"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <motion.div
        className={`md:hidden overflow-hidden ${isDark ? 'bg-[#0a0e1a]/95' : 'bg-white/95'} backdrop-blur-xl border-t ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}
        initial={false}
        animate={{ height: mobileOpen ? 'auto' : 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="px-4 py-3 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${isActive
                    ? isDark ? 'bg-[#00d4ff]/10 text-[#00d4ff]' : 'bg-blue-50 text-blue-600'
                    : isDark ? 'text-gray-400 hover:text-white hover:bg-white/[0.03]' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }
                `}
              >
                <Icon size={16} />
                {link.label}
              </NavLink>
            );
          })}
        </div>
      </motion.div>
    </nav>
  );
}
