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
        Schema::table('experiences', function (Blueprint $table) {
            $table->unsignedTinyInteger('start_month')->nullable()->after('period');
            $table->unsignedSmallInteger('start_year')->nullable()->after('start_month');
            $table->unsignedTinyInteger('end_month')->nullable()->after('start_year');
            $table->unsignedSmallInteger('end_year')->nullable()->after('end_month');
            $table->boolean('is_current')->default(false)->after('end_year');
        });

        $currentYear = (int) date('Y');
        $experiences = DB::table('experiences')->get(['id', 'period']);

        foreach ($experiences as $experience) {
            $raw = trim((string) $experience->period);
            $lower = strtolower($raw);

            if ($lower === 'now' || $lower === 'sekarang') {
                DB::table('experiences')
                    ->where('id', $experience->id)
                    ->update([
                        'start_month' => null,
                        'start_year' => $currentYear,
                        'end_month' => null,
                        'end_year' => null,
                        'is_current' => true,
                    ]);

                continue;
            }

            if (preg_match('/^(\d{4})\s*-\s*(\d{4})$/', $raw, $matches) === 1) {
                DB::table('experiences')
                    ->where('id', $experience->id)
                    ->update([
                        'start_month' => null,
                        'start_year' => (int) $matches[1],
                        'end_month' => null,
                        'end_year' => (int) $matches[2],
                        'is_current' => false,
                    ]);

                continue;
            }

            if (preg_match('/^(\d{4})$/', $raw, $matches) === 1) {
                $year = (int) $matches[1];
                DB::table('experiences')
                    ->where('id', $experience->id)
                    ->update([
                        'start_month' => null,
                        'start_year' => $year,
                        'end_month' => null,
                        'end_year' => $year,
                        'is_current' => false,
                    ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('experiences', function (Blueprint $table) {
            $table->dropColumn([
                'start_month',
                'start_year',
                'end_month',
                'end_year',
                'is_current',
            ]);
        });
    }
};
