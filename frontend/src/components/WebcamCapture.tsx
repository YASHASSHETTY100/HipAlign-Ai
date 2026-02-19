import { useEffect, useRef, useState } from "react";

export const WebcamCapture = ({ onCapture }: { onCapture: (file: File) => void }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const init = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setError("Unable to access camera.");
      }
    };

    void init();

    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const capture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) return;
      onCapture(new File([blob], `capture-${Date.now()}.png`, { type: "image/png" }));
    }, "image/png");
  };

  return (
    <div className="glass-card p-4">
      <video ref={videoRef} autoPlay playsInline muted className="h-56 w-full rounded-xl bg-black object-cover" />
      <canvas ref={canvasRef} className="hidden" />
      <button
        type="button"
        onClick={capture}
        className="mt-3 w-full rounded-xl bg-medical-teal px-4 py-2 font-medium text-white"
      >
        Capture Real-Time Image
      </button>
      {error ? <p className="mt-2 text-sm text-medical-fail">{error}</p> : null}
    </div>
  );
};
