export const MOBILE_MEDIA_QUERY = '(max-width: 767.98px)';
export const TABLET_MEDIA_QUERY = '(min-width: 768px) and (max-width: 991.98px)';
export const DESKTOP_MEDIA_QUERY = '(min-width: 992px)';
const TABLET_MAX_MEDIA_QUERY = '(max-width: 991.98px)';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type TagColorStyle = 'background' | 'text' | 'border';

export const VALID_MOBILE_SCROLL_MODES = ['always', 'scroll_down', 'scroll_up'] as const;
export type ActiveMobileScrollMode = (typeof VALID_MOBILE_SCROLL_MODES)[number];

const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function getDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  if (typeof window.matchMedia === 'function') {
    if (window.matchMedia(MOBILE_MEDIA_QUERY).matches) return 'mobile';
    if (window.matchMedia(TABLET_MEDIA_QUERY).matches) return 'tablet';
    return 'desktop';
  }
  if (window.innerWidth <= 767) return 'mobile';
  if (window.innerWidth <= 991) return 'tablet';
  return 'desktop';
}

export function isMobile(): boolean {
  return getDeviceType() === 'mobile';
}

export function onViewportMediaChange(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }

  const queries = [MOBILE_MEDIA_QUERY, TABLET_MAX_MEDIA_QUERY];
  const listeners: Array<{ mql: MediaQueryList; handler: () => void }> = [];

  for (const query of queries) {
    const mql = window.matchMedia(query);
    if (typeof mql.addEventListener === 'function') {
      const handler = () => callback();
      mql.addEventListener('change', handler);
      listeners.push({ mql, handler });
    }
  }

  return () => {
    for (const { mql, handler } of listeners) {
      mql.removeEventListener('change', handler);
    }
  };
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
