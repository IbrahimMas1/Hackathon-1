import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import AppShell from "./components/AppShell";
import Landing from "./pages/Landing";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import Timeline from "./pages/Timeline";
import Reminders from "./pages/Reminders";  

function Placeholder({ title }: { title: string }) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-10 text-center shadow-sm">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <p className="mt-2 text-neutral-500">Coming soon.</p>
    </div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22 }}
        >
          <Routes location={location}>
            <Route path="/" element={<Landing />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/reminders" element={<Reminders />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
