export const MOBILE_MEDIA_QUERY = '(max-width: 767.98px)';

export type TagColorStyle = 'background' | 'text' | 'border';

export const VALID_MOBILE_SCROLL_MODES = ['always', 'scroll_down', 'scroll_up'] as const;
export type ActiveMobileScrollMode = (typeof VALID_MOBILE_SCROLL_MODES)[number];

const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  }
  return window.innerWidth <= 767;
}

export function onMobileMediaChange(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }

  const mql = window.matchMedia(MOBILE_MEDIA_QUERY);
  const handler = () => callback();

  if (typeof mql.addEventListener === 'function') {
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }

  return () => {};
}

export function normalizeTagColorStyle(style: unknown): TagColorStyle {
  if (style === 'text' || style === 'border' || style === 'background') {
    return style;
  }
  return 'background';
}

export function isActiveMobileScrollMode(mode: unknown): mode is ActiveMobileScrollMode {
  return mode === 'always' || mode === 'scroll_down' || mode === 'scroll_up';
}

export function getColorStyle(tagColorStyle: unknown, color: string): Record<string, string> {
  const style = normalizeTagColorStyle(tagColorStyle);
  const safeColor = HEX_COLOR_PATTERN.test(color) ? color : '#888';

  if (style === 'background') {
    return {
      backgroundColor: safeColor,
      color: '#fff',
      border: 'none',
    };
  }

  if (style === 'text') {
    return {
      color: safeColor,
      backgroundColor: 'transparent',
      border: '1px solid var(--control-bg)',
    };
  }

  return {
    border: `2px solid ${safeColor}`,
    color: 'var(--text-color)',
    backgroundColor: 'transparent',
  };
}
