// Importamos las funciones necesarias de Firebase
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';


const firebaseConfig = {
  apiKey: "AIzaSyBA8ZzhIGEehhRyP_vHqtuMxZh-yBqZea0",
  authDomain: "expensetracker-6fab7.firebaseapp.com",
  databaseURL: "https://expensetracker-6fab7-default-rtdb.firebaseio.com",
  projectId: "expensetracker-6fab7",
  storageBucket: "expensetracker-6fab7.firebasestorage.app",
  messagingSenderId: "1038773173997",
  appId: "1:1038773173997:web:c5d7954f87473c97ec16e4"
};



// Inicializamos Firebase
const app = initializeApp(firebaseConfig);

// Exportamos la Autenticación y la Base de Datos para poder usarlas en otras pantallas
export const auth = getAuth(app);
export const db = getFirestore(app);