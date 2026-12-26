import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const palettes = {
  dark: {
    background: '#0b111d',
    card: '#0e1524',
    border: '#252e40',
    text: '#f4f6fb',
    muted: '#8d96a8',
    primary: '#1a7cff',
    danger: '#ff5a5f',
    like: '#ff3b6b',
  },
  light: {
    background: '#f1f4f9',
    card: '#ffffff',
    border: '#dfe5ee',
    text: '#111827',
    muted: '#64748b',
    primary: '#0d6efd',
    danger: '#d32f2f',
    like: '#e8285c',
  },
};

const ThemeContext = createContext(null);
const STORAGE_KEY = 'theme-mode';

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState('dark');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(saved => saved && setMode(saved))
      .catch(() => {});
  }, []);

  const toggleMode = () => {
    const next = mode === 'dark' ? 'light' : 'dark';
    setMode(next);
    AsyncStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <ThemeContext.Provider value={{ mode, colors: palettes[mode], toggleMode }}>{children}</ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
