import app from 'flarum/admin/app';
import Extend from 'flarum/common/extenders';
import type AdminPage from 'flarum/admin/components/AdminPage';

const isBoolSettingEnabled = (page: AdminPage<any>, key: string): boolean => {
  const value = page.setting(key)();
  return !!value && value !== '0';
};

const isWebPanelEnabled = (page: AdminPage<any>): boolean => isBoolSettingEnabled(page, 'huseyinfiliz-sticky-title.web_scrubber_title');

const isMobileHeaderEnabled = (page: AdminPage<any>): boolean => isBoolSettingEnabled(page, 'huseyinfiliz-sticky-title.mobile_header_enabled');

export default [
  new Extend.Admin()
    .tab(
      () => ({
        id: 'display',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.tabs.display'),
        icon: 'fas fa-thumbtack',
      }),
      30
    )
    .tab(
      () => ({
        id: 'integrations',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.tabs.integrations'),
        icon: 'fas fa-puzzle-piece',
      }),
      20
    )
    .section(
      () => ({
        id: 'desktop',
        tab: 'display',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.web_section_title'),
        description: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.web_section_description'),
        icon: 'fas fa-desktop',
      }),
      30
    )
    .section(
      () => ({
        id: 'mobile',
        tab: 'display',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.mobile_section_title'),
        description: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.mobile_section_description'),
        icon: 'fas fa-mobile-alt',
      }),
      20
    )
    .section(
      () => ({
        id: 'scrubber',
        tab: 'display',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.scrubber_section_title'),
        description: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.scrubber_section_description'),
        icon: 'fas fa-sliders-h',
      }),
      10
    )
    .section(
      () => ({
        id: 'integrations',
        tab: 'integrations',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.integrations_section_title'),
        description: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.integrations_section_description'),
        icon: 'fas fa-plug',
      }),
      10
    )
    .setting(
      () => ({
        setting: 'huseyinfiliz-sticky-title.web_scrubber_title',
        section: 'desktop',
        type: 'boolean',
        default: '1',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.web_scrubber_title_label'),
        help: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.web_scrubber_title_help'),
      }),
      20
    )
    .setting(
      () => ({
        setting: 'huseyinfiliz-sticky-title.tag_color_style',
        section: 'desktop',
        type: 'select',
        default: 'background',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.tag_color_style_label'),
        help: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.tag_color_style_help'),
        options: {
          background: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.tag_color_style_options.background'),
          text: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.tag_color_style_options.text'),
          border: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.tag_color_style_options.border'),
        },
        visibleWhen: isWebPanelEnabled,
      }),
      10
    )
    .setting(
      () => ({
        setting: 'huseyinfiliz-sticky-title.mobile_header_enabled',
        section: 'mobile',
        type: 'boolean',
        default: '1',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.mobile_header_enabled_label'),
        help: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.mobile_header_enabled_help'),
      }),
      20
    )
    .setting(
      () => ({
        setting: 'huseyinfiliz-sticky-title.mobile_scroll_direction',
        section: 'mobile',
        type: 'select',
        default: 'always',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.mobile_scroll_label'),
        help: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.mobile_scroll_help'),
        options: {
          always: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.mobile_scroll_options.always'),
          scroll_down: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.mobile_scroll_options.scroll_down'),
          scroll_up: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.mobile_scroll_options.scroll_up'),
        },
        visibleWhen: isMobileHeaderEnabled,
      }),
      10
    )
    .setting(
      () => ({
        setting: 'huseyinfiliz-sticky-title.scrubber_replace_mobile',
        section: 'scrubber',
        type: 'boolean',
        default: '1',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.scrubber_replace_mobile_label'),
        help: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.scrubber_replace_mobile_help'),
      }),
      30
    )
    .setting(
      () => ({
        setting: 'huseyinfiliz-sticky-title.scrubber_replace_tablet',
        section: 'scrubber',
        type: 'boolean',
        default: '1',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.scrubber_replace_tablet_label'),
        help: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.scrubber_replace_tablet_help'),
      }),
      20
    )
    .setting(
      () => ({
        setting: 'huseyinfiliz-sticky-title.scrubber_replace_desktop',
        section: 'scrubber',
        type: 'boolean',
        default: '1',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.scrubber_replace_desktop_label'),
        help: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.scrubber_replace_desktop_help'),
      }),
      10
    )
    .setting(
      () => ({
        setting: 'huseyinfiliz-sticky-title.fof_pages_header',
        section: 'integrations',
        type: 'boolean',
        default: '1',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.fof_pages_header_label'),
        help: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.fof_pages_header_help'),
      }),
      20
    )
    .setting(
      () => ({
        setting: 'huseyinfiliz-sticky-title.blog_header',
        section: 'integrations',
        type: 'boolean',
        default: '1',
        label: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.blog_header_label'),
        help: app.translator.trans('huseyinfiliz-sticky-title.admin.settings.blog_header_help'),
      }),
      10
    ),
];
