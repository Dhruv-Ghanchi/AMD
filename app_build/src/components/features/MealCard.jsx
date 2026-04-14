// components/features/MealCard.jsx
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';
import { deleteMeal } from '@services/meals.js';
import useAppStore from '@store/useAppStore.js';
import toast from 'react-hot-toast';

/**
 * Displays a single meal log entry.
 * Swipe-to-delete via Framer Motion drag.
 * Layout: icon/thumbnail left | name+time center | macros right.
 */
export default function MealCard({ meal, index = 0 }) {
  const user = useAppStore(s => s.user);

  const timeLabel = meal.timestamp?.toDate
    ? new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit' }).format(meal.timestamp.toDate())
    : '—';

  async function handleDelete() {
    const { error } = await deleteMeal(user.uid, meal.id);
    if (error) toast.error('Failed to delete meal.');
    else toast.success('Meal removed.');
  }

  return (
    <motion.div
      className="relative overflow-hidden rounded-2xl"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.06 }}
    >
      {/* Delete background revealed on swipe */}
      <div className="absolute inset-y-0 right-0 flex items-center justify-center w-20 bg-error/20 rounded-2xl">
        <button onClick={handleDelete} className="flex flex-col items-center gap-1 text-error">
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>delete</span>
          <span className="text-[10px] font-bold">Remove</span>
        </button>
      </div>

      {/* Draggable meal row */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -80, right: 0 }}
        dragElastic={0.1}
        className="flex items-center justify-between p-4 bg-surface-container/30 hover:bg-surface-container/50 transition-colors group rounded-2xl"
      >
        {/* Left: icon */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 22, fontVariationSettings: "'FILL' 1" }}>
              restaurant
            </span>
          </div>
          {/* Center: name + time */}
          <div>
            <h4 className="font-bold text-on-surface text-sm">{meal.mealName || meal.rawInput}</h4>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {timeLabel} • {meal.nutrients?.calories ?? 0} kcal
            </p>
          </div>
        </div>

        {/* Right: macros */}
        <div className="hidden sm:flex flex-col items-end gap-0.5">
          <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">P / C / F</span>
          <span className="text-xs text-primary font-mono">
            {meal.nutrients?.protein ?? 0}g / {meal.nutrients?.carbs ?? 0}g / {meal.nutrients?.fat ?? 0}g
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

MealCard.propTypes = {
  meal:  PropTypes.shape({
    id:        PropTypes.string,
    mealName:  PropTypes.string,
    rawInput:  PropTypes.string,
    nutrients: PropTypes.shape({
      calories: PropTypes.number,
      protein:  PropTypes.number,
      carbs:    PropTypes.number,
      fat:      PropTypes.number,
    }),
    mood:      PropTypes.string,
    context:   PropTypes.arrayOf(PropTypes.string),
    timestamp: PropTypes.object,
  }).isRequired,
  index: PropTypes.number,
};
