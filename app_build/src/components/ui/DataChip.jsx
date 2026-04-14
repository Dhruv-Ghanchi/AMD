// components/ui/DataChip.jsx
import PropTypes from 'prop-types';

/**
 * Mood/Context tag chip with active/inactive states.
 * Matches the "Biological Context" tag style from log_meal_input stitch.
 */
export default function DataChip({
  label,
  icon,
  active    = false,
  color     = 'primary',
  onClick,
  disabled  = false,
}) {
  const colorMap = {
    primary:   { active: 'border-primary bg-primary/10 text-primary',     inactive: 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:border-on-surface-variant' },
    secondary: { active: 'border-secondary bg-secondary/10 text-secondary', inactive: 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:border-on-surface-variant' },
    tertiary:  { active: 'border-tertiary bg-tertiary/10 text-tertiary',    inactive: 'border-outline-variant bg-surface-container-low text-on-surface-variant' },
  };

  const styles = colorMap[color] || colorMap.primary;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`
        inline-flex items-center gap-1.5
        px-3 py-1.5 rounded-full
        text-xs font-medium border
        transition-all duration-200
        disabled:opacity-40 disabled:cursor-not-allowed
        ${active ? styles.active : styles.inactive}
      `}
    >
      {icon && (
        <span
          className="material-symbols-outlined"
          style={{ fontSize: 16, fontVariationSettings: "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24" }}
        >
          {icon}
        </span>
      )}
      {label}
    </button>
  );
}

DataChip.propTypes = {
  label:    PropTypes.string.isRequired,
  icon:     PropTypes.string,
  active:   PropTypes.bool,
  color:    PropTypes.oneOf(['primary', 'secondary', 'tertiary']),
  onClick:  PropTypes.func,
  disabled: PropTypes.bool,
};
