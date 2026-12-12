<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $title
 * @property string $issuer
 * @property int $year
 * @property string $image_path
 * @property string|null $credential_url
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['title', 'issuer', 'year', 'image_path', 'credential_url'])]
class Certificate extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'year' => 'integer',
        ];
    }

    public function imageUrl(): string
    {
        return '/media/'.ltrim($this->image_path, '/');
    }

    /**
     * @return array{
     *     id: int,
     *     title: string,
     *     issuer: string,
     *     year: int,
     *     image_url: string,
     *     credential_url: string|null,
     * }
     */
    public function toPayload(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'issuer' => $this->issuer,
            'year' => $this->year,
            'image_url' => $this->imageUrl(),
            'credential_url' => $this->credential_url,
        ];
    }
}
