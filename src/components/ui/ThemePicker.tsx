import React from 'react';
import { Check } from 'lucide-react';
import { useTheme, THEME_PRESETS, THEME_COLOR_IDS, ThemeColorId } from '../../contexts/ThemeContext';
import { useTranslation } from '../../contexts/LanguageContext';

const ThemePicker: React.FC = () => {
  const { themeColor, setThemeColor } = useTheme();
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap gap-3">
      {THEME_COLOR_IDS.map((id: ThemeColorId) => {
        const preset = THEME_PRESETS[id];
        const isActive = themeColor === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => setThemeColor(id)}
            className="flex flex-col items-center gap-1.5 group"
            aria-label={t(`theme.${id}`)}
            aria-pressed={isActive}
          >
            <div
              className={`
                w-10 h-10 rounded-full flex items-center justify-center
                transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                ${isActive ? 'scale-105' : 'hover:scale-105'}
              `}
              style={{
                background: preset.md3.light.primary,
                boxShadow: isActive
                  ? '0 0 0 2px var(--md-surface-container-low), 0 0 0 4px var(--md-on-surface)'
                  : undefined,
              }}
            >
              {isActive && (
                <Check size={18} className="text-white" strokeWidth={2.75} />
              )}
            </div>
            <span
              className="text-[11px] font-medium transition-colors"
              style={{
                color: isActive ? 'var(--md-on-surface)' : 'var(--md-on-surface-variant)',
              }}
            >
              {t(`theme.${id}`)}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default ThemePicker;
