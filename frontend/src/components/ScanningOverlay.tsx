export const ScanningOverlay = () => {
  return (
    <div className="absolute inset-0 z-20 overflow-hidden rounded-xl bg-medical-ink/35">
      <div className="absolute inset-x-0 top-0 h-14 animate-[scan_1.4s_ease-in-out_infinite] bg-gradient-to-b from-teal-300/50 to-transparent" />
      <style>{`@keyframes scan { 0% { transform: translateY(-40px);} 100% { transform: translateY(520px);} }`}</style>
      <p className="absolute bottom-4 left-4 rounded-md bg-white/80 px-3 py-1 text-sm font-medium text-medical-blue">
        AI positioning analysis running...
      </p>
    </div>
  );
};
