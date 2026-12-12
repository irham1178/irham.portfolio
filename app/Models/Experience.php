<?php

namespace App\Models;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Validator;

/**
 * @property int $id
 * @property string $period
 * @property int|null $start_month
 * @property int|null $start_year
 * @property int|null $end_month
 * @property int|null $end_year
 * @property bool $is_current
 * @property string $title
 * @property string|null $description
 * @property int $sort_order
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'period',
    'start_month',
    'start_year',
    'end_month',
    'end_year',
    'is_current',
    'title',
    'description',
    'sort_order',
])]
class Experience extends Model
{
    private const MONTHS_ID = [
        1 => 'Jan',
        2 => 'Feb',
        3 => 'Mar',
        4 => 'Apr',
        5 => 'Mei',
        6 => 'Jun',
        7 => 'Jul',
        8 => 'Agt',
        9 => 'Sep',
        10 => 'Okt',
        11 => 'Nov',
        12 => 'Des',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_month' => 'integer',
            'start_year' => 'integer',
            'end_month' => 'integer',
            'end_year' => 'integer',
            'is_current' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * Order experiences chronologically from earliest to latest (FIFO).
     *
     * @param  Builder<self>  $query
     * @return Builder<self>
     */
    public function scopeOrderedTimeline(Builder $query): Builder
    {
        return $query
            ->orderByRaw('COALESCE(start_year, 9999) ASC')
            ->orderByRaw('COALESCE(start_month, 0) ASC')
            ->orderBy('is_current')
            ->orderByRaw('CASE WHEN is_current = 1 THEN 9999 ELSE COALESCE(end_year, start_year, 9999) END ASC')
            ->orderByRaw('CASE WHEN is_current = 1 THEN 13 ELSE COALESCE(end_month, 0) END ASC')
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    /**
     * Shared validation rules for creating and updating experiences.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public static function validationRules(): array
    {
        return [
            'start_month' => ['nullable', 'integer', 'between:1,12'],
            'start_year' => ['required', 'integer', 'between:1990,2100'],
            'is_current' => ['required', 'boolean'],
            'end_month' => ['nullable', 'integer', 'between:1,12'],
            'end_year' => ['nullable', 'required_if:is_current,false', 'integer', 'between:1990,2100'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public static function validateChronology(Validator $validator, array $data): void
    {
        $isCurrent = filter_var($data['is_current'] ?? false, FILTER_VALIDATE_BOOLEAN);
        if ($isCurrent) {
            return;
        }

        $startYear = isset($data['start_year']) && $data['start_year'] !== '' ? (int) $data['start_year'] : null;
        $endYear = isset($data['end_year']) && $data['end_year'] !== '' ? (int) $data['end_year'] : null;

        if ($startYear === null || $endYear === null) {
            return;
        }

        if ($endYear < $startYear) {
            $validator->errors()->add('end_year', 'Tahun selesai tidak boleh lebih awal dari tahun mulai.');

            return;
        }

        $startMonth = isset($data['start_month']) && $data['start_month'] !== '' ? (int) $data['start_month'] : null;
        $endMonth = isset($data['end_month']) && $data['end_month'] !== '' ? (int) $data['end_month'] : null;

        if ($endYear === $startYear && $startMonth !== null && $endMonth !== null && $endMonth < $startMonth) {
            $validator->errors()->add('end_month', 'Bulan selesai tidak boleh lebih awal dari bulan mulai pada tahun yang sama.');
        }
    }

    public static function formatPeriod(
        ?int $startMonth,
        int $startYear,
        ?int $endMonth,
        ?int $endYear,
        bool $isCurrent,
    ): string {
        $startMonthLabel = $startMonth !== null ? (self::MONTHS_ID[$startMonth] ?? null) : null;

        if ($isCurrent) {
            return $startMonthLabel !== null
                ? "{$startMonthLabel} {$startYear} - Sekarang"
                : "{$startYear} - Sekarang";
        }

        $resolvedEndYear = $endYear ?? $startYear;
        $endMonthLabel = $endMonth !== null ? (self::MONTHS_ID[$endMonth] ?? null) : null;

        if ($startYear === $resolvedEndYear) {
            if ($startMonthLabel !== null && $endMonthLabel !== null) {
                if ($startMonth === $endMonth) {
                    return "{$startMonthLabel} {$startYear}";
                }

                return "{$startMonthLabel} - {$endMonthLabel} {$startYear}";
            }

            if ($startMonthLabel !== null) {
                return "{$startMonthLabel} {$startYear}";
            }

            if ($endMonthLabel !== null) {
                return "{$endMonthLabel} {$startYear}";
            }

            return (string) $startYear;
        }

        $startPart = $startMonthLabel !== null ? "{$startMonthLabel} {$startYear}" : (string) $startYear;
        $endPart = $endMonthLabel !== null ? "{$endMonthLabel} {$resolvedEndYear}" : (string) $resolvedEndYear;

        return "{$startPart} - {$endPart}";
    }

    /**
     * @return array{
     *     id: int,
     *     period: string,
     *     start_month: int|null,
     *     start_year: int|null,
     *     end_month: int|null,
     *     end_year: int|null,
     *     is_current: bool,
     *     title: string,
     *     description: string|null,
     * }
     */
    public function toPayload(): array
    {
        return [
            'id' => $this->id,
            'period' => $this->period,
            'start_month' => $this->start_month,
            'start_year' => $this->start_year,
            'end_month' => $this->end_month,
            'end_year' => $this->end_year,
            'is_current' => (bool) $this->is_current,
            'title' => $this->title,
            'description' => $this->description,
        ];
    }
}
