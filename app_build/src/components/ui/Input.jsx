// components/ui/Input.jsx
import PropTypes from 'prop-types';

/**
 * Glass-style input field matching DESIGN.md §5 Input Field spec.
 * States: default, focus (primary glow), error, success.
 */
export default function Input({
  id,
  label,
  type        = 'text',
  placeholder = '',
  value,
  onChange,
  error       = '',
  success     = false,
  disabled    = false,
  className   = '',
  icon,
  rightElement,
}) {
  const borderClass = error
    ? 'border-error/70 focus-within:border-error'
    : success
    ? 'border-primary/70 focus-within:border-primary'
    : 'border-outline-variant/30 focus-within:border-primary';

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-bold uppercase tracking-widest text-on-surface-variant"
        >
          {label}
        </label>
      )}

      <div
        className={`
          flex items-center gap-3 h-13 px-4
          bg-surface-container-low rounded-lg
          border transition-all duration-200
          ${borderClass}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        {icon && (
          <span className="material-symbols-outlined text-on-surface-variant text-xl flex-shrink-0">
            {icon}
          </span>
        )}

        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className="
            flex-1 bg-transparent border-none outline-none
            text-base text-on-surface
            placeholder:text-on-surface-variant/50
            disabled:cursor-not-allowed
          "
        />

        {rightElement && <div className="flex-shrink-0">{rightElement}</div>}
      </div>

      {error && (
        <p className="text-xs text-error">{error}</p>
      )}
    </div>
  );
}

Input.propTypes = {
  id:           PropTypes.string.isRequired,
  label:        PropTypes.string,
  type:         PropTypes.string,
  placeholder:  PropTypes.string,
  value:        PropTypes.string,
  onChange:     PropTypes.func,
  error:        PropTypes.string,
  success:      PropTypes.bool,
  disabled:     PropTypes.bool,
  className:    PropTypes.string,
  icon:         PropTypes.string,
  rightElement: PropTypes.node,
};
