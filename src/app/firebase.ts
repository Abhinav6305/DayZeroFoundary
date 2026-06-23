import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBK1QD1SkHEZkO_XqsklTu0Bcd-Hs3jsq0",
  authDomain: "dayzerofoundary.firebaseapp.com",
  projectId: "dayzerofoundary",
  storageBucket: "dayzerofoundary.firebasestorage.app",
  messagingSenderId: "967500426114",
  appId: "1:967500426114:web:bde2d2209424d86c81fd9b",
  measurementId: "G-FVS8HYBGZE"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
