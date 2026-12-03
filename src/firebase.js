// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDjPVWScFkEeM1Ry-21G3KwW_sVhK1D1NI",
  authDomain: "afeefa-a-life-remembered.firebaseapp.com",
  projectId: "afeefa-a-life-remembered",
  storageBucket: "afeefa-a-life-remembered.firebasestorage.app",
  messagingSenderId: "730798946822",
  appId: "1:730798946822:web:7515b1fc80f3e9f735a187",
  measurementId: "G-FQS20CQQ5E"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);

// Resolves with the current user, signing in anonymously if nobody is signed in.
// Each browser gets a stable anonymous id, used to mark which memories it may edit.
export function ensureSignedIn() {
  return new Promise((resolve, reject) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      if (user) resolve(user);
      else signInAnonymously(auth).then((cred) => resolve(cred.user), reject);
    }, reject);
  });
}

// Admin sign-in with Google. Returns true if this account is listed in /admins.
export async function signInAsAdmin() {
  const cred = await signInWithPopup(auth, new GoogleAuthProvider());
  return checkIsAdmin(cred.user);
}

export async function checkIsAdmin(user) {
  if (!user || user.isAnonymous) return false;
  try {
    const snap = await getDoc(doc(db, "admins", user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}
