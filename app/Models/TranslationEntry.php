<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $source_hash
 * @property string $source_locale
 * @property string $target_locale
 * @property string $source_text
 * @property string $translated_text
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['source_hash', 'source_locale', 'target_locale', 'source_text', 'translated_text'])]
class TranslationEntry extends Model {}
