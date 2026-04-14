// components/ui/GlassCard.jsx
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

/**
 * Reusable glass morphism card.
 * Applies the exact glass/ghost-border spec from DESIGN.md §5.
 */
export default function GlassCard({
  children,
  className = '',
  hoverable = false,
  onClick,
  animate   = true,
}) {
  const base = `glass-card rounded-4xl p-5 ${className}`;

  if (!animate) {
    return (
      <div className={base} onClick={onClick} role={onClick ? 'button' : undefined}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={base}
      onClick={onClick}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      whileHover={hoverable ? { y: -4, boxShadow: '0 12px 40px rgba(67, 237, 158, 0.1)' } : {}}
    >
      {children}
    </motion.div>
  );
}

GlassCard.propTypes = {
  children:  PropTypes.node.isRequired,
  className: PropTypes.string,
  hoverable: PropTypes.bool,
  onClick:   PropTypes.func,
  animate:   PropTypes.bool,
};
