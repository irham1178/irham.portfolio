<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $title
 * @property string|null $description
 * @property string|null $project_url
 * @property string|null $certificate_url
 * @property int $sort_order
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['title', 'description', 'project_url', 'certificate_url', 'sort_order'])]
class Portfolio extends Model
{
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
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeOrdered(Builder $query): Builder
    {
        return $query
            ->orderBy('sort_order')
            ->orderByDesc('id');
    }

    /**
     * @return HasMany<PortfolioImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(PortfolioImage::class)
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    /**
     * @return array{
     *     id: int,
     *     title: string,
     *     description: string|null,
     *     images: list<array{id: int, url: string}>,
     *     project_url: string|null,
     *     certificate_url: string|null,
     * }
     */
    public function toPayload(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'images' => array_values(
                $this->images
                    ->map(fn (PortfolioImage $image): array => [
                        'id' => $image->id,
                        'url' => $image->url(),
                    ])
                    ->all(),
            ),
            'project_url' => $this->project_url,
            'certificate_url' => $this->certificate_url,
        ];
    }
}
