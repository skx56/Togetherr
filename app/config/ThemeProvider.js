import React, { createContext, useState, useContext, useEffect } from 'react';
import { useColorScheme } from 'react-native';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

const ThemeProvider = ({ children }) => {
  const deviceTheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(deviceTheme === 'dark');

  useEffect(() => {
    setIsDarkMode(deviceTheme === 'dark');
  }, [deviceTheme]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const theme = {
    isDarkMode,
    toggleTheme,
    colors: isDarkMode 
      ? {
          background: '#121212',
          card: '#1E1E1E',
          text: '#FFFFFF',
          border: '#383838',
          primary: '#BB86FC',
          secondary: '#03DAC6',
          accent: '#CF6679',
          error: '#CF6679',
          notification: '#BB86FC',
        }
      : {
          background: '#FFFFFF',
          card: '#F5F5F5',
          text: '#000000',
          border: '#E0E0E0',
          primary: '#6200EE',
          secondary: '#03DAC6',
          accent: '#BB86FC',
          error: '#B00020',
          notification: '#6200EE',
        }
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;
