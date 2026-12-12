<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('translation_entries', function (Blueprint $table) {
            $table->id();
            $table->string('source_hash', 64)->unique();
            $table->string('source_locale', 8)->default('id');
            $table->string('target_locale', 8)->default('en');
            $table->text('source_text');
            $table->text('translated_text');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('translation_entries');
    }
};
