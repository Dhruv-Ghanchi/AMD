// components/ui/ProgressRing.jsx
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

/**
 * SVG-based Progress Ring.
 * Replaces CSS radial-progress from stitch with an animatable SVG stroke.
 * Draws-in on mount per DESIGN.md §5.
 */
export default function ProgressRing({
  value       = 0,   // 0–100
  max         = 100,
  size        = 160,
  strokeWidth = 14,
  color       = '#43ed9e',
  trackColor  = '#1f1f25',
  label,
  sublabel,
}) {
  const radius      = (size - strokeWidth) / 2;
  const circ        = 2 * Math.PI * radius;
  const pct         = Math.min(Math.max(value / max, 0), 1);
  const offset      = circ * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-3">
      <div style={{ width: size, height: size }} className="relative">
        <svg width={size} height={size} className="-rotate-90">
          {/* Track */}
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <motion.circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
          />
        </svg>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label && (
            <span
              className="text-3xl font-black tracking-tighter leading-none"
              style={{ color }}
            >
              {label}
            </span>
          )}
          {sublabel && (
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mt-0.5">
              {sublabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

ProgressRing.propTypes = {
  value:       PropTypes.number,
  max:         PropTypes.number,
  size:        PropTypes.number,
  strokeWidth: PropTypes.number,
  color:       PropTypes.string,
  trackColor:  PropTypes.string,
  label:       PropTypes.string,
  sublabel:    PropTypes.string,
};
