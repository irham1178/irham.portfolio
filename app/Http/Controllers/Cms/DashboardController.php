<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\Experience;
use App\Models\Portfolio;
use App\Models\SocialLink;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $portfolios = Portfolio::with('images')
            ->latest('id')
            ->get()
            ->map(fn (Portfolio $portfolio): array => $portfolio->toPayload())
            ->values()
            ->all();

        $certificates = Certificate::query()
            ->latest('id')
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

        return Inertia::render('dashboard', [
            'portfolios' => $portfolios,
            'certificates' => $certificates,
            'experiences' => $experiences,
            'socialLinks' => SocialLink::asMap(),
        ]);
    }
}
