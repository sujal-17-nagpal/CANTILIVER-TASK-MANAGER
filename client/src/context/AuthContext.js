import React, { useState, useEffect, createContext, useContext } from 'react';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { initializeApp } from 'firebase/app';

// 🔧 Initialize Firebase (replace with a firebase.js import in real projects)
const config = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const appInstance = initializeApp(config);
const authInstance = getAuth(appInstance);

// 🧠 Create Authentication Context
const AuthContext = createContext();

// 🧩 Custom Provider for Firebase Auth
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🎯 Watch for auth state changes
  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(authInstance, async (firebaseUser) => {
      if (!active) return;

      try {
        if (firebaseUser) {
          setUser(firebaseUser);
        } else if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(authInstance, __initial_auth_token);
        } else {
          await signInAnonymously(authInstance);
        }
      } catch (err) {
        console.error('Authentication error:', err);
        setError(err.message);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // 🧾 Sign up new users
  const signUp = async (email, password) => {
    setError(null);
    try {
      await createUserWithEmailAndPassword(authInstance, email, password);
    } catch (err) {
      console.error('Signup failed:', err);
      setError(err.message);
      throw err;
    }
  };

  // 🔑 Sign in existing users
  const signIn = async (email, password) => {
    setError(null);
    try {
      await signInWithEmailAndPassword(authInstance, email, password);
    } catch (err) {
      console.error('Login failed:', err);
      setError(err.message);
      throw err;
    }
  };

  // 🚪 Sign out the current user
  const logOut = async () => {
    setError(null);
    try {
      await signOut(authInstance);
    } catch (err) {
      console.error('Logout failed:', err);
      setError(err.message);
      throw err;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        error,
        signUp,
        signIn,
        logOut,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// 🚀 Custom hook to use auth context
export const useAuth = () => useContext(AuthContext);
