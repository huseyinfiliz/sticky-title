export const MOBILE_BREAKPOINT = 767;

export function isMobile(): boolean {
  return window.innerWidth <= MOBILE_BREAKPOINT;
}

export function getColorStyle(tagColorStyle: string, color: string): Record<string, string> {
  if (tagColorStyle === 'background') {
    return {
      backgroundColor: color,
      color: '#fff',
      border: 'none',
    };
  }

  if (tagColorStyle === 'text') {
    return {
      color,
      backgroundColor: 'transparent',
      border: '1px solid var(--control-bg)',
    };
  }

  if (tagColorStyle === 'border') {
    return {
      border: `2px solid ${color}`,
      color: 'var(--text-color)',
      backgroundColor: 'transparent',
    };
  }

  return {};
}
