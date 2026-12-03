import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const NOISE_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export interface SpotlightGlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  surfaceColor?: string;
  borderColor?: string;
  spotlightColor?: string;
  mode?: 'light' | 'dark';
  enabled?: boolean;
  interactiveLift?: boolean;
  radius?: number;
}

export const SpotlightGlassCard: React.FC<SpotlightGlassCardProps> = ({
  children,
  className = '',
  style,
  surfaceColor = 'var(--surface-glass)',
  borderColor = 'var(--glass-border)',
  spotlightColor = 'var(--primary)',
  mode = 'light',
  enabled = true,
  interactiveLift = false,
  radius = 16,
  ...rest
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLSpanElement>(null);
  const edgeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const light = lightRef.current;
    const edge = edgeRef.current;
    if (!root || !light || !edge || !enabled) {
      if (light) light.style.opacity = '0';
      if (edge) edge.style.opacity = '0';
      return;
    }

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) return;

    const state = { x: 0, y: 0, presence: 0 };
    const pointer = { x: 0, y: 0, active: false };
    let raf = 0;
    let last = performance.now();
    let alive = true;
    const proximity = 72;
    const size = 230;

    const paint = () => {
      const fillIntensity = mode === 'dark' ? 0.17 : 0.11;
      const edgeIntensity = mode === 'dark' ? 0.62 : 0.52;
      light.style.background = `radial-gradient(circle ${size}px at ${state.x.toFixed(1)}px ${state.y.toFixed(1)}px, color-mix(in srgb, ${spotlightColor} 85%, transparent), transparent 72%)`;
      edge.style.background = `radial-gradient(circle ${(size * 0.65).toFixed(1)}px at ${state.x.toFixed(1)}px ${state.y.toFixed(1)}px, ${spotlightColor}, transparent 70%)`;
      light.style.opacity = String((state.presence * fillIntensity).toFixed(3));
      edge.style.opacity = String((state.presence * edgeIntensity).toFixed(3));
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const rect = root.getBoundingClientRect();
      let tx = state.x;
      let ty = state.y;
      let target = 0;

      if (pointer.active) {
        tx = pointer.x - rect.left;
        ty = pointer.y - rect.top;
        const gap = Math.hypot(
          Math.max(0, -tx, tx - rect.width),
          Math.max(0, -ty, ty - rect.height),
        );
        if (gap === 0) target = 1;
        else if (gap < proximity) target = Math.pow(1 - gap / proximity, 2);
      }

      if (state.presence < 0.02 && target > 0) {
        state.x = tx;
        state.y = ty;
      }
      const follow = 1 - Math.exp(-dt / 0.085);
      state.x += (tx - state.x) * follow;
      state.y += (ty - state.y) * follow;
      const fade = 1 - Math.exp(-dt / (target > state.presence ? 0.11 : 0.28));
      state.presence += (target - state.presence) * fade;
      if (Math.abs(target - state.presence) < 0.002) state.presence = target;

      paint();
      const moving = Math.abs(tx - state.x) > 0.2 || Math.abs(ty - state.y) > 0.2;
      if (moving || state.presence !== target) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      wake();
    };
    const onOut = (e: PointerEvent) => {
      if (e.relatedTarget) return;
      pointer.active = false;
      wake();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerout', onOut);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onOut);
    };
  }, [spotlightColor, mode, enabled]);

  return (
    <div
      ref={rootRef}
      className={`relative isolate overflow-hidden evo-glass-panel evo-morph ${
        interactiveLift ? 'hover:-translate-y-0.5' : ''
      } ${className}`}
      style={{
        backgroundColor: surfaceColor,
        borderRadius: `${radius}px`,
        borderColor: 'transparent',
        ...style,
      }}
      {...rest}
    >
      <span
        ref={lightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-0"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[length:160px_160px] mix-blend-overlay"
        style={{ backgroundImage: NOISE_SVG, opacity: mode === 'dark' ? 0.04 : 0.025 }}
      />
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] p-px [-webkit-mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] [-webkit-mask-composite:xor] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]"
        style={{ background: borderColor }}
      />
      <span
        ref={edgeRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] p-px opacity-0 [-webkit-mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] [-webkit-mask-composite:xor] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]"
      />
    </div>
  );
};

export interface SlidingTabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function SlidingTabs<T extends string>({
  items,
  value,
  onChange,
  className = '',
}: {
  items: Array<SlidingTabItem<T>>;
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  const pillRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mountedRef = useRef(false);

  const syncPill = (animate: boolean) => {
    const pill = pillRef.current;
    const activeBtn = btnRefs.current[value];
    if (!pill || !activeBtn) return;

    if (!animate) {
      const prev = pill.style.transition;
      pill.style.transition = 'none';
      pill.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
      pill.style.width = `${activeBtn.offsetWidth}px`;
      void pill.offsetWidth;
      pill.style.transition = prev;
    } else {
      pill.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
      pill.style.width = `${activeBtn.offsetWidth}px`;
    }
  };

  useLayoutEffect(() => {
    syncPill(mountedRef.current);
    mountedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, items.length]);

  useEffect(() => {
    const onResize = () => syncPill(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div
      className={`t-tabs border border-border bg-muted/60 ${className}`}
      role="tablist"
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className="t-tabs-pill bg-card shadow-xs"
      />
      {items.map((item) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(item.id)}
            className={`t-tab-btn px-3 py-1.5 text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 ${
              selected ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span className="text-[10px] opacity-70 tabular-nums-ui">{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export const AnimatedCounter: React.FC<{
  value: number;
  formatter?: (n: number) => string;
  className?: string;
}> = ({ value, formatter = (n) => String(Math.round(n)), className = '' }) => {
  const [display, setDisplay] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const startVal = fromRef.current;
    const endVal = value;
    if (startVal === endVal) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) {
      fromRef.current = endVal;
      setDisplay(endVal);
      return;
    }

    const duration = 380;
    const startTime = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + (endVal - startVal) * eased);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        fromRef.current = endVal;
        setDisplay(endVal);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <span className={`tabular-nums-ui ${className}`}>{formatter(display)}</span>;
};

export const SuccessCheckIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 15,
  color = 'currentColor',
}) => (
  <span className="t-success-check" aria-hidden="true">
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <path
        d="M4.2 10.6L8.1 14.5L15.8 6.2"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

export const SpringToggle: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex items-center h-6 w-11 rounded-full p-0.5 cursor-pointer evo-morph ${
      checked ? 'bg-primary' : 'bg-border'
    }`}
  >
    <span
      className="t-toggle-thumb block h-5 w-5 rounded-full bg-white shadow-sm"
      style={{ transform: checked ? 'translateX(20px)' : 'translateX(0px)' }}
    />
  </button>
);
