<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cms\StoreSkillGroupRequest;
use App\Http\Requests\Cms\UpdateSkillGroupRequest;
use App\Models\SkillGroup;
use App\Services\AutoTranslator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SkillGroupController extends Controller
{
    public function store(StoreSkillGroupRequest $request, AutoTranslator $translator): RedirectResponse
    {
        $validated = $request->validated();
        $items = $this->normalizeItems($validated['items']);
        $nextOrder = ((int) (SkillGroup::query()->max('sort_order') ?? 0)) + 1;

        $group = SkillGroup::create([
            'name' => trim((string) $validated['name']),
            'items' => $items,
            'sort_order' => $nextOrder,
        ]);

        $translator->warmUp([$group->name, ...$group->items]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Kategori keterampilan berhasil ditambahkan.',
        ]);

        return to_route('dashboard');
    }

    public function update(UpdateSkillGroupRequest $request, SkillGroup $skillGroup, AutoTranslator $translator): RedirectResponse
    {
        $validated = $request->validated();
        $items = $this->normalizeItems($validated['items']);

        $skillGroup->update([
            'name' => trim((string) $validated['name']),
            'items' => $items,
        ]);

        $translator->warmUp([$skillGroup->name, ...$skillGroup->items]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Kategori keterampilan berhasil diperbarui.',
        ]);

        return to_route('dashboard');
    }

    public function destroy(SkillGroup $skillGroup): RedirectResponse
    {
        $skillGroup->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Kategori keterampilan berhasil dihapus.',
        ]);

        return to_route('dashboard');
    }

    public function reorder(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'integer', 'exists:skill_groups,id'],
        ]);

        /** @var list<int> $ids */
        $ids = array_values(array_unique(array_map('intval', $validated['ids'])));

        DB::transaction(function () use ($ids): void {
            foreach ($ids as $index => $id) {
                SkillGroup::query()->whereKey($id)->update(['sort_order' => $index + 1]);
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Urutan keterampilan berhasil diperbarui.',
        ]);

        return to_route('dashboard');
    }

    /**
     * @param  array<int, mixed>  $rawItems
     * @return list<string>
     */
    private function normalizeItems(array $rawItems): array
    {
        $unique = [];
        foreach ($rawItems as $item) {
            if (! is_string($item)) {
                continue;
            }
            $trimmed = trim($item);
            if ($trimmed === '') {
                continue;
            }
            $unique[$trimmed] = $trimmed;
        }

        return array_values($unique);
    }
}
