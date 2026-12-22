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
});

/** PrimeNG theme options: dark mode follows the same data-theme switch as the tokens. */
export const portfolioThemeOptions = {
  darkModeSelector: "[data-theme='dark']",
  // Rendered in its own cascade layer, declared before Tailwind utilities in
  // site.css, so utility classes can override PrimeNG styles.
  cssLayer: { name: 'primeng' },
} as const;
