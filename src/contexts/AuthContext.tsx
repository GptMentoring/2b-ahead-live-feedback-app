import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User
} from 'firebase/auth';
import { auth } from '../services/firebaseService';
import type { Mentor } from '../types';
import { dbService } from '../services/dbService';

interface AuthContextType {
  mentor: Mentor | null;
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<Mentor>;
  register: (email: string, password: string, name: string) => Promise<Mentor>;
  logout: () => Promise<void>;
  updateMentor: (mentor: Mentor) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setIsLoading(false);
      return;
    }

    // Listen to Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        try {
          // Load mentor profile from Firestore
          const existingMentor = await dbService.getMentor(firebaseUser.email!);
          setMentor(existingMentor);
        } catch (error) {
          console.error('Error loading mentor:', error);
        }
      } else {
        setMentor(null);
      }

      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<Mentor> => {
    if (!auth) {
      throw new Error('Firebase Auth nicht initialisiert');
    }

    try {
      // Sign in with Firebase Auth
      await signInWithEmailAndPassword(auth, email, password);

      // Load mentor profile
      const existingMentor = await dbService.getMentor(email);

      if (!existingMentor) {
        throw new Error('Mentor-Profil nicht gefunden');
      }

      setMentor(existingMentor);
      return existingMentor;
    } catch (error: any) {
      console.error('Login error:', error);

      if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        throw new Error('Falsche Email oder Passwort');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Ungültige Email-Adresse');
      } else if (error.code === 'auth/too-many-requests') {
        throw new Error('Zu viele Anmeldeversuche. Bitte später erneut versuchen.');
      }

      throw new Error('Login fehlgeschlagen');
    }
  };

  const register = async (email: string, password: string, name: string): Promise<Mentor> => {
    if (!auth) {
      throw new Error('Firebase Auth nicht initialisiert');
    }

    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Create mentor profile in Firestore
      const newMentor: Mentor = {
        id: userCredential.user.uid,
        email,
        name,
        createdAt: Date.now(),
        isAdmin: false
      };

      await dbService.saveMentor(newMentor);
      setMentor(newMentor);

      return newMentor;
    } catch (error: any) {
      console.error('Registration error:', error);

      if (error.code === 'auth/email-already-in-use') {
        throw new Error('Diese Email ist bereits registriert');
      } else if (error.code === 'auth/weak-password') {
        throw new Error('Passwort zu schwach (min. 6 Zeichen)');
      } else if (error.code === 'auth/invalid-email') {
        throw new Error('Ungültige Email-Adresse');
      }

      throw new Error('Registrierung fehlgeschlagen');
    }
  };

  const logout = async () => {
    if (!auth) return;

    try {
      await signOut(auth);
      setMentor(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      throw new Error('Abmeldung fehlgeschlagen');
    }
  };

  const updateMentor = (updatedMentor: Mentor) => {
    setMentor(updatedMentor);
    dbService.saveMentor(updatedMentor);
  };

  return (
    <AuthContext.Provider value={{ mentor, user, isLoading, login, register, logout, updateMentor }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
