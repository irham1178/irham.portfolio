<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cms\StorePortfolioRequest;
use App\Http\Requests\Cms\UpdatePortfolioRequest;
use App\Models\Portfolio;
use App\Models\PortfolioImage;
use App\Services\AutoTranslator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PortfolioController extends Controller
{
    public function store(StorePortfolioRequest $request, AutoTranslator $translator): RedirectResponse
    {
        $validated = $request->validated();
        /** @var list<UploadedFile> $files */
        $files = $request->file('images', []);

        $description = $this->nullableTrimmed($validated['description'] ?? null);

        DB::transaction(function () use ($validated, $files, $description): void {
            $portfolio = Portfolio::create([
                'title' => $validated['title'],
                'description' => $description,
                'project_url' => $this->nullableTrimmed($validated['project_url'] ?? null),
                'certificate_url' => $this->nullableTrimmed($validated['certificate_url'] ?? null),
            ]);

            foreach ($files as $index => $file) {
                $path = Storage::disk('public')->putFile('portfolios', $file);
                if (is_string($path)) {
                    $portfolio->images()->create([
                        'image_path' => $path,
                        'sort_order' => $index,
                    ]);
                }
            }
        });

        $translator->warmUp([$validated['title'], $description]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Portofolio berhasil ditambahkan.',
        ]);

        return to_route('dashboard');
    }

    public function update(UpdatePortfolioRequest $request, Portfolio $portfolio, AutoTranslator $translator): RedirectResponse
    {
        $validated = $request->validated();
        /** @var list<int> $keptIds */
        $keptIds = array_map('intval', $validated['kept_image_ids'] ?? []);
        /** @var list<UploadedFile> $newFiles */
        $newFiles = $request->file('images', []);

        $keptImages = $portfolio->images()->whereIn('id', $keptIds)->get();

        if ($keptImages->isEmpty() && count($newFiles) === 0) {
            throw ValidationException::withMessages([
                'images' => 'Minimal 1 foto project wajib dipertahankan atau diunggah.',
            ]);
        }

        $removedImages = $portfolio->images()->whereNotIn('id', $keptImages->pluck('id'))->get();

        DB::transaction(function () use ($portfolio, $validated, $keptImages, $removedImages, $newFiles): void {
            $portfolio->update([
                'title' => $validated['title'],
                'description' => $this->nullableTrimmed($validated['description'] ?? null),
                'project_url' => $this->nullableTrimmed($validated['project_url'] ?? null),
                'certificate_url' => $this->nullableTrimmed($validated['certificate_url'] ?? null),
            ]);

            foreach ($removedImages as $removed) {
                /** @var PortfolioImage $removed */
                Storage::disk('public')->delete($removed->image_path);
                $removed->delete();
            }

            $nextOrder = ((int) ($keptImages->max('sort_order') ?? -1)) + 1;

            foreach ($newFiles as $offset => $file) {
                $path = Storage::disk('public')->putFile('portfolios', $file);
                if (is_string($path)) {
                    $portfolio->images()->create([
                        'image_path' => $path,
                        'sort_order' => $nextOrder + $offset,
                    ]);
                }
            }
        });

        $translator->warmUp([$portfolio->title, $portfolio->description]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Portofolio berhasil diperbarui.',
        ]);

        return to_route('dashboard');
    }

    public function destroy(Portfolio $portfolio): RedirectResponse
    {
        $images = $portfolio->images()->get();

        foreach ($images as $image) {
            /** @var PortfolioImage $image */
            Storage::disk('public')->delete($image->image_path);
        }

        $portfolio->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Portofolio berhasil dihapus.',
        ]);

        return to_route('dashboard');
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
