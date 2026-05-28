import { create } from 'zustand';

const useThemeStore = create((set) => ({
  theme: 'dark',
  toggleTheme: () =>
    set((state) => {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark';
      document.body.className = newTheme;
      return { theme: newTheme };
    }),
  setTheme: (theme) => {
    document.body.className = theme;
    set({ theme });
  },
}));

export default useThemeStore;
