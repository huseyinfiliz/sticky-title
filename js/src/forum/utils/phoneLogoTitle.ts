const ACTIVE_CLASS = 'StickyTitle--active';
const BUTTON_CLASS = 'StickyTitle-phoneLogoTitle';
const TEXT_CLASS = 'StickyTitle-phoneLogoTitle-text';

let currentClickHandler: (() => void) | null = null;

function getPhoneLogoContainer(): HTMLElement | null {
  return document.querySelector<HTMLElement>('#app.App--phoneHeaderLogo > .App-phoneLogo');
}

export function syncPhoneLogoTitle(title: string | null | undefined, active: boolean, onClick?: () => void): void {
  const container = getPhoneLogoContainer();
  if (!container) return;

  const trimmed = title?.trim() ?? '';
  if (!trimmed) {
    cleanupPhoneLogoTitle();
    return;
  }

  let button = container.querySelector<HTMLButtonElement>(`.${BUTTON_CLASS}`);
  if (!button) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = BUTTON_CLASS;

    const textSpan = document.createElement('span');
    textSpan.className = TEXT_CLASS;
    button.appendChild(textSpan);

    button.addEventListener('click', (event) => {
      event.preventDefault();
      currentClickHandler?.();
    });

    container.appendChild(button);
  }

  currentClickHandler = onClick ?? null;

  const textSpan = button.querySelector<HTMLElement>(`.${TEXT_CLASS}`);
  if (textSpan && textSpan.textContent !== trimmed) {
    textSpan.textContent = trimmed;
  }

  button.title = trimmed;
  button.setAttribute('aria-label', trimmed);
  button.setAttribute('aria-hidden', active ? 'false' : 'true');
  button.tabIndex = active ? 0 : -1;

  const logoLink = container.querySelector<HTMLElement>(':scope > a');
  if (logoLink) {
    logoLink.setAttribute('aria-hidden', active ? 'true' : 'false');
    logoLink.tabIndex = active ? -1 : 0;
  }

  container.classList.toggle(ACTIVE_CLASS, active);
}

export function cleanupPhoneLogoTitle(): void {
  currentClickHandler = null;

  const container = getPhoneLogoContainer();
  if (!container) return;

  container.classList.remove(ACTIVE_CLASS);
  container.querySelector(`.${BUTTON_CLASS}`)?.remove();

  const logoLink = container.querySelector<HTMLElement>(':scope > a');
  if (logoLink) {
    logoLink.removeAttribute('aria-hidden');
    logoLink.removeAttribute('tabindex');
  }
}
