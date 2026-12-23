import type Discussion from 'flarum/common/models/Discussion';
import app from 'flarum/forum/app';
import { isMobile } from './mobile';

let pageTitleObserver: MutationObserver | null = null;

export function addBlogTitleToHeader(discussion: Discussion | null | undefined): void {
  if (!isMobile() || !discussion) return;

  const blogTitleText = discussion.title();
  if (!blogTitleText) return;

  const titleControlButton = document.querySelector('.App-titleControl .Dropdown-toggle');
  if (!titleControlButton) return;

  const originalLabel = titleControlButton.querySelector<HTMLElement>('.Button-label');
  const originalCaret = titleControlButton.querySelector<HTMLElement>('.Button-caret');
  if (originalLabel) originalLabel.style.display = 'none';
  if (originalCaret) originalCaret.style.display = 'none';

  const trimmedTitle = blogTitleText.trim();
  const existingTitleText = titleControlButton.querySelector('.PageTitle-text');
  if (existingTitleText) {
    existingTitleText.textContent = trimmedTitle;
    return;
  }

  const titleElement = document.createElement('div');
  titleElement.className = 'PageTitle-container';

  const titleSpan = document.createElement('span');
  titleSpan.className = 'PageTitle-text';
  titleSpan.textContent = trimmedTitle;

  const sortIcon = document.createElement('i');
  sortIcon.className = 'fas fa-sort PageTitle-sortIcon';

  titleElement.appendChild(titleSpan);
  titleElement.appendChild(sortIcon);
  titleControlButton.prepend(titleElement);
}

export function cleanupBlogHeaderTitle(): void {
  const titleControlButton = document.querySelector('.App-titleControl .Dropdown-toggle');
  if (!titleControlButton) return;

  titleControlButton.querySelector('.PageTitle-container')?.remove();

  const originalLabel = titleControlButton.querySelector<HTMLElement>('.Button-label');
  const originalCaret = titleControlButton.querySelector<HTMLElement>('.Button-caret');
  if (originalLabel) originalLabel.style.display = '';
  if (originalCaret) originalCaret.style.display = '';
}

export function isFofPage(): boolean {
  const currentRoute = app.current?.get('routeName');
  return currentRoute === 'page' || (typeof currentRoute === 'string' && currentRoute.startsWith('page.'));
}

function applyPageTitle(): boolean {
  const pageTitle = document.querySelector('.PageHero-title, h1.PageHero-title, .Page-title');
  const appNavigation = document.querySelector('#app-navigation .Navigation');

  if (!pageTitle || !appNavigation) return false;

  const titleText = pageTitle.textContent?.trim() || '';
  const existingTitle = appNavigation.querySelector('.PageTitle.Navigation-title');
  if (existingTitle) {
    existingTitle.textContent = titleText;
    return true;
  }

  const titleElement = document.createElement('div');
  titleElement.className = 'PageTitle Navigation-title';
  titleElement.textContent = titleText;

  const backButton = appNavigation.querySelector('.Navigation-back');
  if (backButton && backButton.parentNode) {
    backButton.parentNode.insertBefore(titleElement, backButton.nextSibling);
  } else {
    appNavigation.insertBefore(titleElement, appNavigation.firstChild);
  }

  return true;
}

export function cleanupPageTitle(): void {
  if (pageTitleObserver) {
    pageTitleObserver.disconnect();
    pageTitleObserver = null;
  }

  const appNavigation = document.querySelector('#app-navigation .Navigation');
  if (appNavigation) {
    appNavigation.querySelector('.PageTitle.Navigation-title')?.remove();
  }
}

export function addPageTitle(): void {
  if (!isMobile() || !(app.forum?.attribute<boolean>('stickyTitleFofPagesHeader') ?? true) || !isFofPage()) {
    cleanupPageTitle();
    return;
  }

  if (pageTitleObserver) {
    pageTitleObserver.disconnect();
    pageTitleObserver = null;
  }

  if (applyPageTitle()) return;

  pageTitleObserver = new MutationObserver(() => {
    if (applyPageTitle()) {
      pageTitleObserver?.disconnect();
      pageTitleObserver = null;
    }
  });

  pageTitleObserver.observe(document.body, { childList: true, subtree: true });
}
