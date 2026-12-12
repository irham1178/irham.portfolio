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

        foreach (SocialLink::PLATFORMS as $platform) {
            $raw = $validated[$platform] ?? null;
            $value = is_string($raw) ? trim($raw) : '';

            SocialLink::query()->updateOrCreate(
                ['platform' => $platform],
                ['value' => $value === '' ? null : $value],
            );
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Link profil berhasil disimpan.',
        ]);

        return to_route('dashboard');
    }
}
