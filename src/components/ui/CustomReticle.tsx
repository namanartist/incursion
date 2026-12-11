import { useEffect, useState } from 'react';
import { useIncursionStore } from '@/store/useIncursionStore';

export function CustomReticle() {
  const [pos, setPos] = useState({ x: -100, y: -100, active: false });
  const reducedMotion = useIncursionStore((s) => s.reducedMotion);
  const theme = useIncursionStore((s) => s.theme);

  useEffect(() => {
    if (reducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

    const onMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(target?.closest('button, a, input, select, textarea'));
      setPos({ x: e.clientX, y: e.clientY, active: interactive });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  if (reducedMotion || pos.x < 0) return null;
  const color = theme === 'doomsday' ? '#18ff82' : '#f59e0b';

  return (
    <div
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden md:block transition-transform duration-75"
      style={{
        transform: `translate3d(${pos.x - (pos.active ? 18 : 11)}px, ${pos.y - (pos.active ? 18 : 11)}px, 0)`,
      }}
    >
      <div
        className="rounded-full border transition-all duration-150"
        style={{
          width: pos.active ? 36 : 22,
          height: pos.active ? 36 : 22,
          borderColor: `${color}99`,
          boxShadow: pos.active ? `0 0 18px ${color}66` : 'none',
        }}
      />
    </div>
  );
}
