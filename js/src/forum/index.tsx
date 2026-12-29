import type Mithril from 'mithril';
import { extend } from 'flarum/common/extend';
import type Discussion from 'flarum/common/models/Discussion';
import type ItemList from 'flarum/common/utils/ItemList';
import app from 'flarum/forum/app';
import type DiscussionPage from 'flarum/forum/components/DiscussionPage';
import type PostStream from 'flarum/forum/components/PostStream';
import StickyTitlePanel, { type IStickyTitlePanelAttrs, type StickyTitleDiscussion } from './components/StickyTitlePanel';
import extendScrubber from './extendScrubber';
import { addBlogTitleToHeader, addPageTitle, cleanupBlogHeaderTitle, cleanupPageTitle, isBlogArticleRoute, isFofPage } from './utils/headerTitle';
import {
  DESKTOP_MEDIA_QUERY,
  type DeviceType,
  getColorStyle,
  getDeviceType,
  isMobile,
  MOBILE_MEDIA_QUERY,
  normalizeTagColorStyle,
  onMobileMediaChange,
  onViewportMediaChange,
  TABLET_MEDIA_QUERY,
} from './utils/mobile';

export {
  StickyTitlePanel,
  DESKTOP_MEDIA_QUERY,
  getColorStyle,
  getDeviceType,
  isMobile,
  MOBILE_MEDIA_QUERY,
  normalizeTagColorStyle,
  onMobileMediaChange,
  onViewportMediaChange,
  TABLET_MEDIA_QUERY,
};
export type { DeviceType, IStickyTitlePanelAttrs, StickyTitleDiscussion };

interface PostStreamWithDiscussion extends PostStream {
  attrs: PostStream['attrs'] & {
    discussion?: Discussion | null;
  };
}

let mediaChangeUnsubscribe: (() => void) | null = null;

app.initializers.add('huseyinfiliz-sticky-title', () => {
  extendScrubber();

  mediaChangeUnsubscribe?.();
  mediaChangeUnsubscribe = onViewportMediaChange(() => {
    m.redraw();
  });

  const syncBlogHeader = (discussion: Discussion | null | undefined) => {
    if (isMobile() && (app.forum?.attribute<boolean>('stickyTitleBlogHeader') ?? true) && isBlogArticleRoute()) {
      addBlogTitleToHeader(discussion);
    } else {
      cleanupBlogHeaderTitle();
    }
  };

  extend('flarum/forum/components/PostStream', 'oncreate', function (this: PostStreamWithDiscussion) {
    syncBlogHeader(this.attrs.discussion);
  });

  extend('flarum/forum/components/PostStream', 'onupdate', function (this: PostStreamWithDiscussion) {
    syncBlogHeader(this.attrs.discussion);
  });

  extend('flarum/forum/components/PostStream', 'onremove', () => {
    cleanupBlogHeaderTitle();
  });

  extend('flarum/common/components/Page', 'oncreate', () => {
    if (isMobile() && isFofPage()) addPageTitle();
    else cleanupPageTitle();
  });

  extend('flarum/common/components/Page', 'onupdate', () => {
    if (isMobile() && isFofPage()) addPageTitle();
    else cleanupPageTitle();
  });

  extend('flarum/common/components/Page', 'onremove', () => {
    cleanupPageTitle();
  });

  extend('flarum/forum/components/DiscussionPage', 'sidebarItems', function (this: DiscussionPage, items: ItemList<Mithril.Children>) {
    const showWebTitle = app.forum?.attribute<boolean>('stickyTitleWebScrubber') ?? true;
    if (!showWebTitle || isMobile()) return;

    const discussion = this.discussion as StickyTitleDiscussion | null;
    if (!discussion) return;

    const tagColorStyle = normalizeTagColorStyle(app.forum?.attribute<string>('stickyTitleTagColorStyle'));

    items.add(
      'sticky-title',
      <StickyTitlePanel discussion={discussion} onScrollToFirst={() => this.stream?.goToFirst()} tagColorStyle={tagColorStyle} />,
      1
    );
  });
});
