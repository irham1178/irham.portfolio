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
        Schema::table('portfolios', function (Blueprint $table) {
            $table->unsignedInteger('sort_order')->default(0)->after('certificate_url');
        });

        Schema::table('certificates', function (Blueprint $table) {
            $table->unsignedInteger('sort_order')->default(0)->after('credential_url');
        });

        Schema::table('social_links', function (Blueprint $table) {
            $table->unsignedInteger('sort_order')->default(0)->after('value');
        });

        $portfolios = DB::table('portfolios')->orderByDesc('id')->get(['id']);
        foreach ($portfolios as $index => $portfolio) {
            DB::table('portfolios')
                ->where('id', $portfolio->id)
                ->update(['sort_order' => $index + 1]);
        }

        $certificates = DB::table('certificates')->orderByDesc('id')->get(['id']);
        foreach ($certificates as $index => $certificate) {
            DB::table('certificates')
                ->where('id', $certificate->id)
                ->update(['sort_order' => $index + 1]);
        }

        $defaultPlatforms = ['linkedin', 'github', 'instagram', 'whatsapp', 'gmail'];
        foreach ($defaultPlatforms as $index => $platform) {
            $exists = DB::table('social_links')->where('platform', $platform)->exists();
            if ($exists) {
                DB::table('social_links')
                    ->where('platform', $platform)
                    ->update(['sort_order' => $index + 1]);
            } else {
                DB::table('social_links')->insert([
                    'platform' => $platform,
                    'value' => null,
                    'sort_order' => $index + 1,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('portfolios', function (Blueprint $table) {
            $table->dropColumn('sort_order');
        });

        Schema::table('certificates', function (Blueprint $table) {
            $table->dropColumn('sort_order');
        });

        Schema::table('social_links', function (Blueprint $table) {
            $table->dropColumn('sort_order');
        });
    }
};
