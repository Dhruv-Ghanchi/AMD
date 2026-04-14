// services/streaks.js — Streak calculation (DETERMINISTIC, pure JS)
// No AI. No network. Pure computation on meal timestamp arrays.

/**
 * Compute the current logging streak in days.
 * A "streak day" = at least 1 meal logged on that calendar day.
 * @param {Array} meals — array of meal objects with a `timestamp` field (Firestore Timestamp or Date)
 * @returns {number} streak count
 */
export function computeStreak(meals) {
  if (!meals || meals.length === 0) return 0;

  // Convert Firestore Timestamps to Date objects and extract unique date strings
  const dateSets = new Set(
    meals.map(m => {
      const d = m.timestamp?.toDate ? m.timestamp.toDate() : new Date(m.timestamp);
      return d.toISOString().split('T')[0]; // 'YYYY-MM-DD'
    })
  );

  // Build a sorted descending array of logged date strings
  const sortedDates = Array.from(dateSets).sort((a, b) => (a > b ? -1 : 1));

  // Check if today OR yesterday is in the set (allow grace period for current day)
  const today     = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  if (!dateSets.has(today) && !dateSets.has(yesterday)) return 0;

  let streak = 0;
  let current = dateSets.has(today) ? new Date(today) : new Date(yesterday);

  while (true) {
    const dateStr = current.toISOString().split('T')[0];
    if (dateSets.has(dateStr)) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Check if a streak milestone was just hit.
 * Milestones: 3, 7, 14, 21, 30 days.
 * @param {number} streak
 * @returns {boolean}
 */
export function isStreakMilestone(streak) {
  return [3, 7, 14, 21, 30].includes(streak);
}
