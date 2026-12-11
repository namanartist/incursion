import React, { useRef, useState } from 'react';
import { soundEngine } from '@/audio/SoundEngine';
import { useIncursionStore } from '@/store/useIncursionStore';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  accentColor?: string;
}

export function MagneticButton({
  children,
  className = '',
  variant = 'primary',
  accentColor,
  onClick,
  ...props
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);
  const theme = useIncursionStore((s) => s.theme);

  const activeAccent = accentColor || (theme === 'doomsday' ? '#18ff82' : '#f59e0b');

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    setOffset({ x: dx, y: dy });
  };

  const baseStyles =
    variant === 'primary'
      ? 'text-[#050708] font-bold'
      : variant === 'secondary'
      ? 'bg-[#050708]/75 text-[#f1f5f9] border border-[#c7d0d9]/30 hover:border-[#18ff82]/70'
      : 'bg-transparent text-[#cbd5e1] border border-[#c7d0d9]/15 hover:text-[#f1f5f9]';

  return (
    <button
      ref={btnRef}
      onPointerMove={handleMove}
      onPointerEnter={e => {if(e.pointerType==='mouse')try{soundEngine.playNavTick();}catch{}}}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      onClick={(e) => {
        onClick?.(e);
        try { soundEngine.unlock(); soundEngine.playNavTick(); } catch {}
      }}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        backgroundColor: variant === 'primary' ? activeAccent : undefined,
        boxShadow:
          variant === 'primary' ? `0 0 28px ${activeAccent}45` : undefined,
      }}
      className={`group relative inline-flex items-center justify-center gap-2.5 px-6 py-3.5 font-hud text-xs tracking-[0.22em] uppercase transition-transform duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#18ff82] ${baseStyles} ${className}`}
      {...props}
    >
      <span className="pointer-events-none absolute left-0 top-0 h-2 w-2 border-l border-t border-current opacity-55" />
      <span className="pointer-events-none absolute bottom-0 right-0 h-2 w-2 border-b border-r border-current opacity-55" />
      {children}
    </button>
  );
}
