import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "pluse-ai.firebaseapp.com",
  projectId: "pluse-ai",
  storageBucket: "pluse-ai.firebasestorage.app",
  messagingSenderId: "186687508160",
  appId: "1:186687508160:web:e9da236ae9a4e325f5e725",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export { auth, provider };