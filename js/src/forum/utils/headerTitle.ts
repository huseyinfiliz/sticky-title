import type Discussion from 'flarum/common/models/Discussion';
import app from 'flarum/forum/app';
import { isMobile } from './mobile';

const PAGE_TITLE_OBSERVER_TIMEOUT_MS = 5000;

let pageTitleObserver: MutationObserver | null = null;
let pageTitleObserverTimeout: ReturnType<typeof setTimeout> | null = null;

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

  const titleElement = document.createElement('span');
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

export function isBlogArticleRoute(): boolean {
  const currentRoute = app.current?.get('routeName');
  return typeof currentRoute === 'string' && (currentRoute === 'blogArticle' || currentRoute.startsWith('blogArticle.'));
}

export function isFofPage(): boolean {
  const currentRoute = app.current?.get('routeName');
  return currentRoute === 'page' || (typeof currentRoute === 'string' && currentRoute.startsWith('page.'));
}

function disconnectPageTitleObserver(): void {
  if (pageTitleObserver) {
    pageTitleObserver.disconnect();
    pageTitleObserver = null;
  }

  if (pageTitleObserverTimeout !== null) {
    clearTimeout(pageTitleObserverTimeout);
    pageTitleObserverTimeout = null;
  }
}

function applyPageTitle(): boolean {
  const container = document.getElementById('content') || document;
  const pageTitle = container.querySelector('.PageHero-title, h1.PageHero-title, .Page-title');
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
  disconnectPageTitleObserver();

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

  disconnectPageTitleObserver();

  if (applyPageTitle()) return;

  const observerRoot = document.getElementById('content') || document.documentElement;

  pageTitleObserver = new MutationObserver(() => {
    if (applyPageTitle()) {
      disconnectPageTitleObserver();
    }
  });

  pageTitleObserver.observe(observerRoot, { childList: true, subtree: true });

  pageTitleObserverTimeout = setTimeout(() => {
    disconnectPageTitleObserver();
  }, PAGE_TITLE_OBSERVER_TIMEOUT_MS);
}
