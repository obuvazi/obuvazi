import { getAnalytics, isSupported } from "firebase/analytics";
import {
  getApp,
  getApps,
  initializeApp as initializeFirebaseApp
} from "firebase/app";

export function initializeApp(...args) {
  const app = initializeFirebaseApp(...args);

  void isSupported()
    .then(supported => {
      if (supported) getAnalytics(app);
    })
    .catch(error => {
      console.error("Firebase Analytics initialization failed.", error);
    });

  return app;
}

export {
  getApp,
  getApps
};
export {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "firebase/auth";
export {
  getFunctions,
  httpsCallable
} from "firebase/functions";
export {
  equalTo,
  get,
  getDatabase,
  onValue,
  orderByChild,
  push,
  query,
  ref,
  remove,
  runTransaction,
  serverTimestamp,
  set,
  update
} from "firebase/database";
