<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('skill_groups', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->json('items');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        $now = now();
        $initialGroups = [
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

        foreach ($initialGroups as $group) {
            DB::table('skill_groups')->insert([
                'name' => $group['name'],
                'items' => json_encode($group['items'], JSON_UNESCAPED_UNICODE),
                'sort_order' => $group['sort_order'],
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        if (Schema::hasTable('translation_entries')) {
            $initialTranslations = [
                'Teknologi' => 'Technologies',
                'Bahasa Pemrograman' => 'Programming Languages',
                'Softskill' => 'Soft Skills',
                'Bahasa' => 'Languages',
                'Laravel' => 'Laravel',
                'React' => 'React',
                'Flutter' => 'Flutter',
                'HTML' => 'HTML',
                'PHP' => 'PHP',
                'TypeScript' => 'TypeScript',
                'Dart' => 'Dart',
                'Critical Thinking' => 'Critical Thinking',
                'Leadership' => 'Leadership',
                'Creativity' => 'Creativity',
                'Indonesia (Native)' => 'Indonesian (Native)',
                'Inggris' => 'English',
                'Arab' => 'Arabic',
            ];

            foreach ($initialTranslations as $source => $translated) {
                $hash = hash('sha256', "id|en|{$source}");
                DB::table('translation_entries')->updateOrInsert(
                    ['source_hash' => $hash],
                    [
                        'source_locale' => 'id',
                        'target_locale' => 'en',
                        'source_text' => $source,
                        'translated_text' => $translated,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ],
                );
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('skill_groups');
    }
};
