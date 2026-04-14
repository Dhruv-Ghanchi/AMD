// components/ui/Button.jsx
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

/**
 * Primary and Secondary Button variants.
 * Matches DESIGN.md §5 Component Specifications exactly.
 */
export default function Button({
  children,
  variant = 'primary',
  disabled = false,
  loading  = false,
  fullWidth = false,
  type = 'button',
  onClick,
  className = '',
}) {
  const base = `
    inline-flex items-center justify-center gap-2
    font-bold text-base rounded-lg
    h-12 px-6
    transition-all duration-200
    disabled:opacity-50 disabled:cursor-not-allowed
    ${fullWidth ? 'w-full' : ''}
    ${className}
  `;

  const variants = {
    primary: `
      bg-gradient-to-r from-primary to-primary-container
      text-on-primary-fixed
      shadow-[0_0_30px_-10px_rgba(67,237,158,0.3)]
      hover:brightness-110
    `,
    secondary: `
      bg-transparent border border-outline-variant
      text-on-surface
      hover:bg-surface-container-high
    `,
    ghost: `
      bg-transparent
      text-on-surface-variant hover:text-on-surface
    `,
    danger: `
      bg-error/10 border border-error/30
      text-error
      hover:bg-error/20
    `,
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${base} ${variants[variant]}`}
      whileHover={!disabled && !loading ? { scale: 1.02 } : {}}
      whileTap={!disabled && !loading   ? { scale: 0.96 } : {}}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          Loading…
        </span>
      ) : children}
    </motion.button>
  );
}

Button.propTypes = {
  children:  PropTypes.node.isRequired,
  variant:   PropTypes.oneOf(['primary', 'secondary', 'ghost', 'danger']),
  disabled:  PropTypes.bool,
  loading:   PropTypes.bool,
  fullWidth: PropTypes.bool,
  type:      PropTypes.string,
  onClick:   PropTypes.func,
  className: PropTypes.string,
};
