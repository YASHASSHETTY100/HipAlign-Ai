import { useEffect, useMemo, useRef, useState } from "react";
import type { AnalysisResult } from "../types";

interface Props {
  imageUrl: string;
  result: AnalysisResult;
  showAnnotations: boolean;
  onExportReady: (handler: () => void) => void;
}

const drawAnnotations = (
  ctx: CanvasRenderingContext2D,
  data: AnalysisResult,
  drawProgress: number,
  showAnnotations: boolean,
) => {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (!showAnnotations) return;

  for (const region of data.highlight_regions) {
    ctx.fillStyle = region.severity === "high" ? "rgba(233,106,106,0.28)" : "rgba(233,106,106,0.18)";
    ctx.strokeStyle = "rgba(233,106,106,0.8)";
    ctx.lineWidth = 2;
    ctx.fillRect(region.x, region.y, region.width, region.height);
    ctx.strokeRect(region.x, region.y, region.width, region.height);
  }

  for (const [index, line] of data.measurement_lines.entries()) {
    const lineProgress = Math.min(Math.max(drawProgress - index * 0.18, 0) / 0.82, 1);
    const dx = (line.x2 - line.x1) * lineProgress;
    const dy = (line.y2 - line.y1) * lineProgress;

    ctx.strokeStyle = "#0B5C9E";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(line.x1, line.y1);
    ctx.lineTo(line.x1 + dx, line.y1 + dy);
    ctx.stroke();

    if (lineProgress > 0.99) {
      ctx.fillStyle = "#11324D";
      ctx.font = "14px Manrope";
      ctx.fillText(line.label, line.x2 + 8, line.y2 - 8);
    }
  }

  for (const lm of data.landmarks) {
    const radius = 4 + drawProgress * 3;
    ctx.beginPath();
    ctx.arc(lm.x, lm.y, radius, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,166,166,0.95)";
    ctx.fill();

    ctx.fillStyle = "#0B5C9E";
    ctx.font = "12px Manrope";
    ctx.fillText(lm.label, lm.x + 8, lm.y - 8);
  }
};

const scaleResult = (source: AnalysisResult, xScale: number, yScale: number): AnalysisResult => ({
  ...source,
  landmarks: source.landmarks.map((lm) => ({ ...lm, x: lm.x * xScale, y: lm.y * yScale })),
  measurement_lines: source.measurement_lines.map((line) => ({
    ...line,
    x1: line.x1 * xScale,
    y1: line.y1 * yScale,
    x2: line.x2 * xScale,
    y2: line.y2 * yScale,
  })),
  highlight_regions: source.highlight_regions.map((r) => ({
    ...r,
    x: r.x * xScale,
    y: r.y * yScale,
    width: r.width * xScale,
    height: r.height * yScale,
  })),
});

export const AnalysisCanvas = ({ imageUrl, result, showAnnotations, onExportReady }: Props) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const [imageReady, setImageReady] = useState(false);

  const borderClass = result.overall_pass
    ? "border-medical-pass shadow-[0_0_30px_rgba(86,200,154,0.35)]"
    : "border-medical-fail animate-pulseBorder";

  useEffect(() => {
    setImageReady(false);
  }, [imageUrl]);

  useEffect(() => {
    setProgress(0);
    let raf = 0;
    const startedAt = performance.now();

    const animate = (time: number) => {
      const p = Math.min((time - startedAt) / 900, 1);
      setProgress(p);
      if (p < 1) raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [result]);

  useEffect(() => {
    const imageEl = imageRef.current;
    const canvas = canvasRef.current;
    if (!imageEl || !canvas || !imageEl.naturalWidth || !imageEl.naturalHeight) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = imageEl.clientWidth;
    canvas.height = imageEl.clientHeight;

    const scaled = scaleResult(result, canvas.width / imageEl.naturalWidth, canvas.height / imageEl.naturalHeight);
    drawAnnotations(ctx, scaled, progress, showAnnotations);
  }, [imageReady, progress, result, showAnnotations]);

  useEffect(() => {
    onExportReady(() => {
      const imageEl = imageRef.current;
      if (!imageEl) return;

      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = imageEl.naturalWidth;
      exportCanvas.height = imageEl.naturalHeight;

      const exportCtx = exportCanvas.getContext("2d");
      if (!exportCtx) return;

      exportCtx.drawImage(imageEl, 0, 0, exportCanvas.width, exportCanvas.height);
      drawAnnotations(exportCtx, result, 1, true);

      const anchor = document.createElement("a");
      anchor.href = exportCanvas.toDataURL("image/png");
      anchor.download = "hipalign-annotated.png";
      anchor.click();
    });
  }, [onExportReady, result]);

  const statusText = useMemo(() => (result.overall_pass ? "Position PASS" : "Position FAIL"), [result.overall_pass]);

  return (
    <div className={`glass-card border-2 p-3 ${borderClass}`}>
      <div className="relative overflow-hidden rounded-xl">
        <img
          ref={imageRef}
          src={imageUrl}
          alt="Analyzed X-ray"
          onLoad={() => setImageReady(true)}
          className="w-full"
        />
        <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>
      <p className={`mt-2 text-sm font-semibold ${result.overall_pass ? "text-medical-pass" : "text-medical-fail"}`}>{statusText}</p>
    </div>
  );
};
