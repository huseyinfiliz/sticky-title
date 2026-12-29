import type Mithril from 'mithril';
import { extend, override } from 'flarum/common/extend';
import Icon from 'flarum/common/components/Icon';
import ScrollListener from 'flarum/common/utils/ScrollListener';
import type ItemList from 'flarum/common/utils/ItemList';
import app from 'flarum/forum/app';
import type PostStreamScrubber from 'flarum/forum/components/PostStreamScrubber';
import { type ActiveMobileScrollMode, getDeviceType, isActiveMobileScrollMode, isMobile } from './utils/mobile';

interface StickyTitleScrubber extends PostStreamScrubber {
  showingTitle?: boolean;
  stickyTitleLastDiscussionId?: string;
  stickyTitleLastScrollTop?: number;
  stickyTitleScrollListener?: ScrollListener;
}

const MOBILE_SHOW_THRESHOLD = 100;

function getActiveMobileScrollMode(): ActiveMobileScrollMode | null {
  const enabled = app.forum.attribute<boolean>('stickyTitleMobileHeaderEnabled') ?? true;
  if (!enabled) return null;

  const direction = app.forum.attribute<string>('stickyTitleMobileScroll');
  return isActiveMobileScrollMode(direction) ? direction : null;
}

export default function extendScrubber(): void {
  override('flarum/forum/components/PostStreamScrubber', 'firstPostLabel', function (this: StickyTitleScrubber, original: () => Mithril.Children) {
    const device = getDeviceType();
    const shouldReplace =
      device === 'mobile'
        ? (app.forum.attribute<boolean>('stickyTitleScrubberReplaceMobile') ?? true)
        : device === 'tablet'
          ? (app.forum.attribute<boolean>('stickyTitleScrubberReplaceTablet') ?? true)
          : (app.forum.attribute<boolean>('stickyTitleScrubberReplaceDesktop') ?? true);
    const discussion = this.attrs.stream?.discussion;

    if (shouldReplace && discussion) {
      const title = discussion.title();
      return (
        <span className="ScrubberTitle" title={title}>
          {title}
        </span>
      );
    }

    return original();
  });

  extend('flarum/forum/components/PostStreamScrubber', 'viewItems', function (this: StickyTitleScrubber, items: ItemList<Mithril.Children>) {
    const mobileScrollDirection = getActiveMobileScrollMode();
    const discussion = this.attrs.stream?.discussion;

    if (!mobileScrollDirection || !discussion || !items.has('toggle')) return;

    const existing = items.get('toggle') as Mithril.Vnode<Record<string, any>, any> | undefined;
    const existingAttrs = existing && typeof existing === 'object' && existing.attrs ? existing.attrs : {};

    items.setContent(
      'toggle',
      <button
        type={existingAttrs.type || 'button'}
        data-toggle={existingAttrs['data-toggle'] || 'dropdown'}
        {...existingAttrs}
        className={existingAttrs.className || 'Button Dropdown-toggle'}
      >
        <span className="MobileOriginalContent">
          {this.viewingText()} <Icon name="fas fa-sort" />
        </span>
        <span className="MobileStickyTitle">{discussion.title()}</span>
      </button>
    );
  });

  extend('flarum/forum/components/PostStreamScrubber', 'oninit', function (this: StickyTitleScrubber) {
    this.showingTitle = false;
    this.stickyTitleLastScrollTop = 0;

    const discussionId = this.attrs.stream?.discussion?.id();
    if (discussionId) {
      this.stickyTitleLastDiscussionId = discussionId;
    }
  });

  extend('flarum/forum/components/PostStreamScrubber', 'view', function (this: StickyTitleScrubber, vnode: Mithril.Vnode<any>) {
    if (!isMobile()) return;

    if (!getActiveMobileScrollMode() || !this.attrs.stream?.discussion) return;

    if (vnode?.attrs && this.showingTitle) {
      vnode.attrs.className = `${vnode.attrs.className || ''} showing-title`.trim();
    }
  });

  extend('flarum/forum/components/PostStreamScrubber', 'oncreate', function (this: StickyTitleScrubber) {
    const mobileScrollDirection = getActiveMobileScrollMode();
    const discussion = this.attrs.stream?.discussion;

    if (!mobileScrollDirection || !discussion) return;

    this.stickyTitleScrollListener?.stop();

    this.stickyTitleScrollListener = new ScrollListener((top: number) => {
      if (!this.element?.isConnected) return;

      if (!isMobile()) {
        if (this.showingTitle) {
          this.showingTitle = false;
          this.element.classList.remove('showing-title');
        }
        return;
      }

      const scrollTop = Math.max(0, top ?? window.scrollY ?? document.documentElement.scrollTop);
      const lastTop = this.stickyTitleLastScrollTop ?? 0;

      let shouldShowTitle = false;
      if (scrollTop > MOBILE_SHOW_THRESHOLD) {
        if (mobileScrollDirection === 'always') {
          shouldShowTitle = true;
        } else if (scrollTop === lastTop) {
          shouldShowTitle = !!this.showingTitle;
        } else {
          const direction = scrollTop > lastTop ? 'down' : 'up';
          shouldShowTitle =
            (mobileScrollDirection === 'scroll_down' && direction === 'down') || (mobileScrollDirection === 'scroll_up' && direction === 'up');
        }
      }

      this.stickyTitleLastScrollTop = scrollTop;

      if (this.showingTitle !== shouldShowTitle) {
        this.showingTitle = shouldShowTitle;
        this.element.classList.toggle('showing-title', shouldShowTitle);
      }
    });

    this.stickyTitleScrollListener.start();
  });

  extend('flarum/forum/components/PostStreamScrubber', 'onremove', function (this: StickyTitleScrubber) {
    this.stickyTitleScrollListener?.stop();
    this.stickyTitleScrollListener = undefined;
  });
}
