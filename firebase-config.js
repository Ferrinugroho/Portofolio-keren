
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";

import {
  getDatabase
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";

import {
  getAuth
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAxBo3suf3fWJGf33shjnh4pE1rdCMWKaY",
  authDomain: "ferri-analytics.firebaseapp.com",
  databaseURL: "https://ferri-analytics-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ferri-analytics",
  storageBucket: "ferri-analytics.firebasestorage.app",
  messagingSenderId: "882907299293",
  appId: "1:882907299293:web:c0d4452a44341831910a34",
  measurementId: "G-82BEF5M34W"
};

export const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);

