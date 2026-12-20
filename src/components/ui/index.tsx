"use client";
import { motion, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// ── Card ──────────────────────────────────────────────────────────────────
// No hooks → conditional return is safe
export function Card({
  children, className, hover, animate, delay = 0, onClick, style,
}: {
  style?: React.CSSProperties;
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  animate?: boolean;
  delay?: number;
  onClick?: () => void;
}) {
  const base = cn("card p-5", hover && "card-interactive card-glow", className);
  if (animate) {
    return (
      <motion.div
        className={base}
        style={style}
        onClick={onClick}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    );
  }
  return <div className={base} style={style} onClick={onClick}>{children}</div>;
}

// ── Reveal ────────────────────────────────────────────────────────────────
// Hooks called unconditionally — no early return before hooks
export function Reveal({
  children, delay = 0, dir = "up", className,
}: {
  children: React.ReactNode;
  delay?: number;
  dir?: "up" | "down" | "left" | "right" | "none";
  className?: string;
}) {
  const ref  = useRef(null);
  const seen = useInView(ref, { once: true, margin: "-30px" });
  const DIRS = {
    up:    { y: 20, x: 0  },
    down:  { y: -20, x: 0 },
    left:  { x: -20, y: 0 },
    right: { x: 20, y: 0  },
    none:  { x: 0, y: 0   },
  };
  const init = DIRS[dir];

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, ...init }}
      animate={seen ? { opacity: 1, x: 0, y: 0 } : {}}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ── StaggerList / StaggerItem ─────────────────────────────────────────────
// No hooks → safe
export function StaggerList({
  children, className,
}: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{ show: { transition: { staggerChildren: 0.07 } } }}
      initial="hidden"
      animate="show"
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children, className,
}: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 14 },
        show:   { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
      }}
    >
      {children}
    </motion.div>
  );
}

// ── AnimatedCounter ───────────────────────────────────────────────────────
export function AnimatedCounter({
  target, suffix = "", prefix = "",
}: { target: number; suffix?: string; prefix?: string }) {
  const ref  = useRef(null);
  const seen = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!seen) return;
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const pct = Math.min((ts - start) / 1200, 1);
      setVal(Math.floor(pct * target));
      if (pct < 1) requestAnimationFrame(step);
      else setVal(target);
    };
    requestAnimationFrame(step);
  }, [seen, target]);

  return <span ref={ref}>{prefix}{val.toLocaleString("en-IN")}{suffix}</span>;
}

// ── HealthRing ────────────────────────────────────────────────────────────
export function HealthRing({
  value, size = 100, label, strokeWidth = 8,
}: { value: number; size?: number; label?: string; strokeWidth?: number }) {
  const ref   = useRef(null);
  const seen  = useInView(ref, { once: true });
  const r     = (size - strokeWidth) / 2;
  const circ  = 2 * Math.PI * r;
  const off   = circ - (value / 100) * circ;
  const color = value >= 75 ? "#22c55e" : value >= 50 ? "#f59e0b" : value >= 30 ? "#f97316" : "#ef4444";

  return (
    <div ref={ref} className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={strokeWidth} />
          <motion.circle
            cx={size / 2} cy={size / 2} r={r} fill="none"
            stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={seen ? { strokeDashoffset: off } : {}}
            transition={{ duration: 1.3, ease: "easeOut" }}
          />
        </svg>
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ paddingTop: 2 }}
        >
          <motion.span
            className="font-bold"
            style={{ color, fontSize: size * 0.22 }}
            initial={{ opacity: 0 }}
            animate={seen ? { opacity: 1 } : {}}
            transition={{ delay: 0.5 }}
          >
            {value}
          </motion.span>
        </div>
      </div>
      {label && (
        <span className="text-xs text-center" style={{ color: "var(--muted)" }}>{label}</span>
      )}
    </div>
  );
}

// ── ProgressBar ───────────────────────────────────────────────────────────
export function ProgressBar({
  value, color = "var(--primary)", label,
}: { value: number; color?: string; label?: string }) {
  const ref  = useRef(null);
  const seen = useInView(ref, { once: true });

  return (
    <div ref={ref}>
      {label && (
        <div className="flex justify-between text-xs mb-1">
          <span style={{ color: "var(--muted)" }}>{label}</span>
          <span className="font-semibold">{value}%</span>
        </div>
      )}
      <div className="progress-bar">
        <motion.div
          className="progress-fill"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={seen ? { width: `${value}%` } : {}}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
      </div>
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────────────────
export function StatCard({
  icon, label, value, suffix, color, trend, delay = 0,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  suffix?: string;
  color: string;
  trend?: number;
  delay?: number;
}) {
  return (
    <Card animate hover delay={delay} className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}18`, color }}
        >
          {icon}
        </div>
        {trend !== undefined && (
          <span className={`badge ${trend >= 0 ? "badge-green" : "badge-red"}`}>
            {trend >= 0 ? "+" : ""}{trend}%
          </span>
        )}
      </div>
      <div>
        <div className="text-2xl font-bold">
          <AnimatedCounter target={value} suffix={suffix ?? ""} />
        </div>
        <p className="text-sm mt-0.5" style={{ color: "var(--muted)" }}>{label}</p>
      </div>
    </Card>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────
// No hooks → safe
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} />;
}
