import { motion, useReducedMotion } from "framer-motion";
import { LogOut, Activity } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="glass-card mb-6 flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-medical-blue/10 p-2 text-medical-blue">
            <Activity size={22} />
          </span>
          <div>
            <h1 className="font-display text-xl font-bold">HipAlign AI</h1>
            <p className="text-sm text-medical-ink/70">AI Assisted Hip X-Ray Position Validation</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="rounded-full bg-white/70 px-3 py-1 text-medical-blue">{user?.role}</span>
          <Link to="/dashboard" className="text-medical-blue hover:text-medical-teal">Dashboard</Link>
          <Link to="/history" className="text-medical-blue hover:text-medical-teal">History</Link>
          <motion.button
            whileHover={reduced ? undefined : { scale: 1.03 }}
            type="button"
            onClick={async () => {
              await logout();
              navigate("/login", { replace: true });
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-medical-ink px-3 py-2 text-white"
          >
            <LogOut size={16} /> Logout
          </motion.button>
        </div>
      </header>
      {children}
    </div>
  );
};
