import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
 apiKey: "AIzaSyDUNTydACAsXUyR5iuWpaIqvtkr9Amo2-I",
  authDomain: "case-system-9e6a0.firebaseapp.com",
  projectId: "case-system-9e6a0",
  storageBucket: "case-system-9e6a0.firebasestorage.app",
  messagingSenderId: "802921989672",
  appId: "1:802921989672:web:a468bae299769e2309d71d",
  measurementId: "G-EM7EKLZ6JP"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);