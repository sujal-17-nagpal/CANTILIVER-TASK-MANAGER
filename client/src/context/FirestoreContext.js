import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  initializeApp
} from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { useAuth } from './AuthContext';

// Initialize Firebase app and Firestore db instance
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const firebaseApp = initializeApp(firebaseConfig);
const firestoreDb = getFirestore(firebaseApp);

// Use app ID or fallback string
const FIRESTORE_APP_ID = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// Create Context
const FirestoreCtx = createContext(null);

export const FirestoreProvider = ({ children }) => {
  const { currentUser, loadingAuth } = useAuth();
  const [userTasks, setUserTasks] = useState([]);
  const [error, setError] = useState(null);

  // Determine user identifier or fallback
  const uid = currentUser?.uid ?? 'anonymous';

  useEffect(() => {
    if (loadingAuth || !currentUser) return;

    // Reference to user's task collection in Firestore
    const userTasksRef = collection(
      firestoreDb, 
      `artifacts/${FIRESTORE_APP_ID}/users/${uid}/tasks`
    );
    // Query with ordering newest first
    const tasksQuery = query(userTasksRef, orderBy('createdAt', 'desc'));

    // Listen for realtime updates
    const unsubscribe = onSnapshot(
      tasksQuery,
      (snapshot) => {
        const updatedTasks = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUserTasks(updatedTasks);
        setError(null);
      },
      (error) => {
        console.error('Error fetching tasks:', error);
        setError(error.message);
      }
    );

    return () => unsubscribe();
  }, [currentUser, loadingAuth, uid]);

  // Add new task
  const createTask = async (taskTitle) => {
    setError(null);
    if (!currentUser) {
      setError('Authentication required to add tasks.');
      return;
    }
    try {
      await addDoc(
        collection(firestoreDb, `artifacts/${FIRESTORE_APP_ID}/users/${uid}/tasks`), 
        {
          title: taskTitle,
          completed: false,
          createdAt: serverTimestamp(),
          userId: uid,
        }
      );
    } catch (err) {
      console.error('Failed to add task:', err);
      setError(err.message);
      throw err;
    }
  };

  // Update existing task by ID
  const modifyTask = async (taskId, updates) => {
    setError(null);
    if (!currentUser) {
      setError('Authentication required to update tasks.');
      return;
    }
    try {
      const taskDoc = doc(firestoreDb, `artifacts/${FIRESTORE_APP_ID}/users/${uid}/tasks`, taskId);
      await updateDoc(taskDoc, updates);
    } catch (err) {
      console.error('Failed to update task:', err);
      setError(err.message);
      throw err;
    }
  };

  // Remove task by ID
  const removeTask = async (taskId) => {
    setError(null);
    if (!currentUser) {
      setError('Authentication required to delete tasks.');
      return;
    }
    try {
      const taskDoc = doc(firestoreDb, `artifacts/${FIRESTORE_APP_ID}/users/${uid}/tasks`, taskId);
      await deleteDoc(taskDoc);
    } catch (err) {
      console.error('Failed to delete task:', err);
      setError(err.message);
      throw err;
    }
  };

  return (
    <FirestoreCtx.Provider
      value={{
        tasks: userTasks,
        firestoreError: error,
        addTask: createTask,
        updateTask: modifyTask,
        deleteTask: removeTask,
      }}
    >
      {children}
    </FirestoreCtx.Provider>
  );
};

export const useFirestore = () => {
  const context = useContext(FirestoreCtx);
  if (!context) {
    throw new Error('useFirestore must be used within a FirestoreProvider');
  }
  return context;
};
