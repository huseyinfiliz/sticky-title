<?php

/*
 * This file is part of huseyinfiliz/sticky-title.
 *
 * Copyright (c) 2025-2026 Hüseyin Filiz.
 *
 * For the full copyright and license information, please view the
 * LICENSE.md
 * file that was distributed with this source code.
 */

use Illuminate\Database\Schema\Builder;

return [
    'up' => function (Builder $schema): void {
        $connection = $schema->getConnection();
        $settings = $connection->table('settings');

        $mobileEnabledKey = 'huseyinfiliz-sticky-title.mobile_header_enabled';
        $mobileScrollKey = 'huseyinfiliz-sticky-title.mobile_scroll_direction';

        $hasMobileEnabled = (clone $settings)->where('key', $mobileEnabledKey)->exists();
        $legacyDirection = (clone $settings)->where('key', $mobileScrollKey)->value('value');

        if (! $hasMobileEnabled) {
            if ($legacyDirection === 'never') {
                (clone $settings)->insert([
                    'key' => $mobileEnabledKey,
                    'value' => '0',
                ]);
                (clone $settings)
                    ->where('key', $mobileScrollKey)
                    ->update(['value' => 'always']);
            } elseif ($legacyDirection !== null) {
                (clone $settings)->insert([
                    'key' => $mobileEnabledKey,
                    'value' => '1',
                ]);
            }
        }

        $legacyScrubberKey = 'huseyinfiliz-sticky-title.scrubber_replace_original';
        $legacyScrubber = (clone $settings)->where('key', $legacyScrubberKey)->value('value');

        if ($legacyScrubber !== null) {
            $map = match ($legacyScrubber) {
                'both' => ['mobile' => '1', 'tablet' => '1', 'desktop' => '1'],
                'mobile' => ['mobile' => '1', 'tablet' => '0', 'desktop' => '0'],
                'desktop' => ['mobile' => '0', 'tablet' => '1', 'desktop' => '1'],
                'never' => ['mobile' => '0', 'tablet' => '0', 'desktop' => '0'],
                default => ['mobile' => '1', 'tablet' => '1', 'desktop' => '1'],
            };

            foreach ($map as $device => $value) {
                $key = "huseyinfiliz-sticky-title.scrubber_replace_{$device}";
                if (! (clone $settings)->where('key', $key)->exists()) {
                    (clone $settings)->insert([
                        'key' => $key,
                        'value' => $value,
                    ]);
                }
            }

            (clone $settings)->where('key', $legacyScrubberKey)->delete();
        }
    },

    'down' => function (Builder $schema): void {
        $connection = $schema->getConnection();
        $settings = $connection->table('settings');

        $mobileEnabledKey = 'huseyinfiliz-sticky-title.mobile_header_enabled';
        $mobileScrollKey = 'huseyinfiliz-sticky-title.mobile_scroll_direction';

        $mobileEnabled = (clone $settings)->where('key', $mobileEnabledKey)->value('value');
        if ($mobileEnabled === '0') {
            (clone $settings)->updateOrInsert(
                ['key' => $mobileScrollKey],
                ['value' => 'never']
            );
        }
        (clone $settings)->where('key', $mobileEnabledKey)->delete();

        $mobile = ((clone $settings)->where('key', 'huseyinfiliz-sticky-title.scrubber_replace_mobile')->value('value') ?? '1') === '1';
        $tablet = ((clone $settings)->where('key', 'huseyinfiliz-sticky-title.scrubber_replace_tablet')->value('value') ?? '1') === '1';
        $desktop = ((clone $settings)->where('key', 'huseyinfiliz-sticky-title.scrubber_replace_desktop')->value('value') ?? '1') === '1';

        $legacyValue = match (true) {
            $mobile && ($tablet || $desktop) => 'both',
            $mobile => 'mobile',
            $tablet || $desktop => 'desktop',
            default => 'never',
        };

        (clone $settings)->updateOrInsert(
            ['key' => 'huseyinfiliz-sticky-title.scrubber_replace_original'],
            ['value' => $legacyValue]
        );

        (clone $settings)->whereIn('key', [
            'huseyinfiliz-sticky-title.scrubber_replace_mobile',
            'huseyinfiliz-sticky-title.scrubber_replace_tablet',
            'huseyinfiliz-sticky-title.scrubber_replace_desktop',
        ])->delete();
    },
];
