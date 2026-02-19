import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AppLayout } from "../components/AppLayout";
import { UploadDropzone } from "../components/UploadDropzone";
import { WebcamCapture } from "../components/WebcamCapture";
import { AnalysisCanvas } from "../components/AnalysisCanvas";
import { MetricCounter } from "../components/MetricCounter";
import { ScanningOverlay } from "../components/ScanningOverlay";
import { useAnalyzeImage } from "../hooks/useAnalysis";
import { FadeSlide } from "../components/animations/MotionPrimitives";

export const DashboardPage = () => {
  const reduced = useReducedMotion();
  const analyzeMutation = useAnalyzeImage();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [exportHandler, setExportHandler] = useState<() => void>(() => () => {});
  const [patientId, setPatientId] = useState("");
  const [fullName, setFullName] = useState("");

  const previewUrl = useMemo(() => (selectedFile ? URL.createObjectURL(selectedFile) : null), [selectedFile]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <AppLayout>
      <div className="grid gap-5 lg:grid-cols-3">
        <FadeSlide>
          <div className="space-y-4 lg:col-span-1">
            <UploadDropzone onFile={setSelectedFile} />
            <WebcamCapture onCapture={setSelectedFile} />
            <div className="glass-card space-y-3 p-4">
              <h3 className="font-semibold text-medical-blue">Patient Context</h3>
              <input
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                placeholder="Patient ID"
                className="w-full rounded-xl border border-medical-blue/20 bg-white/80 px-3 py-2"
              />
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-xl border border-medical-blue/20 bg-white/80 px-3 py-2"
              />
              <motion.button
                whileHover={reduced ? undefined : { scale: 1.03 }}
                type="button"
                disabled={!selectedFile || analyzeMutation.isPending}
                onClick={() => {
                  if (!selectedFile) return;
                  analyzeMutation.mutate({
                    image: selectedFile,
                    patientId: patientId || undefined,
                    fullName: fullName || undefined,
                  });
                }}
                className="w-full rounded-xl bg-medical-blue py-2 font-semibold text-white disabled:opacity-50"
              >
                {analyzeMutation.isPending ? "Analyzing..." : "Run AI Position Validation"}
              </motion.button>
            </div>
          </div>
        </FadeSlide>

        <div className="space-y-4 lg:col-span-2">
          {previewUrl ? (
            <div className="glass-card relative overflow-hidden rounded-2xl p-4">
              <img src={previewUrl} alt="Preview" className="max-h-[420px] w-full rounded-xl object-contain" />
              {analyzeMutation.isPending ? <ScanningOverlay /> : null}
            </div>
          ) : (
            <div className="glass-card p-10 text-center text-medical-ink/60">Upload or capture an image to begin.</div>
          )}

          {analyzeMutation.data ? (
            <FadeSlide>
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAnnotations((v) => !v)}
                    className="rounded-xl bg-white px-3 py-2 text-sm text-medical-blue"
                  >
                    {showAnnotations ? "Hide" : "Show"} Annotations
                  </button>
                  <button
                    type="button"
                    onClick={() => exportHandler()}
                    className="rounded-xl bg-medical-teal px-3 py-2 text-sm text-white"
                  >
                    Download Annotated Image
                  </button>
                </div>

                <AnalysisCanvas
                  imageUrl={previewUrl ?? ""}
                  result={analyzeMutation.data.result}
                  showAnnotations={showAnnotations}
                  onExportReady={setExportHandler}
                />

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="glass-card p-4">
                    <p className="text-xs uppercase text-medical-ink/65">Symmetry score</p>
                    <p className="text-xl font-bold text-medical-blue"><MetricCounter value={analyzeMutation.data.result.symmetry_score} /></p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-xs uppercase text-medical-ink/65">Coccyx distance (cm)</p>
                    <p className="text-xl font-bold text-medical-blue"><MetricCounter value={analyzeMutation.data.result.coccyx_distance_cm} /></p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-xs uppercase text-medical-ink/65">Lesser trochanter (mm)</p>
                    <p className="text-xl font-bold text-medical-blue"><MetricCounter value={analyzeMutation.data.result.lesser_trochanter_mm} /></p>
                  </div>
                  <div className="glass-card p-4">
                    <p className="text-xs uppercase text-medical-ink/65">Confidence</p>
                    <p className="text-xl font-bold text-medical-blue"><MetricCounter value={analyzeMutation.data.result.confidence * 100} />%</p>
                  </div>
                </div>
              </div>
            </FadeSlide>
          ) : null}
        </div>
      </div>
    </AppLayout>
  );
};
