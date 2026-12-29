<?php

/*
 * This file is part of huseyinfiliz/sticky-title.
 *
 * Copyright (c) 2025-2026 Hüseyin Filiz.
 *
 * For the full copyright and license information, please view the LICENSE.md
 * file that was distributed with this source code.
 */

namespace HuseyinFiliz\StickyTitle;

use Flarum\Api\Resource\ForumResource;
use Flarum\Api\Schema;
use Flarum\Extend;
use Flarum\Settings\SettingsRepositoryInterface;
use Flarum\Settings\SettingsValidator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

$resolveMobileState = static function (SettingsRepositoryInterface $settings): array {
    $rawDirection = $settings->get('huseyinfiliz-sticky-title.mobile_scroll_direction');
    $enabled = $rawDirection === 'never'
        ? false
        : (bool) $settings->get('huseyinfiliz-sticky-title.mobile_header_enabled');

    $direction = in_array($rawDirection, ['always', 'scroll_down', 'scroll_up'], true)
        ? $rawDirection
        : 'always';

    return [
        'enabled' => $enabled,
        'scroll' => $enabled ? $direction : 'never',
    ];
};

$resolveScrubberState = static function (SettingsRepositoryInterface $settings): array {
    $legacy = $settings->get('huseyinfiliz-sticky-title.scrubber_replace_original');

    if ($legacy !== null) {
        return match ($legacy) {
            'mobile' => ['mobile' => true, 'tablet' => false, 'desktop' => false],
            'desktop' => ['mobile' => false, 'tablet' => true, 'desktop' => true],
            'never' => ['mobile' => false, 'tablet' => false, 'desktop' => false],
            default => ['mobile' => true, 'tablet' => true, 'desktop' => true],
        };
    }

    return [
        'mobile' => (bool) $settings->get('huseyinfiliz-sticky-title.scrubber_replace_mobile'),
        'tablet' => (bool) $settings->get('huseyinfiliz-sticky-title.scrubber_replace_tablet'),
        'desktop' => (bool) $settings->get('huseyinfiliz-sticky-title.scrubber_replace_desktop'),
    ];
};

return [
    (new Extend\Frontend('forum'))
        ->js(__DIR__.'/js/dist/forum.js')
        ->css(__DIR__.'/less/forum.less'),

    (new Extend\Frontend('admin'))
        ->js(__DIR__.'/js/dist/admin.js')
        ->css(__DIR__.'/less/admin.less'),

    new Extend\Locales(__DIR__.'/locale'),

    (new Extend\Settings())
        ->default('huseyinfiliz-sticky-title.mobile_header_enabled', true)
        ->default('huseyinfiliz-sticky-title.mobile_scroll_direction', 'always')
        // Do not register a default for legacy `scrubber_replace_original` so runtime fallback
        // only triggers on unmigrated databases where that row still exists.
        ->default('huseyinfiliz-sticky-title.scrubber_replace_mobile', true)
        ->default('huseyinfiliz-sticky-title.scrubber_replace_tablet', true)
        ->default('huseyinfiliz-sticky-title.scrubber_replace_desktop', true)
        ->default('huseyinfiliz-sticky-title.web_scrubber_title', true)
        ->default('huseyinfiliz-sticky-title.tag_color_style', 'background')
        ->default('huseyinfiliz-sticky-title.fof_pages_header', true)
        ->default('huseyinfiliz-sticky-title.blog_header', true),

    (new Extend\ApiResource(ForumResource::class))
        ->fields(function () use ($resolveMobileState, $resolveScrubberState): array {
            $settings = resolve(SettingsRepositoryInterface::class);

            return [
                Schema\Boolean::make('stickyTitleMobileHeaderEnabled')
                    ->get(fn (): bool => $resolveMobileState($settings)['enabled']),
                Schema\Str::make('stickyTitleMobileScroll')
                    ->get(fn (): string => $resolveMobileState($settings)['scroll']),
                Schema\Boolean::make('stickyTitleScrubberReplaceMobile')
                    ->get(fn (): bool => $resolveScrubberState($settings)['mobile']),
                Schema\Boolean::make('stickyTitleScrubberReplaceTablet')
                    ->get(fn (): bool => $resolveScrubberState($settings)['tablet']),
                Schema\Boolean::make('stickyTitleScrubberReplaceDesktop')
                    ->get(fn (): bool => $resolveScrubberState($settings)['desktop']),
                Schema\Boolean::make('stickyTitleWebScrubber')
                    ->get(fn (): bool => (bool) $settings->get('huseyinfiliz-sticky-title.web_scrubber_title')),
                Schema\Str::make('stickyTitleTagColorStyle')
                    ->get(fn (): string => (string) $settings->get('huseyinfiliz-sticky-title.tag_color_style')),
                Schema\Boolean::make('stickyTitleFofPagesHeader')
                    ->get(fn (): bool => (bool) $settings->get('huseyinfiliz-sticky-title.fof_pages_header')),
                Schema\Boolean::make('stickyTitleBlogHeader')
                    ->get(fn (): bool => (bool) $settings->get('huseyinfiliz-sticky-title.blog_header')),
            ];
        }),

    (new Extend\Validator(SettingsValidator::class))
        ->configure(function ($flarumValidator, Validator $validator): void {
            $validator->addRules([
                'huseyinfiliz-sticky-title\.mobile_header_enabled' => ['sometimes', 'boolean'],
                'huseyinfiliz-sticky-title\.mobile_scroll_direction' => ['sometimes', 'string', Rule::in(['always', 'scroll_down', 'scroll_up'])],
                'huseyinfiliz-sticky-title\.scrubber_replace_mobile' => ['sometimes', 'boolean'],
                'huseyinfiliz-sticky-title\.scrubber_replace_tablet' => ['sometimes', 'boolean'],
                'huseyinfiliz-sticky-title\.scrubber_replace_desktop' => ['sometimes', 'boolean'],
                'huseyinfiliz-sticky-title\.web_scrubber_title' => ['sometimes', 'boolean'],
                'huseyinfiliz-sticky-title\.tag_color_style' => ['sometimes', 'string', Rule::in(['background', 'text', 'border'])],
                'huseyinfiliz-sticky-title\.fof_pages_header' => ['sometimes', 'boolean'],
                'huseyinfiliz-sticky-title\.blog_header' => ['sometimes', 'boolean'],
            ]);
        }),
];
