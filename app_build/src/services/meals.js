// services/meals.js — All Firestore meal CRUD operations
import {
  collection, doc, onSnapshot, query, where,
  orderBy, limit, deleteDoc, getDocs, Timestamp,
} from 'firebase/firestore';
import { db } from './firebase.js';

/**
 * Subscribe to real-time today's meal logs for a user.
 * Called by the Dashboard to update macro rings live.
 * @returns {function} unsubscribe
 */
export function subscribeToTodayMeals(userId, callback) {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const q = query(
    collection(db, 'users', userId, 'meals'),
    where('timestamp', '>=', Timestamp.fromDate(todayStart)),
    orderBy('timestamp', 'desc')
  );

  return onSnapshot(
    q,
    (snap) => {
      const meals = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      callback({ meals, error: null });
    },
    (err) => callback({ meals: [], error: err.message })
  );
}

/**
 * Fetch last N meal log entries (non-realtime, for history view).
 * @returns {{ meals, error }}
 */
export async function getRecentMeals(userId, count = 10) {
  try {
    const q = query(
      collection(db, 'users', userId, 'meals'),
      orderBy('timestamp', 'desc'),
      limit(count)
    );
    const snap = await getDocs(q);
    const meals = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return { meals, error: null };
  } catch (err) {
    return { meals: [], error: err.message };
  }
}

/**
 * Delete a meal log entry by ID.
 * @returns {{ error }}
 */
export async function deleteMeal(userId, mealId) {
  try {
    await deleteDoc(doc(db, 'users', userId, 'meals', mealId));
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
}

/**
 * Compute daily macro totals from an array of meal objects.
 * DETERMINISTIC — pure client-side calculation. No network calls.
 * @param {Array} meals
 * @returns {{ calories, protein, carbs, fat }}
 */
export function computeDailyMacros(meals) {
  return meals.reduce(
    (totals, meal) => ({
      calories: totals.calories + (meal.nutrients?.calories || 0),
      protein:  totals.protein  + (meal.nutrients?.protein  || 0),
      carbs:    totals.carbs    + (meal.nutrients?.carbs    || 0),
      fat:      totals.fat      + (meal.nutrients?.fat      || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}
