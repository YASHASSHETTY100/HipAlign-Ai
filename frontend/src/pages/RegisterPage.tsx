import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types";

export const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("TECHNICIAN");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <motion.form
        initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={reduced ? undefined : { opacity: 1, y: 0 }}
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            setLoading(true);
            setError(null);
            await register({ email, password, role });
            navigate("/dashboard", { replace: true });
          } catch (err) {
            setError(err instanceof Error ? err.message : "Registration failed");
          } finally {
            setLoading(false);
          }
        }}
        className="glass-card w-full max-w-md space-y-4 p-8"
      >
        <h1 className="font-display text-2xl font-bold text-medical-blue">Create account</h1>
        <input
          required
          type="email"
          className="w-full rounded-xl border border-medical-blue/20 bg-white/85 px-3 py-2"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          required
          type="password"
          minLength={8}
          className="w-full rounded-xl border border-medical-blue/20 bg-white/85 px-3 py-2"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="w-full rounded-xl border border-medical-blue/20 bg-white/85 px-3 py-2"
        >
          <option value="TECHNICIAN">Technician</option>
          <option value="RADIOLOGIST">Radiologist</option>
          <option value="ADMIN">Admin</option>
        </select>
        {error ? <p className="text-sm text-medical-fail">{error}</p> : null}
        <button disabled={loading} className="w-full rounded-xl bg-medical-blue py-2 font-semibold text-white">
          {loading ? "Creating account..." : "Create account"}
        </button>
        <p className="text-sm">
          Have an account? <Link to="/login" className="text-medical-teal">Sign in</Link>
        </p>
      </motion.form>
    </div>
  );
};
