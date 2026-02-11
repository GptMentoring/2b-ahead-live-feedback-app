import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Mentor } from '../types';
import { dbService } from '../services/dbService';

interface AuthContextType {
  mentor: Mentor | null;
  isLoading: boolean;
  login: (email: string, name: string) => Promise<Mentor>;
  logout: () => void;
  updateMentor: (mentor: Mentor) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = '2bahead_feedback_mentor';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mentor, setMentor] = useState<Mentor | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const email = stored;
          const existingMentor = await dbService.getMentor(email);
          if (existingMentor) {
            setMentor(existingMentor);
          } else {
            localStorage.removeItem(STORAGE_KEY);
          }
        } catch (error) {
          console.error('Auth initialization error:', error);
          localStorage.removeItem(STORAGE_KEY);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, name: string): Promise<Mentor> => {
    try {
      let existingMentor = await dbService.getMentor(email);

      if (!existingMentor) {
        const newMentor: Mentor = {
          id: `mentor_${Date.now()}`,
          email,
          name,
          createdAt: Date.now(),
          isAdmin: false
        };
        await dbService.saveMentor(newMentor);
        existingMentor = newMentor;
      }

      setMentor(existingMentor);
      localStorage.setItem(STORAGE_KEY, email);
      return existingMentor;
    } catch (error) {
      console.error('Login error:', error);
      throw new Error('Login fehlgeschlagen');
    }
  };

  const logout = () => {
    setMentor(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const updateMentor = (updatedMentor: Mentor) => {
    setMentor(updatedMentor);
    dbService.saveMentor(updatedMentor);
  };

  return (
    <AuthContext.Provider value={{ mentor, isLoading, login, logout, updateMentor }}>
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
