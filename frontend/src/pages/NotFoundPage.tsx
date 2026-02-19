import { Link } from "react-router-dom";

export const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-3">
    <h1 className="font-display text-3xl text-medical-blue">Page not found</h1>
    <Link to="/dashboard" className="rounded-xl bg-medical-blue px-4 py-2 text-white">Back to dashboard</Link>
  </div>
);
