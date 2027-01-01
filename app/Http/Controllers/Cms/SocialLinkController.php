<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cms\UpdateSocialLinksRequest;
use App\Models\SocialLink;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class SocialLinkController extends Controller
{
    public function update(UpdateSocialLinksRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        /** @var list<string> $requestedOrder */
        $requestedOrder = is_array($validated['order'] ?? null)
            ? array_values(array_unique(array_intersect($validated['order'], SocialLink::PLATFORMS)))
            : SocialLink::orderedPlatforms();

        foreach (SocialLink::PLATFORMS as $platform) {
            if (! in_array($platform, $requestedOrder, true)) {
                $requestedOrder[] = $platform;
            }
        }

        foreach ($requestedOrder as $index => $platform) {
            $raw = $validated[$platform] ?? null;
            $value = is_string($raw) ? trim($raw) : '';

            SocialLink::query()->updateOrCreate(
                ['platform' => $platform],
                [
                    'value' => $value === '' ? null : $value,
                    'sort_order' => $index + 1,
                ],
            );
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Link profil dan urutannya berhasil disimpan.',
        ]);

        return to_route('dashboard');
    }
}
