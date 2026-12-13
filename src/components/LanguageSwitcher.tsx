import type { Lang } from '../types';
import { LANG_LABELS } from '../data/i18n';
import { Globe } from 'lucide-react';

interface LanguageSwitcherProps {
  lang: Lang;
  onChange: (lang: Lang) => void;
  compact?: boolean;
}

const LANGS: Lang[] = ['zh-TW', 'ko', 'en'];

export function LanguageSwitcher({ lang, onChange, compact = false }: LanguageSwitcherProps) {
  return (
    <div
      className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[#E6DFD6] bg-white/90 p-0.5 shadow-xs sm:gap-1 sm:p-1"
      role="group"
      aria-label="Language"
    >
      {!compact && <Globe className="ml-1.5 h-3.5 w-3.5 text-[#8A8278]" />}
      {LANGS.map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => onChange(code)}
            className={`cursor-pointer whitespace-nowrap rounded-full font-semibold transition-all ${
              compact
                ? 'px-2 py-0.5 text-[11px] sm:px-2.5 sm:py-1 sm:text-xs'
                : 'px-2.5 py-1 text-xs'
            } ${
              active
                ? 'bg-[#22201E] text-white shadow-xs'
                : 'text-[#6B655E] hover:bg-[#F3EFE9] hover:text-[#22201E]'
            }`}
          >
            {LANG_LABELS[code].short}
          </button>
        );
      })}
    </div>
  );
}
