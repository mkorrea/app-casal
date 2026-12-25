import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// 1. Cole aqui o firebaseConfig do console
const firebaseConfig = {
  apiKey: "AIzaSyDmCo8wNBA23h7jryUNEYZGv1wYro8Z_4E",
  // authDomain: "app-casal-79b12.firebaseapp.com",
  authDomain: "meminotes.vercel.app",
  projectId: "app-casal-79b12",
  storageBucket: "app-casal-79b12.firebasestorage.app",
  messagingSenderId: "447985461706",
  appId: "1:447985461706:web:3e9d3ad9fa26bc69610733",
};

// 2. Os dois e-mails com acesso (em minúsculas)
export const EMAILS = [
  "mathscorrea@gmail.com",
  "emilemds07@gmail.com",
  // "mathscorreatelus@gmail.com",
];

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const google = new GoogleAuthProvider();
