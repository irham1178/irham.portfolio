<?php

namespace App\Console\Commands;

use App\Models\Certificate;
use App\Models\Experience;
use App\Models\Portfolio;
use App\Models\SkillGroup;
use App\Models\SocialLink;
use App\Services\AutoTranslator;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

class ExportStaticPortfolio extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'portfolio:export-static';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Export database portfolio data, translations, and media into static assets for Vercel deployment';

    public function handle(AutoTranslator $translator): int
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

        $socialLinks = SocialLink::asMap();
        $socialOrder = SocialLink::orderedPlatforms();

        $texts = [];
        foreach ($experiences as $item) {
            $texts[] = $item['title'];
            $texts[] = $item['description'];
        }
        foreach ($portfolios as $item) {
            $texts[] = $item['title'];
            $texts[] = $item['description'];
        }
        foreach ($certificates as $cert) {
            $texts[] = $cert['title'];
        }
        foreach ($skillGroups as $group) {
            $texts[] = $group['name'];
            foreach ($group['items'] as $skill) {
                $texts[] = $skill;
            }
        }

        $translations = $translator->translateBatch($texts);

        $copiedCount = $this->syncMediaFiles($portfolios, $certificates);

        $targetPath = resource_path('js/static/data.json');
        File::ensureDirectoryExists(dirname($targetPath));

        $payload = [
            'experiences' => $experiences,
            'skillGroups' => $skillGroups,
            'portfolios' => $portfolios,
            'certificates' => $certificates,
            'socialLinks' => $socialLinks,
            'socialOrder' => $socialOrder,
            'translations' => $translations,
        ];

        File::put(
            $targetPath,
            json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)."\n",
        );

        $this->info("Exported static portfolio data to {$targetPath}");
        $this->line(sprintf(
            'Experiences: %d | Skills: %d | Portfolios: %d | Certificates: %d | Translations: %d | Media files synced: %d',
            count($experiences),
            count($skillGroups),
            count($portfolios),
            count($certificates),
            count($translations),
            $copiedCount,
        ));

        return self::SUCCESS;
    }

    /**
     * @param  list<array<string, mixed>>  $portfolios
     * @param  list<array<string, mixed>>  $certificates
     */
    private function syncMediaFiles(array $portfolios, array $certificates): int
    {
        $publicDisk = Storage::disk('public');
        $staticPublicRoot = resource_path('static-public');

        File::deleteDirectory($staticPublicRoot);
        File::ensureDirectoryExists($staticPublicRoot.'/media/portfolios');
        File::ensureDirectoryExists($staticPublicRoot.'/media/certificates');
        File::ensureDirectoryExists($staticPublicRoot.'/images');

        foreach ([
            'favicon.ico',
            'favicon.png',
            'apple-touch-icon.png',
            'robots.txt',
            'images/profile.png',
            'images/LogoMaa.png',
            'images/og-logo.png',
        ] as $asset) {
            $sourceAsset = public_path($asset);
            if (File::exists($sourceAsset)) {
                $targetAsset = $staticPublicRoot.'/'.$asset;
                File::ensureDirectoryExists(dirname($targetAsset));
                File::copy($sourceAsset, $targetAsset);
            }
        }

        $relativeUrls = [];
        foreach ($portfolios as $item) {
            foreach ($item['images'] ?? [] as $image) {
                if (is_string($image['url'] ?? null)) {
                    $relativeUrls[] = $image['url'];
                }
            }
        }
        foreach ($certificates as $cert) {
            if (is_string($cert['image_url'] ?? null)) {
                $relativeUrls[] = $cert['image_url'];
            }
        }

        $copied = 0;
        foreach (array_unique($relativeUrls) as $url) {
            if (! str_starts_with($url, '/media/')) {
                continue;
            }

            $storagePath = substr($url, strlen('/media/'));
            if (! $publicDisk->exists($storagePath)) {
                $this->warn("Missing media file in storage/app/public: {$storagePath}");

                continue;
            }

            $destination = $staticPublicRoot.'/media/'.$storagePath;
            File::ensureDirectoryExists(dirname($destination));
            File::copy($publicDisk->path($storagePath), $destination);
            $copied++;
        }

        return $copied;
    }
}
