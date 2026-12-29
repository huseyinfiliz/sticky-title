import type Mithril from 'mithril';
import Component, { type ComponentAttrs } from 'flarum/common/Component';
import Icon from 'flarum/common/components/Icon';
import Link from 'flarum/common/components/Link';
import type Discussion from 'flarum/common/models/Discussion';
import app from 'flarum/forum/app';
import { getColorStyle, normalizeTagColorStyle } from '../utils/mobile';

interface TagModel {
  id?(): string;
  name(): string;
  slug(): string;
  color(): string | null;
  icon(): string | null;
  isChild(): boolean;
}

interface RecipientUserModel {
  id(): string;
  username(): string;
  slug?(): string;
  displayName(): string;
}

interface RecipientGroupModel {
  id(): string;
  namePlural(): string;
}

export interface StickyTitleDiscussion extends Discussion {
  tags?(): (TagModel | undefined)[];
  recipientUsers?(): (RecipientUserModel | undefined)[];
  recipientGroups?(): (RecipientGroupModel | undefined)[];
}

export interface IStickyTitlePanelAttrs extends ComponentAttrs {
  discussion: StickyTitleDiscussion;
  onScrollToFirst: () => void;
  tagColorStyle: string;
}

export default class StickyTitlePanel extends Component<IStickyTitlePanelAttrs> {
  view() {
    const { discussion, onScrollToFirst } = this.attrs;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest('a')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onScrollToFirst();
      }
    };

    return (
      <div className="StickyTitlePanel">
        <div className="StickyTitlePanel-container" role="button" tabIndex={0} onclick={onScrollToFirst} onkeydown={handleKeyDown}>
          <div className="StickyTitlePanel-header">
            <div className="StickyTitlePanel-label">{discussion.title()}</div>
          </div>
          <div className="StickyTitlePanel-content">{this.renderContent()}</div>
        </div>
      </div>
    );
  }

  protected renderContent(): Mithril.Children {
    const { discussion } = this.attrs;
    const recipientUsers = (discussion.recipientUsers?.() || []).filter((user): user is RecipientUserModel => !!user);
    const recipientGroups = (discussion.recipientGroups?.() || []).filter((group): group is RecipientGroupModel => !!group);

    if (recipientUsers.length > 0 || recipientGroups.length > 0) {
      return this.renderRecipients(recipientUsers, recipientGroups);
    }

    const tags = (discussion.tags?.() || []).filter((tag): tag is TagModel => !!tag);
    if (tags.length > 0) {
      return this.renderTags(tags);
    }

    return this.renderMeta();
  }

  protected renderRecipients(recipientUsers: RecipientUserModel[], recipientGroups: RecipientGroupModel[]): Mithril.Children {
    const tagColorStyle = normalizeTagColorStyle(this.attrs.tagColorStyle);

    return (
      <div className="StickyTitlePanel-recipients">
        {recipientUsers.length > 0 && (
          <div className="StickyTitlePanel-users">
            {recipientUsers.map((user) => (
              <Link
                key={user.id()}
                href={app.route('user', { username: user.slug?.() ?? user.username() })}
                className="RecipientLabel RecipientLabel--user"
                style={getColorStyle(tagColorStyle, '#3498db')}
                onclick={(e: MouseEvent) => e.stopPropagation()}
              >
                <Icon name="fas fa-user" className="RecipientLabel-icon" />
                <span className="RecipientLabel-text">{user.displayName()}</span>
              </Link>
            ))}
          </div>
        )}
        {recipientGroups.length > 0 && (
          <div className="StickyTitlePanel-groups">
            {recipientGroups.map((group) => (
              <span key={group.id()} className="RecipientLabel RecipientLabel--group" style={getColorStyle(tagColorStyle, '#9b59b6')}>
                <Icon name="fas fa-users" className="RecipientLabel-icon" />
                <span className="RecipientLabel-text">{group.namePlural()}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

  protected renderTags(tags: TagModel[]): Mithril.Children {
    const tagColorStyle = normalizeTagColorStyle(this.attrs.tagColorStyle);

    return (
      <div className={`StickyTitlePanel-tags tag-style-${tagColorStyle}`}>
        {tags.map((tag) => {
          const className = ['TagLabel', tag.isChild() && 'TagLabel--child'].filter(Boolean).join(' ');
          const icon = tag.icon();

          return (
            <Link
              key={tag.id?.() ?? tag.slug()}
              href={app.route('tag', { tags: tag.slug() })}
              style={getColorStyle(tagColorStyle, tag.color() || '#888')}
              className={className}
              onclick={(e: MouseEvent) => e.stopPropagation()}
            >
              {icon && (
                <span className="TagLabel-icon">
                  <Icon name={icon} />
                </span>
              )}
              <span className="TagLabel-text">{tag.name()}</span>
            </Link>
          );
        })}
      </div>
    );
  }

  protected renderMeta(): Mithril.Children {
    return (
      <div className="StickyTitlePanel-meta">
        <span className="StickyTitlePanel-arrow">
          <Icon name="fas fa-arrow-up" />
        </span>
        <span>{app.translator.trans('core.forum.post_scrubber.original_post_link')}</span>
      </div>
    );
  }
}
