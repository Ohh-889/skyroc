import { getPaletteColorByNumber } from '@skyroc/color';
import { useSystemTheme } from '@skyroc/hooks/web';
import { atom, useAtom } from 'jotai';
import { useMemo } from 'react';
import { defaultThemeSettings } from '../config/default';
import type { ThemeColor, ThemeColorKey, ThemeLayoutMode, ThemeMode } from '../types';

/** Theme settings atom - single source of truth */
export const themeSettingsAtom = atom<Theme.ThemeSetting>(defaultThemeSettings);

/**
 * Web theme hook
 *
 * Provides theme state management with a simple single-atom approach. Derived values (isDarkMode, themeColors, tokens)
 * are computed via useMemo.
 */
export function useTheme() {
  const [settings, setSettingsAtom] = useAtom(themeSettingsAtom);

  const { isDarkMode: systemIsDark } = useSystemTheme();

  /** Dark mode */
  const darkMode = useMemo(() => {
    if (settings.themeScheme === 'auto') {
      return systemIsDark;
    }
    return settings.themeScheme === 'dark';
  }, [settings.themeScheme, systemIsDark]);

  /** Grayscale mode */
  const grayscaleMode = settings.grayscale;

  /** Colour weakness mode */
  const colourWeaknessMode = settings.colourWeakness;

  /** Theme colors */
  const themeColors = useMemo<ThemeColor>(() => {
    const { isInfoFollowPrimary, otherColor, themeColor } = settings;
    return {
      primary: themeColor,
      ...otherColor,
      info: isInfoFollowPrimary ? themeColor : otherColor.info
    };
  }, [settings.themeColor, settings.otherColor, settings.isInfoFollowPrimary]);

  /** Settings JSON for comparison */
  const settingsJson = useMemo(() => JSON.stringify(settings), [settings]);

  /** Update settings with partial update */
  function setSettings(update: Partial<Theme.ThemeSetting>) {
    setSettingsAtom(prev => ({ ...prev, ...update }));
  }

  /**
   * Set theme scheme
   *
   * @param themeScheme
   */
  function setThemeScheme(themeScheme: ThemeMode) {
    setSettings({ themeScheme });
  }

  /**
   * Set grayscale value
   *
   * @param isGrayscale
   */
  function setGrayscale(isGrayscale: boolean) {
    setSettings({ grayscale: isGrayscale });
  }

  /**
   * Set colourWeakness value
   *
   * @param isColourWeakness
   */
  function setColourWeakness(isColourWeakness: boolean) {
    setSettings({ colourWeakness: isColourWeakness });
  }

  /** Toggle theme scheme */
  function toggleThemeScheme() {
    const themeSchemes: ThemeMode[] = ['light', 'dark', 'auto'];

    const index = themeSchemes.findIndex(item => item === settings.themeScheme);

    const nextIndex = index === themeSchemes.length - 1 ? 0 : index + 1;

    const nextThemeScheme = themeSchemes[nextIndex];

    setThemeScheme(nextThemeScheme);
  }

  /**
   * Update theme colors
   *
   * @param key Theme color key
   * @param color Theme color
   */
  function updateThemeColors(key: ThemeColorKey, color: string) {
    let colorValue = color;

    if (settings.recommendColor) {
      // get a color palette by provided color and color name, and use the suitable color
      colorValue = getPaletteColorByNumber(color, 500, 'recommended');
    }

    if (key === 'primary') {
      setSettings({ themeColor: colorValue });
    } else {
      setSettings({ otherColor: { ...settings.otherColor, [key]: colorValue } });
    }
  }

  /**
   * Set theme layout
   *
   * @param mode Theme layout mode
   */
  function setThemeLayout(mode: ThemeLayoutMode) {
    setSettings({
      layout: {
        ...settings.layout,
        mode
      }
    });
  }

  /**
   * Set watermark enable user name
   *
   * @param enable Whether to enable user name watermark
   */
  function setWatermarkEnableUserName(enable: boolean) {
    const update = {
      watermark: {
        ...settings.watermark,
        enableUserName: enable
      }
    };

    setSettings(update);
  }

  /**
   * Set watermark enable time
   *
   * @param enable Whether to enable time watermark
   */
  function setWatermarkEnableTime(enable: boolean) {
    const update = {
      watermark: {
        ...settings.watermark,
        enableTime: enable
      }
    };

    setSettings(update);
  }

  /** Reset to default settings */
  function reset() {
    setSettingsAtom(defaultThemeSettings);
  }

  return {
    settings,
    // Settings properties
    ...settings,
    // Computed values
    darkMode,
    themeColors,
    settingsJson,
    grayscaleMode,
    colourWeaknessMode,
    // Methods
    setGrayscale,
    setColourWeakness,
    setThemeScheme,
    toggleThemeScheme,
    updateThemeColors,
    setThemeLayout,
    setWatermarkEnableUserName,
    setWatermarkEnableTime,
    setSettings,
    reset
  };
}

export type UseThemeReturn = ReturnType<typeof useTheme>;
