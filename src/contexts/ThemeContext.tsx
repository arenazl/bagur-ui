import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type ThemeType = 'light' | 'dark' | 'ocean' | 'sunset';

type ThemeStyle = 'glassmorphism' | 'neumorphism' | 'dark-mode';

interface ThemeConfig {
  name: string;
  style: ThemeStyle;
  primary: string;
  primaryHover: string;
  primaryForeground: string;
  background: string;
  sidebar: string;
  sidebarText: string;
  sidebarHover: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  danger: string;
  success: string;
  warning: string;
  accent: string; // Kit Secondary color
}

export const themes: Record<ThemeType, ThemeConfig> = {
  // ── Row #8 Analytics Dashboard ── Style: Glassmorphism
  // Kit: #1E40AF #3B82F6 #F59E0B #F8FAFC #1E3A8A #DBEAFE
  // "Blue data + amber highlights"
  light: {
    name: 'Analytics',
    style: 'glassmorphism',
    primary: '#1E40AF',
    primaryHover: '#1E3A8A',
    primaryForeground: '#ffffff',
    background: '#F8FAFC',
    sidebar: '#1E3A8A',
    sidebarText: '#DBEAFE',
    sidebarHover: '#EFF6FF',
    card: '#ffffff',
    text: '#1E3A8A',
    textSecondary: '#64748B',
    border: '#DBEAFE',
    danger: '#EF4444',
    success: '#22C55E',
    warning: '#F59E0B',
    accent: '#3B82F6',
  },
  // ── Row #15 Fintech/Crypto ── Style: Glassmorphism
  // Kit: #F59E0B #FBBF24 #8B5CF6 #0F172A #F8FAFC #334155
  // "Gold trust + purple tech"
  dark: {
    name: 'Fintech',
    style: 'glassmorphism',
    primary: '#F59E0B',
    primaryHover: '#D97706',
    primaryForeground: '#0F172A',
    background: '#0F172A',
    sidebar: '#0B1120',
    sidebarText: '#CBD5E1',
    sidebarHover: '#1E293B',
    card: '#1E293B',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: '#334155',
    danger: '#F87171',
    success: '#4ADE80',
    warning: '#FBBF24',
    accent: '#8B5CF6',
  },
  // ── Row #9 Healthcare App ── Style: Neumorphism
  // Kit: #0891B2 #22D3EE #059669 #ECFEFF #164E63 #A5F3FC
  // "Calm cyan + health green"
  ocean: {
    name: 'Oceano',
    style: 'neumorphism',
    primary: '#0891B2',
    primaryHover: '#0E7490',
    primaryForeground: '#ffffff',
    background: '#ECFEFF',
    sidebar: '#164E63',
    sidebarText: '#A5F3FC',
    sidebarHover: '#E0F7FA',
    card: '#ffffff',
    text: '#164E63',
    textSecondary: '#4D7C77',
    border: '#A5F3FC',
    danger: '#F43F5E',
    success: '#059669',
    warning: '#FBBF24',
    accent: '#22D3EE',
  },
  // ── Row #37 Fitness/Gym App ── Style: Dark Mode (OLED)
  // Kit: #F97316 #FB923C #22C55E #1F2937 #F8FAFC #374151
  // "Energy orange + success green"
  sunset: {
    name: 'Fitness',
    style: 'dark-mode',
    primary: '#F97316',
    primaryHover: '#EA580C',
    primaryForeground: '#ffffff',
    background: '#111827',
    sidebar: '#0a0f1a',
    sidebarText: '#D1D5DB',
    sidebarHover: '#1F2937',
    card: '#1F2937',
    text: '#F8FAFC',
    textSecondary: '#9CA3AF',
    border: '#374151',
    danger: '#F87171',
    success: '#22C55E',
    warning: '#FBBF24',
    accent: '#FB923C',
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
    const root = document.documentElement;
    const config = themes[theme];

    // Set data attributes for CSS targeting
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-style', config.style);

    // Apply color variables
    root.style.setProperty('--color-primary', config.primary);
    root.style.setProperty('--color-primary-hover', config.primaryHover);
    root.style.setProperty('--color-primary-foreground', config.primaryForeground);
    root.style.setProperty('--color-background', config.background);
    root.style.setProperty('--color-sidebar', config.sidebar);
    root.style.setProperty('--color-sidebar-text', config.sidebarText);
    root.style.setProperty('--color-sidebar-hover', config.sidebarHover);
    root.style.setProperty('--color-card', config.card);
    root.style.setProperty('--color-text', config.text);
    root.style.setProperty('--color-text-secondary', config.textSecondary);
    root.style.setProperty('--color-border', config.border);
    root.style.setProperty('--color-danger', config.danger);
    root.style.setProperty('--color-success', config.success);
    root.style.setProperty('--color-warning', config.warning);
    root.style.setProperty('--color-accent', config.accent);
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
