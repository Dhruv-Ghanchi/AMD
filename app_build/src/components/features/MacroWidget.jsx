// components/features/MacroWidget.jsx
import ProgressRing from '@components/ui/ProgressRing.jsx';
import PropTypes from 'prop-types';

const MACRO_CONFIG = [
  { key: 'protein', label: 'Protein', color: '#43ed9e', goalKey: 'targetProtein', unit: 'g' },
  { key: 'carbs',   label: 'Carbs',   color: '#d2bbff', goalKey: 'targetCarbs',   unit: 'g' },
  { key: 'fat',     label: 'Fats',    color: '#31e193', goalKey: 'targetFat',     unit: 'g' },
];

/**
 * Renders three macro progress rings side-by-side.
 * Used in the Home dashboard's hero section.
 */
export default function MacroWidget({ macros, goals }) {
  const defaultGoals = {
    targetProtein: goals?.targetProtein || 150,
    targetCarbs:   goals?.targetCarbs   || 220,
    targetFat:     goals?.targetFat     || 70,
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-around gap-8 w-full">
      {MACRO_CONFIG.map(macro => {
        const current = macros?.[macro.key] || 0;
        const goal    = defaultGoals[macro.goalKey] || 100;
        return (
          <div key={macro.key} className="flex flex-col items-center gap-3">
            <ProgressRing
              value={current}
              max={goal}
              color={macro.color}
              label={`${current}${macro.unit}`}
              sublabel={macro.label}
              size={160}
              strokeWidth={14}
            />
            <p className="text-xs text-on-surface-variant/60 font-medium">
              Goal: {goal}{macro.unit}
            </p>
          </div>
        );
      })}
    </div>
  );
}

MacroWidget.propTypes = {
  macros: PropTypes.shape({
    calories: PropTypes.number,
    protein:  PropTypes.number,
    carbs:    PropTypes.number,
    fat:      PropTypes.number,
  }),
  goals: PropTypes.shape({
    targetCalories: PropTypes.number,
    targetProtein:  PropTypes.number,
    targetCarbs:    PropTypes.number,
    targetFat:      PropTypes.number,
  }),
};
