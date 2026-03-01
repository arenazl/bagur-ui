import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeType = 'light' | 'dark' | 'ocean' | 'sunset';

interface ThemeConfig {
  name: string;
  primary: string;
  primaryHover: string;
  background: string;
  sidebar: string;
  sidebarText: string;
  sidebarHover: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
}

export const themes: Record<ThemeType, ThemeConfig> = {
  light: {
    name: 'Ambar',
    primary: '#d97706',
    primaryHover: '#b45309',
    background: '#fffbeb',
    sidebar: '#ffffff',
    sidebarText: '#78350f',
    sidebarHover: '#fef3c7',
    card: '#ffffff',
    text: '#451a03',
    textSecondary: '#92400e',
    border: '#fde68a',
  },
  dark: {
    name: 'Oscuro',
    primary: '#60a5fa',
    primaryHover: '#3b82f6',
    background: '#1e293b',
    sidebar: '#0f172a',
    sidebarText: '#e2e8f0',
    sidebarHover: '#334155',
    card: '#0f172a',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    border: '#334155',
  },
  ocean: {
    name: 'Oceano',
    primary: '#22d3ee',
    primaryHover: '#06b6d4',
    background: '#0c4a6e',
    sidebar: '#082f49',
    sidebarText: '#e0f2fe',
    sidebarHover: '#0369a1',
    card: '#0e5580',
    text: '#f0f9ff',
    textSecondary: '#7dd3fc',
    border: '#0284c7',
  },
  sunset: {
    name: 'Atardecer',
    primary: '#fb923c',
    primaryHover: '#f97316',
    background: '#431407',
    sidebar: '#27130a',
    sidebarText: '#fed7aa',
    sidebarHover: '#7c2d12',
    card: '#5c1a08',
    text: '#fff7ed',
    textSecondary: '#fdba74',
    border: '#9a3412',
  },
};

interface ThemeContextType {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  config: ThemeConfig;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const validThemes: ThemeType[] = ['light', 'dark', 'ocean', 'sunset'];

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeType>(() => {
    const saved = localStorage.getItem('bagur-theme');
    // Validate that saved theme exists in current themes
    if (saved && validThemes.includes(saved as ThemeType)) {
      return saved as ThemeType;
    }
    // Clear invalid theme from localStorage
    localStorage.removeItem('bagur-theme');
    return 'dark';
  });

  const setTheme = (newTheme: ThemeType) => {
    setThemeState(newTheme);
    localStorage.setItem('bagur-theme', newTheme);
  };

  useEffect(() => {
    // Set data-theme attribute on html element for CSS
    document.documentElement.setAttribute('data-theme', theme);

    // Also apply inline for immediate effect
    const config = themes[theme];
    const root = document.documentElement;
    root.style.setProperty('--color-primary', config.primary);
    root.style.setProperty('--color-primary-hover', config.primaryHover);
    root.style.setProperty('--color-background', config.background);
    root.style.setProperty('--color-sidebar', config.sidebar);
    root.style.setProperty('--color-sidebar-text', config.sidebarText);
    root.style.setProperty('--color-sidebar-hover', config.sidebarHover);
    root.style.setProperty('--color-card', config.card);
    root.style.setProperty('--color-text', config.text);
    root.style.setProperty('--color-text-secondary', config.textSecondary);
    root.style.setProperty('--color-border', config.border);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, config: themes[theme] }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
