// FIX BUG 3 — this file did not exist at all.
// Login.jsx     imports { loginUser }
// Register.jsx  imports { registerUser }
// ManageItems   imports { logoutUser }

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

import { auth }                from './config';
import { createUser, getUser } from './database';

// ── Register ──────────────────────────────────────────
export const registerUser = async (email, password, userData) => {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await createUser(credential.user.uid, { email, ...userData });
    return { success: true, user: credential.user };
  } catch (err) {
    let message = 'Registration failed';
    if (err.code === 'auth/email-already-in-use') message = 'Email is already registered';
    if (err.code === 'auth/invalid-email')        message = 'Invalid email address';
    if (err.code === 'auth/weak-password')        message = 'Password is too weak';
    return { success: false, error: message };
  }
};

// ── Login ─────────────────────────────────────────────
export const loginUser = async (email, password) => {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const profileResult = await getUser(credential.user.uid);
    return {
      success: true,
      user:    credential.user,
      profile: profileResult.success ? profileResult.data : null
    };
  } catch (err) {
    let message = 'Login failed';
    if (err.code === 'auth/user-not-found')             message = 'Email not registered';
    if (err.code === 'auth/wrong-password')             message = 'Wrong password';
    if (err.code === 'auth/invalid-login-credentials')  message = 'Invalid email or password';
    return { success: false, error: message };
  }
};

// ── Logout ────────────────────────────────────────────
export const logoutUser = async () => {
  try {
    await signOut(auth);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

// ── Auth-state listener (used by App.jsx on mount) ────
export const onAuthChange = (callback) => onAuthStateChanged(auth, callback);
