import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/layout/Layout';
import LandingPage from './pages/LandingPage';
import LiveSimulation from './pages/LiveSimulation';
import AlgorithmsPage from './pages/AlgorithmsPage';
import PerformanceDashboard from './pages/PerformanceDashboard';
import SystemArchitecture from './pages/SystemArchitecture';
import AboutPage from './pages/AboutPage';

export default function App() {
  const location = useLocation();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/simulation" element={<LiveSimulation />} />
          <Route path="/algorithms" element={<AlgorithmsPage />} />
          <Route path="/dashboard" element={<PerformanceDashboard />} />
          <Route path="/architecture" element={<SystemArchitecture />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}
