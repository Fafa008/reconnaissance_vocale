import React from 'react';
import { useDarkMode } from '../context/DarkModeContext';

const ThemeToggle = () => {
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  return (
    <button
      className="theme-toggle"
      onClick={toggleDarkMode}
      title={isDarkMode ? 'Mode clair' : 'Mode nuit'}
      aria-pressed={isDarkMode}
    >
      {isDarkMode ? '☀️' : '🌙'}
    </button>
  );
};

export default ThemeToggle;
