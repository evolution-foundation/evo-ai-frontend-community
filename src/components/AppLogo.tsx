import type { CSSProperties } from 'react';
import { useDarkMode } from '../hooks/useDarkMode';
import { useGlobalConfig } from '../contexts/GlobalConfigContext';
import { loadCachedTheme, resolveThemeAssetUrl } from '@/lib/themeEngine';
import logoDark from '../assets/EVO_CRM.png';
import logoLight from '../assets/EVO_CRM_light.png';

interface AppLogoProps {
  className?: string;
  alt?: string;
  style?: CSSProperties;
  forceTheme?: 'dark' | 'light';
}

export function AppLogo({ className, alt = 'Kaiabí CRM', style, forceTheme }: AppLogoProps) {
  const { theme } = useDarkMode();
  const { activeTheme } = useGlobalConfig();
  const effectiveTheme = forceTheme ?? theme;
  const resolvedTheme = activeTheme ?? loadCachedTheme();

  const customLight = resolveThemeAssetUrl(resolvedTheme?.logoLightUrl);
  const customDark = resolveThemeAssetUrl(resolvedTheme?.logoDarkUrl);

  const customSrc =
    effectiveTheme === 'dark' ? customDark || customLight : customLight || customDark;
  const src = customSrc || (effectiveTheme === 'dark' ? logoDark : logoLight);
  const resolvedAlt = resolvedTheme?.brandName || alt;

  return <img src={src} alt={resolvedAlt} className={className} style={style} />;
}
