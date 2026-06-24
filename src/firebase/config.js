// src/firebase/config.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCrc1-mPL44C-ogMtvfiEn_BRa3YDNz39M",
  authDomain: "educontrol-91006.firebaseapp.com",
  projectId: "educontrol-91006",
  storageBucket: "educontrol-91006.firebasestorage.app",
  messagingSenderId: "365576266964",
  appId: "1:365576266964:web:a90408e9ddad8c51068741",
  measurementId: "G-QS53XF6DBP"
};

// Inicializamos la aplicación de Firebase
const app = initializeApp(firebaseConfig);

// Exportamos los servicios que usaremos en el panel
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);