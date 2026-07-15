"use client";

import { motion } from "framer-motion";

const R = 54;
const CIRC = 2 * Math.PI * R;

function scoreColor(score: number) {
  if (score < 4) return "var(--destructive)";
  if (score < 7) return "var(--warning)";
  return "var(--success)";
}

/** Animated circular score gauge (0–10). */
export function ScoreRing({ score }: { score: number }) {
  const fraction = Math.max(0, Math.min(1, score / 10));

  return (
    <div className="relative size-36">
      <svg viewBox="0 0 128 128" className="size-full -rotate-90">
        <circle
          cx="64"
          cy="64"
          r={R}
          fill="none"
          stroke="var(--secondary)"
          strokeWidth="9"
        />
        <motion.circle
          cx="64"
          cy="64"
          r={R}
          fill="none"
          stroke={scoreColor(score)}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          initial={{ strokeDashoffset: CIRC }}
          animate={{ strokeDashoffset: CIRC * (1 - fraction) }}
          transition={{ duration: 1.1, ease: [0.34, 0.8, 0.4, 1], delay: 0.15 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="text-4xl font-semibold tracking-tight tabular-nums"
        >
          {score.toFixed(1)}
        </motion.span>
        <span className="text-xs text-muted-foreground">out of 10</span>
      </div>
    </div>
  );
}
