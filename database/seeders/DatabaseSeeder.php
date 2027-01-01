<?php

namespace Database\Seeders;

use App\Models\Experience;
use App\Models\SkillGroup;
use App\Models\SocialLink;
use App\Models\TranslationEntry;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['username' => 'irhamfastabie26'],
            [
                'name' => 'Mohammad Irham Fastabie',
                'email' => 'irhamfastabie@gmail.com',
                'email_verified_at' => now(),
                'password' => 'theirham2695',
            ],
        );

        foreach (SocialLink::PLATFORMS as $platform) {
            SocialLink::query()->firstOrCreate(
                ['platform' => $platform],
                ['value' => null],
            );
        }

        if (Experience::query()->count() === 0) {
            $initialExperiences = [
                [
                    'period' => '2025 - 2026',
                    'start_month' => null,
                    'start_year' => 2025,
                    'end_month' => null,
                    'end_year' => 2026,
                    'is_current' => false,
                    'title' => 'Admin Website',
                    'description' => 'Mengelola, mengisi, dan menjaga website Lembaga Pers Mahasiswa (LPM), baik dari segi konten maupun keberlangsungan aktivitas pemberitaan.',
                    'sort_order' => 1,
                ],
                [
                    'period' => '2026',
                    'start_month' => null,
                    'start_year' => 2026,
                    'end_month' => null,
                    'end_year' => 2026,
                    'is_current' => false,
                    'title' => 'Anggota Tim Pengembang Aplikasi',
                    'description' => 'Kolaborator dalam perancangan dan pembangunan website profil untuk Himpunan Mahasiswa Program Studi (HMPS) Informatika UIN Sultan Maulana Hasanuddin Banten.',
                    'sort_order' => 2,
                ],
                [
                    'period' => '2026',
                    'start_month' => null,
                    'start_year' => 2026,
                    'end_month' => null,
                    'end_year' => 2026,
                    'is_current' => false,
                    'title' => 'Asisten Dosen Praktikum',
                    'description' => 'Membantu dosen dalam kegiatan perkuliahan serta membantu mahasiswa untuk aktif berdiskusi sehingga mereka lebih mudah memahami topik perkuliahan pada matakuliah Pemrograman Web.',
                    'sort_order' => 3,
                ],
                [
                    'period' => '2026 - Sekarang',
                    'start_month' => null,
                    'start_year' => 2026,
                    'end_month' => null,
                    'end_year' => null,
                    'is_current' => true,
                    'title' => 'Manajer Proyek (PM)',
                    'description' => 'Memimpin tim pengembang aplikasi website (Laravel + React) Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin yang beranggotakan 3 orang mahasiswa dan saling bekerjasama, serta berkolaborasi dengan pemangku jabatan fungsional fakultas.',
                    'sort_order' => 4,
                ],
            ];

            foreach ($initialExperiences as $item) {
                Experience::create($item);
            }
        }

        if (SkillGroup::query()->count() === 0) {
            $initialSkillGroups = [
                [
                    'name' => 'Teknologi',
                    'items' => ['Laravel', 'React', 'Flutter'],
                    'sort_order' => 1,
                ],
                [
                    'name' => 'Bahasa Pemrograman',
                    'items' => ['HTML', 'PHP', 'TypeScript', 'Dart'],
                    'sort_order' => 2,
                ],
                [
                    'name' => 'Softskill',
                    'items' => ['Critical Thinking', 'Leadership', 'Creativity'],
                    'sort_order' => 3,
                ],
                [
                    'name' => 'Bahasa',
                    'items' => ['Indonesia (Native)', 'Inggris', 'Arab'],
                    'sort_order' => 4,
                ],
            ];

            foreach ($initialSkillGroups as $group) {
                SkillGroup::create($group);
            }
        }

        $initialTranslations = [
            'Admin Website' => 'Website Admin',
            'Mengelola, mengisi, dan menjaga website Lembaga Pers Mahasiswa (LPM), baik dari segi konten maupun keberlangsungan aktivitas pemberitaan.' => 'Managing, populating, and maintaining the Lembaga Pers Mahasiswa (LPM) website, covering both content and ongoing journalism operations.',
            'Anggota Tim Pengembang Aplikasi' => 'Application Development Team Member',
            'Kolaborator dalam perancangan dan pembangunan website profil untuk Himpunan Mahasiswa Program Studi (HMPS) Informatika UIN Sultan Maulana Hasanuddin Banten.' => 'Collaborated on designing and building the profile website for the Informatics Student Association (HMPS) at UIN Sultan Maulana Hasanuddin Banten.',
            'Asisten Dosen Praktikum' => 'Practicum Teaching Assistant',
            'Membantu dosen dalam kegiatan perkuliahan serta membantu mahasiswa untuk aktif berdiskusi sehingga mereka lebih mudah memahami topik perkuliahan pada matakuliah Pemrograman Web.' => 'Assisted the lecturer during classes and encouraged active student discussions to help them better understand course topics in Web Programming.',
            'Manajer Proyek (PM)' => 'Project Manager (PM)',
            'Memimpin tim pengembang aplikasi website (Laravel + React) Fakultas Sains dan Teknologi UIN Sultan Maulana Hasanuddin yang beranggotakan 3 orang mahasiswa dan saling bekerjasama, serta berkolaborasi dengan pemangku jabatan fungsional fakultas.' => 'Led a 3-student web application development team (Laravel + React) for the Faculty of Science and Technology at UIN Sultan Maulana Hasanuddin, collaborating closely with faculty functional stakeholders.',
        ];

        foreach ($initialTranslations as $source => $translated) {
            TranslationEntry::query()->updateOrCreate(
                ['source_hash' => hash('sha256', "id|en|{$source}")],
                [
                    'source_locale' => 'id',
                    'target_locale' => 'en',
                    'source_text' => $source,
                    'translated_text' => $translated,
                ],
            );
        }
    }
}
