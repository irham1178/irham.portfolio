<?php

namespace App\Http\Controllers;

use App\Models\Certificate;
use App\Models\Experience;
use App\Models\Portfolio;
use App\Models\SkillGroup;
use App\Services\AutoTranslator;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PublicController extends Controller
{
    public function home(AutoTranslator $translator): Response
    {
        $experiences = Experience::query()
            ->orderedTimeline()
            ->get()
            ->map(fn (Experience $experience): array => $experience->toPayload())
            ->values()
            ->all();

        $skillGroups = SkillGroup::query()
            ->ordered()
            ->get()
            ->map(fn (SkillGroup $group): array => $group->toPayload())
            ->values()
            ->all();

        $texts = [];
        foreach ($experiences as $item) {
            $texts[] = $item['title'];
            $texts[] = $item['description'];
        }
        foreach ($skillGroups as $group) {
            $texts[] = $group['name'];
            foreach ($group['items'] as $skill) {
                $texts[] = $skill;
            }
        }

        return Inertia::render('home', [
            'experiences' => $experiences,
            'skillGroups' => $skillGroups,
            'translations' => $translator->cachedMap($texts),
        ]);
    }

    public function portfolio(AutoTranslator $translator): Response
    {
        $portfolios = Portfolio::with('images')
            ->ordered()
            ->get()
            ->map(fn (Portfolio $portfolio): array => $portfolio->toPayload())
            ->values()
            ->all();

        $certificates = Certificate::query()
            ->ordered()
            ->get()
            ->map(fn (Certificate $certificate): array => $certificate->toPayload())
            ->values()
            ->all();

        $texts = [];
        foreach ($portfolios as $item) {
            $texts[] = $item['title'];
            $texts[] = $item['description'];
        }
        foreach ($certificates as $cert) {
            $texts[] = $cert['title'];
        }

        return Inertia::render('portfolio', [
            'portfolios' => $portfolios,
            'certificates' => $certificates,
            'translations' => $translator->cachedMap($texts),
        ]);
    }

    public function media(string $path): BinaryFileResponse
    {
        $disk = Storage::disk('public');

        abort_unless($disk->exists($path), 404);

        return response()->file($disk->path($path));
    }
}
