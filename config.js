// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBJFjFFRqr5Fly4CGIpjHIC_1WLoH21RoM",
  authDomain: "abshir-31e56.firebaseapp.com",
  databaseURL: "https://abshir-31e56-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "abshir-31e56",
  storageBucket: "abshir-31e56.firebasestorage.app",
  messagingSenderId: "159392114380",
  appId: "1:159392114380:web:4b8fa697931992910a0469",
  measurementId: "G-FDTM7974Y7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);