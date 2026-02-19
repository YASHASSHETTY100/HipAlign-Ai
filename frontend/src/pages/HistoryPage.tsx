import { AppLayout } from "../components/AppLayout";
import { useHistory } from "../hooks/useAnalysis";

export const HistoryPage = () => {
  const historyQuery = useHistory();

  return (
    <AppLayout>
      <div className="glass-card overflow-hidden">
        <div className="border-b border-medical-blue/10 px-5 py-4">
          <h2 className="font-display text-lg font-bold text-medical-blue">Analysis History</h2>
        </div>
        {historyQuery.isLoading ? <p className="p-5">Loading history...</p> : null}
        {historyQuery.data ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-medical-blue/5 text-medical-ink/70">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Image</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Symmetry</th>
                  <th className="px-4 py-3">Coccyx cm</th>
                  <th className="px-4 py-3">Trochanter mm</th>
                  <th className="px-4 py-3">Overall</th>
                </tr>
              </thead>
              <tbody>
                {historyQuery.data.map((item) => (
                  <tr key={item.id} className="border-t border-medical-blue/10">
                    <td className="px-4 py-3">{new Date(item.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-3">{item.image.originalName}</td>
                    <td className="px-4 py-3">{item.image.patient?.fullName ?? "-"}</td>
                    <td className="px-4 py-3">{item.symmetry_score.toFixed(2)}</td>
                    <td className="px-4 py-3">{item.coccyx_distance_cm.toFixed(2)}</td>
                    <td className="px-4 py-3">{item.lesser_trochanter_mm.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs ${item.overall_pass ? "bg-medical-pass/20 text-green-700" : "bg-medical-fail/20 text-red-700"}`}>
                        {item.overall_pass ? "PASS" : "FAIL"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </AppLayout>
  );
};
