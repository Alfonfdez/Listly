import type { Translations } from '../i18n/en';

interface QuickColor {
  value: string;
  label: keyof Translations;
}

/** Single source for the quick palette: value + label, in display order. */
const QUICK_COLOR_DEFS: QuickColor[] = [
  { value: '#22D3EE', label: 'color_cyan' },
  { value: '#F87171', label: 'color_red' },
  { value: '#34D399', label: 'color_green' },
  { value: '#FBBF24', label: 'color_amber' },
  { value: '#F472B6', label: 'color_pink' },
  { value: '#A3E635', label: 'color_lime' },
];

export const QUICK_COLORS: string[] = QUICK_COLOR_DEFS.map(def => def.value);

export const QUICK_COLOR_LABELS: Record<string, keyof Translations> = QUICK_COLOR_DEFS.reduce<
  Record<string, keyof Translations>
>((labels, def) => {
  labels[def.value] = def.label;
  return labels;
}, {});
