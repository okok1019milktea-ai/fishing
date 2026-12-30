import { useRef, useState } from 'react';

interface VirtualJoystickProps {
  onMove: (axisX: number) => void; // -1..1
}

export function VirtualJoystick({ onMove }: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knobX, setKnobX] = useState(0);
  const activeIdRef = useRef<number | null>(null);

  const updateFromClient = (clientX: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const maxR = rect.width * 0.34;
    const dx = Math.max(-maxR, Math.min(maxR, clientX - cx));
    setKnobX(dx);
    onMove(dx / maxR);
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        activeIdRef.current = e.pointerId;
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        updateFromClient(e.clientX);
      }}
      onPointerMove={(e) => {
        if (activeIdRef.current !== e.pointerId) return;
        updateFromClient(e.clientX);
      }}
      onPointerUp={(e) => {
        if (activeIdRef.current !== e.pointerId) return;
        activeIdRef.current = null;
        setKnobX(0);
        onMove(0);
      }}
      onPointerCancel={() => {
        activeIdRef.current = null;
        setKnobX(0);
        onMove(0);
      }}
      aria-label="Joystick di chuyển trái phải"
      className="relative w-24 h-12 rounded-none border border-[#E8B14C]/40 bg-[#081722]/75 backdrop-blur-sm flex items-center justify-center touch-none select-none shadow-lg"
    >
      <div className="absolute left-2.5 text-[11px] font-mono text-[#E8B14C]/70">‹</div>
      <div className="absolute right-2.5 text-[11px] font-mono text-[#E8B14C]/70">›</div>
      <div
        className="w-9 h-9 rounded-none bg-[#E8B14C]/90 border-2 border-[#FFF3D1] shadow transition-transform duration-75"
        style={{ transform: `translateX(${knobX}px)` }}
      />
    </div>
  );
}
