<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\Experience;
use App\Models\Portfolio;
use App\Models\SkillGroup;
use App\Models\SocialLink;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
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

        return Inertia::render('dashboard', [
            'portfolios' => $portfolios,
            'certificates' => $certificates,
            'experiences' => $experiences,
            'skillGroups' => $skillGroups,
            'socialLinks' => SocialLink::asMap(),
            'socialOrder' => SocialLink::orderedPlatforms(),
        ]);
    }
}
