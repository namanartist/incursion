import React, { useState } from 'react';
import { useIncursionStore } from '@/store/useIncursionStore';

interface HoloPanelProps {
  children: React.ReactNode;
  className?: string;
  accent?: string;
  disableTilt?: boolean;
  onClick?: () => void;
}

export function HoloPanel({
  children,
  className = '',
  accent,
  disableTilt = false,
  onClick,
}: HoloPanelProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);
  const theme = useIncursionStore((s) => s.theme);
  const glow = accent || (theme === 'doomsday' ? '#18ff82' : '#b89b5e');

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion || disableTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      gx: px * 100,
      gy: py * 100,
    });
  };

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      onClick={onClick}
      style={{
        transform: disableTilt
          ? undefined
          : `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        backgroundImage: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${glow}18, transparent 55%)`,
      }}
      className={`liquid-glass relative transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  );
}
