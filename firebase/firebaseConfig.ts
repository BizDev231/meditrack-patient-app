import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAZiCzyD8jNcMdPy90JcebJ_4JI7zhMSG0",
  authDomain: "meditrack231.firebaseapp.com",
  projectId: "meditrack231",
  storageBucket: "meditrack231.firebasestorage.app",
  messagingSenderId: "574985845778",
  appId: "1:574985845778:web:ddcd2a8071cd66709feccb",
};

const app = initializeApp(firebaseConfig);

// ✅ Persistent Auth (FIXES WARNING)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
export const storage = getStorage(app);
