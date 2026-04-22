import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  getReactNativePersistence,
  Auth,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
 apiKey: "AIzaSyDqaSTCJVzMYNoljiGDKMKKR1HjGwvGBl0",
  authDomain: "triangle-hunt-7a827.firebaseapp.com",
  projectId: "triangle-hunt-7a827",
  storageBucket: "triangle-hunt-7a827.firebasestorage.app",
  messagingSenderId: "803620352842",
  appId: "1:803620352842:web:acf24f3888f8afed97c7b3",
  measurementId: "G-S4FMWF471V"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let auth: Auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error: any) {
  auth = getAuth(app);
}

const db = getFirestore(app);

export { app, auth, db };