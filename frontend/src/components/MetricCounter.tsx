import { useEffect, useState } from "react";

export const MetricCounter = ({ value, decimals = 2 }: { value: number; decimals?: number }) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const startedAt = performance.now();
    const duration = 500;

    const tick = (time: number) => {
      const elapsed = time - startedAt;
      const progress = Math.min(elapsed / duration, 1);
      setDisplay(value * progress);
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  }, [value]);

  return <span>{display.toFixed(decimals)}</span>;
};
