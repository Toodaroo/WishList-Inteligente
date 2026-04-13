import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";

const firebaseConfig = {
  apiKey: "AIzaSyBVlt4T1U_QWQPPt7uj-rW9oQeeVrFa4jg",
  authDomain: "wihshlist-app.firebaseapp.com",
  projectId: "wihshlist-app",
  storageBucket: "wihshlist-app.firebasestorage.app",
  messagingSenderId: "402740427325",
  appId: "1:402740427325:web:3bfc4587dc59e84ef44854",
};

export const isFirebaseConfigured = true;
export const app = initializeApp(firebaseConfig);
