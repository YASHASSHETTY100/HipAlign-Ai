import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { UploadCloud } from "lucide-react";

const MAX_MB = 10;
const ACCEPTED = ["image/jpeg", "image/png"];

export const UploadDropzone = ({ onFile }: { onFile: (file: File) => void }) => {
  const reduced = useReducedMotion();
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateAndSelect = (file?: File) => {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setError("Only JPG and PNG files are accepted.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`File must be under ${MAX_MB} MB.`);
      return;
    }
    setError(null);
    onFile(file);
  };

  return (
    <motion.div
      whileHover={reduced ? undefined : { scale: 1.01 }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        validateAndSelect(e.dataTransfer.files?.[0]);
      }}
      onClick={() => fileInputRef.current?.click()}
      className={`glass-card cursor-pointer border-2 border-dashed p-6 text-center transition ${
        dragActive ? "border-medical-teal animate-pulse" : "border-medical-blue/30"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        className="hidden"
        onChange={(e) => validateAndSelect(e.target.files?.[0])}
      />
      <UploadCloud className="mx-auto mb-2 text-medical-blue" size={28} />
      <p className="font-semibold">Drag and drop hip X-ray image</p>
      <p className="text-sm text-medical-ink/65">or click to browse (JPG/PNG, max 10MB)</p>
      {error ? <p className="mt-2 text-sm text-medical-fail">{error}</p> : null}
    </motion.div>
  );
};
