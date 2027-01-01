<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $platform
 * @property string|null $value
 * @property int $sort_order
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['platform', 'value', 'sort_order'])]
class SocialLink extends Model
{
    /** @var list<string> */
    public const PLATFORMS = [
        'linkedin',
        'github',
        'instagram',
        'whatsapp',
        'gmail',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'sort_order' => 'integer',
        ];
    }

    /**
     * @return list<string>
     */
    public static function orderedPlatforms(): array
    {
        $stored = self::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->pluck('platform')
            ->all();

        $ordered = array_values(array_intersect($stored, self::PLATFORMS));

        foreach (self::PLATFORMS as $platform) {
            if (! in_array($platform, $ordered, true)) {
                $ordered[] = $platform;
            }
        }

        return $ordered;
    }

    /**
     * @return array<string, string|null>
     */
    public static function asMap(): array
    {
        $stored = self::query()->pluck('value', 'platform')->all();
        $map = [];

        foreach (self::orderedPlatforms() as $platform) {
            $value = $stored[$platform] ?? null;
            $map[$platform] = is_string($value) ? $value : null;
        }

        return $map;
    }
}
