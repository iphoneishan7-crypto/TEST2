
import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { AppUser, UserRole } from '../types';
import { translations } from '../translations';

interface AppContextType {
  user: User | null;
  appUser: AppUser | null;
  role: UserRole | null;
  language: 'en' | 'hi';
  loading: boolean;
  t: (key: keyof typeof translations.en) => string;
  setRole: (role: UserRole) => void;
  setLanguage: (lang: 'en' | 'hi') => void;
  refreshUserData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [role, setRoleState] = useState<UserRole | null>(
    localStorage.getItem('user_role') as UserRole || null
  );
  const [language, setLanguageState] = useState<'en' | 'hi'>(
    (localStorage.getItem('language') as 'en' | 'hi') || 'en'
  );
  const [loading, setLoading] = useState(true);

  const t = (key: keyof typeof translations.en) => translations[language][key] || key;

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem('user_role', newRole);
  };

  const setLanguage = (lang: 'en' | 'hi') => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const refreshUserData = async () => {
    if (user) {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        setAppUser(userDoc.data() as AppUser);
      }
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data() as AppUser;
          setAppUser(data);
          if (data.role) setRole(data.role);
        }
      } else {
        setAppUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <AppContext.Provider value={{ 
      user, appUser, role, language, loading, t, 
      setRole, setLanguage, refreshUserData 
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
