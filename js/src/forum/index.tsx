import type Mithril from 'mithril';
import { extend } from 'flarum/common/extend';
import type Discussion from 'flarum/common/models/Discussion';
import type ItemList from 'flarum/common/utils/ItemList';
import app from 'flarum/forum/app';
import type DiscussionPage from 'flarum/forum/components/DiscussionPage';
import type PostStream from 'flarum/forum/components/PostStream';
import StickyTitlePanel, { type StickyTitleDiscussion } from './components/StickyTitlePanel';
import extendScrubber from './extendScrubber';
import { addBlogTitleToHeader, addPageTitle, cleanupBlogHeaderTitle, cleanupPageTitle, isFofPage } from './utils/headerTitle';
import { isMobile } from './utils/mobile';

interface PostStreamWithDiscussion extends PostStream {
  attrs: PostStream['attrs'] & {
    discussion?: Discussion | null;
  };
}

app.initializers.add('huseyinfiliz-sticky-title', () => {
  extendScrubber();

  extend('flarum/forum/components/PostStream', 'oncreate', function (this: PostStreamWithDiscussion) {
    if (isMobile() && (app.forum?.attribute<boolean>('stickyTitleBlogHeader') ?? true) && app.current?.get('routeName')?.startsWith('blogArticle')) {
      addBlogTitleToHeader(this.attrs.discussion);
    } else {
      cleanupBlogHeaderTitle();
    }
  });

  extend('flarum/forum/components/PostStream', 'onupdate', function (this: PostStreamWithDiscussion) {
    if (isMobile() && (app.forum?.attribute<boolean>('stickyTitleBlogHeader') ?? true) && app.current?.get('routeName')?.startsWith('blogArticle')) {
      addBlogTitleToHeader(this.attrs.discussion);
    }
  });

  extend('flarum/forum/components/PostStream', 'onremove', () => {
    cleanupBlogHeaderTitle();
    cleanupPageTitle();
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
    const showWebTitle = app.forum.attribute<boolean>('stickyTitleWebScrubber');
    if (!showWebTitle || isMobile()) return;

    const discussion = this.discussion as StickyTitleDiscussion | null;
    if (!discussion) return;

    const tagColorStyle = app.forum.attribute<string>('stickyTitleTagColorStyle') || 'background';

    items.add(
      'sticky-title',
      <StickyTitlePanel discussion={discussion} onScrollToFirst={() => this.stream?.goToFirst()} tagColorStyle={tagColorStyle} />,
      1
    );
  });
});
