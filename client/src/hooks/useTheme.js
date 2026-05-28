import useThemeStore from '../stores/themeStore';

export default function useTheme() {
  const { theme, toggleTheme, setTheme } = useThemeStore();
  const isDark = theme === 'dark';

  return { theme, isDark, toggleTheme, setTheme };
}
