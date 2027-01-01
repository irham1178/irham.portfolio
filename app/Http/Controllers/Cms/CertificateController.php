<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cms\StoreCertificateRequest;
use App\Http\Requests\Cms\UpdateCertificateRequest;
use App\Models\Certificate;
use App\Services\AutoTranslator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class CertificateController extends Controller
{
    public function store(StoreCertificateRequest $request, AutoTranslator $translator): RedirectResponse
    {
        $validated = $request->validated();
        /** @var UploadedFile $file */
        $file = $request->file('image');
        $path = Storage::disk('public')->putFile('certificates', $file);

        Certificate::query()->increment('sort_order');

        $certificate = Certificate::create([
            'title' => $validated['title'],
            'issuer' => $validated['issuer'],
            'year' => (int) $validated['year'],
            'image_path' => is_string($path) ? $path : '',
            'credential_url' => $this->nullableTrimmed($validated['credential_url'] ?? null),
            'sort_order' => 1,
        ]);

        $translator->warmUp([$certificate->title]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Sertifikat berhasil ditambahkan.',
        ]);

        return to_route('dashboard');
    }

    public function update(UpdateCertificateRequest $request, Certificate $certificate, AutoTranslator $translator): RedirectResponse
    {
        $validated = $request->validated();
        $newFile = $request->file('image');
        $imagePath = $certificate->image_path;

        if ($newFile instanceof UploadedFile) {
            $storedPath = Storage::disk('public')->putFile('certificates', $newFile);
            if (is_string($storedPath)) {
                Storage::disk('public')->delete($certificate->image_path);
                $imagePath = $storedPath;
            }
        }

        $certificate->update([
            'title' => $validated['title'],
            'issuer' => $validated['issuer'],
            'year' => (int) $validated['year'],
            'image_path' => $imagePath,
            'credential_url' => $this->nullableTrimmed($validated['credential_url'] ?? null),
        ]);

        $translator->warmUp([$certificate->title]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Sertifikat berhasil diperbarui.',
        ]);

        return to_route('dashboard');
    }

    public function destroy(Certificate $certificate): RedirectResponse
    {
        Storage::disk('public')->delete($certificate->image_path);
        $certificate->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Sertifikat berhasil dihapus.',
        ]);

        return to_route('dashboard');
    }

    public function reorder(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'integer', 'exists:certificates,id'],
        ]);

        /** @var list<int> $ids */
        $ids = array_values(array_unique(array_map('intval', $validated['ids'])));

        DB::transaction(function () use ($ids): void {
            foreach ($ids as $index => $id) {
                Certificate::query()->whereKey($id)->update(['sort_order' => $index + 1]);
            }
        });

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Urutan sertifikat berhasil diperbarui.',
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
