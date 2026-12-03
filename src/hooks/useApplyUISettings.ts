import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useGlobalConfig } from '@/contexts/GlobalConfigContext';
import { useDarkMode } from '@/hooks/useDarkMode';
import {
  applyThemeToDocument,
  DEFAULT_ACTIVE_THEME,
  loadCachedTheme,
  saveCachedTheme,
} from '@/lib/themeEngine';

/**
 * Hook que aplica globalmente:
 * 1. Configurações de UI do usuário (tamanho de fonte, etc.)
 * 2. Tema White-Label ativo da tabela `ui_themes` (Vidro Arquitetônico Aérea + 3 cores)
 */
export function useApplyUISettings() {
  const { user } = useAuth();
  const { activeTheme } = useGlobalConfig();
  const { theme: colorMode } = useDarkMode();

  // Aplicar tamanho de fonte do usuário
  useEffect(() => {
    const fontSize = user?.ui_settings?.font_size || 'medium';

    const fontSizeMap: Record<string, string> = {
      small: '14px',
      medium: '16px',
      large: '18px',
    };

    const fontSizeValue = fontSizeMap[fontSize] || '16px';
    document.body.style.fontSize = fontSizeValue;
  }, [user?.ui_settings?.font_size, user?.id]);

  // Aplicar tema White-Label ativo (e atualizar cache anti-FOUC quando vier do backend)
  useEffect(() => {
    const resolvedTheme = activeTheme ?? loadCachedTheme() ?? DEFAULT_ACTIVE_THEME;
    applyThemeToDocument(resolvedTheme, colorMode);
    if (activeTheme) {
      saveCachedTheme(activeTheme);
    }
  }, [activeTheme, colorMode]);
}
