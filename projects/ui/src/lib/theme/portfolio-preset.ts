import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

/**
 * Colour roles shared by both colour schemes. Every value is a design token
 * from design-tokens/tokens.css: the variables already switch with
 * data-theme, so light and dark need no separate palette here.
 */
const colorRoles = {
  primary: {
    color: 'var(--color-accent)',
    contrastColor: 'var(--color-accent-contrast)',
    hoverColor: 'var(--color-accent-hover)',
    activeColor: 'var(--color-accent-hover)',
  },
  highlight: {
    background: 'var(--color-accent-subtle)',
    focusBackground: 'var(--color-accent-subtle)',
    color: 'var(--color-text)',
    focusColor: 'var(--color-text)',
  },
  text: {
    color: 'var(--color-text)',
    hoverColor: 'var(--color-text)',
    mutedColor: 'var(--color-text-muted)',
    hoverMutedColor: 'var(--color-text)',
  },
  content: {
    background: 'var(--color-surface)',
    hoverBackground: 'var(--color-surface-raised)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text)',
    hoverColor: 'var(--color-text)',
  },
  formField: {
    background: 'var(--color-surface)',
    borderColor: 'var(--color-border-strong)',
    hoverBorderColor: 'var(--color-text-muted)',
    focusBorderColor: 'var(--color-accent)',
    color: 'var(--color-text)',
    placeholderColor: 'var(--color-text-muted)',
    iconColor: 'var(--color-text-muted)',
  },
};

/**
 * ToggleButton (used by SelectButton) reads Aura's surface palette directly;
 * mapping it to tokens keeps its labels readable (WCAG AA) in both themes.
 */
const toggleButtonColors = {
  root: {
    background: 'var(--color-surface-raised)',
    checkedBackground: 'var(--color-surface-raised)',
    hoverBackground: 'var(--color-surface-raised)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text-muted)',
    hoverColor: 'var(--color-text)',
    checkedColor: 'var(--color-text)',
    checkedBorderColor: 'var(--color-border)',
  },
  content: { checkedBackground: 'var(--color-surface)' },
  icon: {
    color: 'var(--color-text-muted)',
    hoverColor: 'var(--color-text)',
    checkedColor: 'var(--color-text)',
  },
};

/**
 * PrimeNG preset of the site: Aura's structure with colours, radii and focus
 * ring taken from the design tokens, so PrimeNG and Tailwind always agree.
 */
export const portfolioPreset = definePreset(Aura, {
  semantic: {
    transitionDuration: 'var(--motion-duration-base)',
    focusRing: { width: '2px', style: 'solid', color: 'var(--color-focus-ring)', offset: '2px' },
    content: { borderRadius: 'var(--radius-medium)' },
    formField: { borderRadius: 'var(--radius-medium)' },
    colorScheme: { light: colorRoles, dark: colorRoles },
  },
  components: {
    togglebutton: { colorScheme: { light: toggleButtonColors, dark: toggleButtonColors } },
  },
});

/** PrimeNG theme options: dark mode follows the same data-theme switch as the tokens. */
export const portfolioThemeOptions = {
  darkModeSelector: "[data-theme='dark']",
  // PrimeNG renders in its own cascade layer and injects its own layer-order
  // statement before Tailwind's. The order must match site.css: above
  // Tailwind's base (whose reset would otherwise strip PrimeNG's padding) and
  // below utilities (so utility classes can override PrimeNG).
  cssLayer: { name: 'primeng', order: 'theme, base, primeng, components, utilities' },
} as const;
