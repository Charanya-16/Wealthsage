import { useEffect, useRef, useState } from 'react';

export default function CountUp({ end = 0, start = 0, duration = 1000, prefix = '', suffix = '', decimals = 0, className = '' }) {
  const [value, setValue] = useState(start);
  const startTimeRef = useRef(null);

  useEffect(() => {
    let rafId;
    const animate = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      const current = start + (end - start) * progress;
      const factor = Math.pow(10, decimals);
      setValue(Math.round(current * factor) / factor);
      if (progress < 1) rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [end, start, duration, decimals]);

  return (
    <span className={className}>
      {prefix}{value.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}
    </span>
  );
}

