// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAzN5hiUySe8t--f-koo-SJ4ZtDGd8BfmE",
  authDomain: "blith-website-26.firebaseapp.com",
  projectId: "blith-website-26",
  storageBucket: "blith-website-26.firebasestorage.app",
  messagingSenderId: "174484199018",
  appId: "1:174484199018:web:b4ff4cecdafef5f4b55c13",
  measurementId: "G-BC4VYK3F8C",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore();
const storage = getStorage();
export const auth = getAuth(app);

export { db, storage };
