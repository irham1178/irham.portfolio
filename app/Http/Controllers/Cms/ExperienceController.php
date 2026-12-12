<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cms\StoreExperienceRequest;
use App\Http\Requests\Cms\UpdateExperienceRequest;
use App\Models\Experience;
use App\Services\AutoTranslator;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class ExperienceController extends Controller
{
    public function store(StoreExperienceRequest $request, AutoTranslator $translator): RedirectResponse
    {
        $nextOrder = ((int) (Experience::query()->max('sort_order') ?? 0)) + 1;

        $experience = Experience::create([
            ...$this->extractAttributes($request->validated()),
            'sort_order' => $nextOrder,
        ]);

        $translator->warmUp([$experience->title, $experience->description]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Pengalaman berhasil ditambahkan.',
        ]);

        return to_route('dashboard');
    }

    public function update(UpdateExperienceRequest $request, Experience $experience, AutoTranslator $translator): RedirectResponse
    {
        $experience->update($this->extractAttributes($request->validated()));

        $translator->warmUp([$experience->title, $experience->description]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Pengalaman berhasil diperbarui.',
        ]);

        return to_route('dashboard');
    }

    public function destroy(Experience $experience): RedirectResponse
    {
        $experience->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Pengalaman berhasil dihapus.',
        ]);

        return to_route('dashboard');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array{
     *     period: string,
     *     start_month: int|null,
     *     start_year: int,
     *     end_month: int|null,
     *     end_year: int|null,
     *     is_current: bool,
     *     title: string,
     *     description: string|null,
     * }
     */
    private function extractAttributes(array $validated): array
    {
        $isCurrent = (bool) ($validated['is_current'] ?? false);
        $startMonth = $this->nullableInt($validated['start_month'] ?? null);
        $startYear = (int) $validated['start_year'];
        $endMonth = $isCurrent ? null : $this->nullableInt($validated['end_month'] ?? null);
        $endYear = $isCurrent ? null : $this->nullableInt($validated['end_year'] ?? null);

        return [
            'period' => Experience::formatPeriod($startMonth, $startYear, $endMonth, $endYear, $isCurrent),
            'start_month' => $startMonth,
            'start_year' => $startYear,
            'end_month' => $endMonth,
            'end_year' => $endYear,
            'is_current' => $isCurrent,
            'title' => trim((string) $validated['title']),
            'description' => $this->nullableTrimmed($validated['description'] ?? null),
        ];
    }

    private function nullableInt(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (int) $value;
    }

    private function nullableTrimmed(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);

        return $trimmed === '' ? null : $trimmed;
    }
}
