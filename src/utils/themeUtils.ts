import {
  applyThemeToDocument,
  DEFAULT_ACTIVE_THEME,
  loadCachedTheme,
  type ThemeMode,
} from '@/lib/themeEngine';

// Função auxiliar para inicializar o tema e as cores White-Label antes do React montar (zero FOUC)
export function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  let mode: ThemeMode = 'light';

  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
    mode = 'dark';
  } else if (savedTheme === 'light') {
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
    mode = 'light';
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
    mode = 'dark';
  } else {
    document.documentElement.classList.add('light');
  }

  const cachedTheme = loadCachedTheme() ?? DEFAULT_ACTIVE_THEME;
  applyThemeToDocument(cachedTheme, mode);
}
