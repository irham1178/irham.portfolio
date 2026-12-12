<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $platform
 * @property string|null $value
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['platform', 'value'])]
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
     * @return array<string, string|null>
     */
    public static function asMap(): array
    {
        $stored = self::query()->pluck('value', 'platform')->all();
        $map = [];

        foreach (self::PLATFORMS as $platform) {
            $value = $stored[$platform] ?? null;
            $map[$platform] = is_string($value) ? $value : null;
        }

        return $map;
    }
}
