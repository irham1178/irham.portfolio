<?php

namespace Tests\Feature;

use App\Models\Certificate;
use App\Models\Experience;
use App\Models\Portfolio;
use App\Models\SocialLink;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PortfolioCmsTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeded_admin_can_login_with_configured_credentials(): void
    {
        $this->seed(DatabaseSeeder::class);

        $response = $this->post(route('login.store'), [
            'username' => 'irhamfastabie26',
            'password' => 'theirham2695',
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_guests_cannot_access_cms_mutations(): void
    {
        $this->post(route('cms.portfolios.store'), [])->assertRedirect(route('login'));
        $this->post(route('cms.certificates.store'), [])->assertRedirect(route('login'));
        $this->post(route('cms.experiences.store'), [])->assertRedirect(route('login'));
        $this->put(route('cms.social-links.update'), [])->assertRedirect(route('login'));
    }

    public function test_public_pages_receive_latest_items_and_social_links(): void
    {
        SocialLink::create(['platform' => 'linkedin', 'value' => 'https://linkedin.com/in/irham']);
        SocialLink::create(['platform' => 'whatsapp', 'value' => '081234567890']);
        SocialLink::create(['platform' => 'gmail', 'value' => 'irham@gmail.com']);

        $firstPortfolio = Portfolio::create(['title' => 'First Project']);
        $firstPortfolio->images()->create(['image_path' => 'portfolios/first.jpg', 'sort_order' => 0]);

        $secondPortfolio = Portfolio::create(['title' => 'Second Project']);
        $secondPortfolio->images()->create(['image_path' => 'portfolios/second.jpg', 'sort_order' => 0]);

        Certificate::create([
            'title' => 'First Cert',
            'issuer' => 'Dicoding',
            'year' => 2025,
            'image_path' => 'certificates/first.jpg',
        ]);
        Certificate::create([
            'title' => 'Second Cert',
            'issuer' => 'BWA',
            'year' => 2026,
            'image_path' => 'certificates/second.jpg',
        ]);

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('home')
                ->where('socialLinks.linkedin', 'https://linkedin.com/in/irham')
                ->where('socialLinks.whatsapp', '081234567890')
                ->where('socialLinks.gmail', 'irham@gmail.com'),
            );

        $this->get(route('portfolio'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('portfolio')
                ->has('portfolios', 2)
                ->where('portfolios.0.title', 'Second Project')
                ->where('portfolios.1.title', 'First Project')
                ->has('certificates', 2)
                ->where('certificates.0.title', 'Second Cert')
                ->where('certificates.1.title', 'First Cert'),
            );
    }

    public function test_admin_can_create_update_and_delete_portfolio_with_images(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $this->actingAs($user);

        $img1 = $this->fakePng('app-1.png');
        $img2 = $this->fakePng('app-2.png');

        $this->post(route('cms.portfolios.store'), [
            'title' => 'Aplikasi Portofolio',
            'description' => 'Deskripsi singkat',
            'project_url' => 'https://example.com/app',
            'certificate_url' => 'https://example.com/cert',
            'images' => [$img1, $img2],
        ])->assertRedirect(route('dashboard'));

        $portfolio = Portfolio::with('images')->firstOrFail();
        $this->assertSame('Aplikasi Portofolio', $portfolio->title);
        $this->assertCount(2, $portfolio->images);

        $firstImage = $portfolio->images[0];
        $secondImage = $portfolio->images[1];
        Storage::disk('public')->assertExists($firstImage->image_path);
        Storage::disk('public')->assertExists($secondImage->image_path);

        $img3 = $this->fakePng('app-3.png');

        $this->put(route('cms.portfolios.update', $portfolio), [
            'title' => 'Aplikasi Portofolio v2',
            'description' => '',
            'project_url' => 'https://example.com/app-v2',
            'certificate_url' => '',
            'kept_image_ids' => [$firstImage->id],
            'images' => [$img3],
        ])->assertRedirect(route('dashboard'));

        $portfolio->refresh();
        $portfolio->load('images');

        $this->assertSame('Aplikasi Portofolio v2', $portfolio->title);
        $this->assertNull($portfolio->description);
        $this->assertNull($portfolio->certificate_url);
        $this->assertCount(2, $portfolio->images);

        Storage::disk('public')->assertExists($firstImage->image_path);
        Storage::disk('public')->assertMissing($secondImage->image_path);

        $this->delete(route('cms.portfolios.destroy', $portfolio))
            ->assertRedirect(route('dashboard'));

        $this->assertDatabaseMissing('portfolios', ['id' => $portfolio->id]);
        Storage::disk('public')->assertMissing($firstImage->image_path);
    }

    public function test_updating_portfolio_without_any_remaining_image_fails_validation(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $this->actingAs($user);

        $portfolio = Portfolio::create(['title' => 'Demo']);
        $portfolio->images()->create(['image_path' => 'portfolios/keep.jpg', 'sort_order' => 0]);

        $this->from(route('dashboard'))
            ->put(route('cms.portfolios.update', $portfolio), [
                'title' => 'Demo',
                'kept_image_ids' => [],
                'images' => [],
            ])
            ->assertSessionHasErrors('images');

        $this->assertCount(1, $portfolio->images()->get());
    }

    public function test_admin_can_create_update_and_delete_certificate(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $this->actingAs($user);

        $oldFile = $this->fakePng('cert-old.png');

        $this->post(route('cms.certificates.store'), [
            'title' => 'React Developer',
            'issuer' => 'Dicoding',
            'year' => 2025,
            'image' => $oldFile,
            'credential_url' => 'https://dicoding.com/cert/1',
        ])->assertRedirect(route('dashboard'));

        $certificate = Certificate::firstOrFail();
        $oldPath = $certificate->image_path;
        Storage::disk('public')->assertExists($oldPath);

        $newFile = $this->fakePng('cert-new.png');

        $this->put(route('cms.certificates.update', $certificate), [
            'title' => 'React Developer Expert',
            'issuer' => 'Dicoding Indonesia',
            'year' => 2026,
            'image' => $newFile,
            'credential_url' => '',
        ])->assertRedirect(route('dashboard'));

        $certificate->refresh();
        $this->assertSame('React Developer Expert', $certificate->title);
        $this->assertNull($certificate->credential_url);
        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($certificate->image_path);

        $this->delete(route('cms.certificates.destroy', $certificate))
            ->assertRedirect(route('dashboard'));

        $this->assertDatabaseMissing('certificates', ['id' => $certificate->id]);
        Storage::disk('public')->assertMissing($certificate->image_path);
    }

    public function test_admin_can_update_all_five_social_links(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->put(route('cms.social-links.update'), [
            'linkedin' => 'https://linkedin.com/in/irhamfastabie',
            'github' => 'https://github.com/irhamfastabie',
            'instagram' => 'https://instagram.com/irhamfastabie',
            'whatsapp' => '081234567890',
            'gmail' => 'irhamfastabie@gmail.com',
        ])->assertRedirect(route('dashboard'));

        $links = SocialLink::asMap();
        $this->assertSame('https://linkedin.com/in/irhamfastabie', $links['linkedin']);
        $this->assertSame('https://github.com/irhamfastabie', $links['github']);
        $this->assertSame('https://instagram.com/irhamfastabie', $links['instagram']);
        $this->assertSame('081234567890', $links['whatsapp']);
        $this->assertSame('irhamfastabie@gmail.com', $links['gmail']);
    }

    public function test_admin_can_crud_experiences_and_newest_appears_at_bottom(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->post(route('cms.experiences.store'), [
            'period' => '2025 - 2026',
            'title' => 'Admin Website',
            'description' => 'Mengelola website LPM.',
        ])->assertRedirect(route('dashboard'));

        $this->post(route('cms.experiences.store'), [
            'period' => 'Now',
            'title' => 'Manajer Proyek (PM)',
            'description' => 'Memimpin tim pengembang.',
        ])->assertRedirect(route('dashboard'));

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('home')
                ->has('experiences', 2)
                ->where('experiences.0.title', 'Admin Website')
                ->where('experiences.1.title', 'Manajer Proyek (PM)'),
            );

        $first = Experience::query()->orderBy('sort_order')->firstOrFail();

        $this->put(route('cms.experiences.update', $first), [
            'period' => '2025 - 2026',
            'title' => 'Admin Website Utama',
            'description' => '',
        ])->assertRedirect(route('dashboard'));

        $first->refresh();
        $this->assertSame('Admin Website Utama', $first->title);
        $this->assertNull($first->description);

        $this->delete(route('cms.experiences.destroy', $first))
            ->assertRedirect(route('dashboard'));

        $this->assertDatabaseMissing('experiences', ['id' => $first->id]);
    }

    public function test_public_media_route_serves_uploaded_public_files(): void
    {
        Storage::fake('public');
        Storage::disk('public')->put('certificates/demo.png', 'png-data');

        $this->get('/media/certificates/demo.png')->assertOk();
        $this->get('/media/certificates/missing.png')->assertNotFound();
    }

    public function test_auto_translator_caches_on_cms_save_and_translates_batch(): void
    {
        Http::fake([
            'translate.googleapis.com/*' => Http::sequence()
                ->push([[['Project Manager (PM)', 'Manajer Proyek (PM)']]], 200)
                ->push([[['Leading the web team.', 'Memimpin tim web.']]], 200)
                ->push([[['Web Development Basics', 'Dasar Pemrograman Web']]], 200),
        ]);

        $user = User::factory()->create();
        $this->actingAs($user);

        $this->post(route('cms.experiences.store'), [
            'period' => 'Now',
            'title' => 'Manajer Proyek (PM)',
            'description' => 'Memimpin tim web.',
        ])->assertRedirect(route('dashboard'));

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('home')
                ->where('translations', [
                    'Manajer Proyek (PM)' => 'Project Manager (PM)',
                    'Memimpin tim web.' => 'Leading the web team.',
                ]),
            );

        $this->postJson(route('api.translate-batch'), [
            'texts' => ['Manajer Proyek (PM)', 'Dasar Pemrograman Web'],
            'from' => 'id',
            'to' => 'en',
        ])
            ->assertOk()
            ->assertJson([
                'translations' => [
                    'Manajer Proyek (PM)' => 'Project Manager (PM)',
                    'Dasar Pemrograman Web' => 'Web Development Basics',
                ],
            ]);

        $translateCalls = collect(Http::recorded())
            ->filter(fn (array $pair): bool => str_contains($pair[0]->url(), 'translate.googleapis.com'));

        $this->assertCount(3, $translateCalls);
    }

    private function fakePng(string $filename): UploadedFile
    {
        $pngBinary = base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
            true,
        );

        return UploadedFile::fake()->createWithContent($filename, is_string($pngBinary) ? $pngBinary : '');
    }
}
