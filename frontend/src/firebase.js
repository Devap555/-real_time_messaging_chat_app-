import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCBW3oWN8Pu35oLaDJ8ZBUCZmVBySzOW8o",
  authDomain: "devs-a601b.firebaseapp.com",
  projectId: "devs-a601b",
  storageBucket: "devs-a601b.firebasestorage.app",
  messagingSenderId: "13729505284",
  appId: "1:13729505284:web:b2723b30445db2e2b3d551",
  measurementId: "G-S6R07R9NWS"
};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
