// services/auth.js — All authentication functions
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase.js';

/**
 * Register a new user with email and password.
 * Creates a user document in Firestore on success.
 * @returns {{ user, error }}
 */
export async function registerUser(email, password, name) {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });

    // Create initial user document in Firestore
    await setDoc(doc(db, 'users', credential.user.uid), {
      uid:                 credential.user.uid,
      name,
      email,
      goals:               { primary: 'general_wellness', targetCalories: 2000 },
      dietaryRestrictions: [],
      onboardingComplete:  false,
      createdAt:           serverTimestamp(),
    });

    return { user: credential.user, error: null };
  } catch (err) {
    return { user: null, error: err.message };
  }
}

/**
 * Sign in an existing user.
 * @returns {{ user, error }}
 */
export async function loginUser(email, password) {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return { user: credential.user, error: null };
  } catch (err) {
    return { user: null, error: err.message };
  }
}

/**
 * Sign out the current user and clear local state.
 * @returns {{ error }}
 */
export async function logoutUser() {
  try {
    await signOut(auth);
    return { error: null };
  } catch (err) {
    return { error: err.message };
  }
}

/**
 * Fetch the user's Firestore profile document.
 * @returns {{ profile, error }}
 */
export async function getUserProfile(uid) {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) return { profile: snap.data(), error: null };
    return { profile: null, error: 'Profile not found' };
  } catch (err) {
    return { profile: null, error: err.message };
  }
}

/**
 * Subscribe to auth state changes.
 * @param {function} callback - Called with user or null
 * @returns {function} unsubscribe
 */
export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}
