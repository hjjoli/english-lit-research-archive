import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDRm5N6vYQTPQQPWPrbQlF-xiuc07wlpas',
  authDomain: 'aiengex.firebaseapp.com',
  projectId: 'aiengex',
  storageBucket: 'aiengex.firebasestorage.app',
  messagingSenderId: '312698292279',
  appId: '1:312698292279:web:11d386025a090884d1d7b2',
  measurementId: 'G-J9NK8210NT',
};

export const ADMIN_EMAIL = 'hjjoli80@gmail.com';

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
