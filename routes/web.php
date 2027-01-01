<?php

use App\Http\Controllers\Cms\CertificateController;
use App\Http\Controllers\Cms\DashboardController;
use App\Http\Controllers\Cms\ExperienceController;
use App\Http\Controllers\Cms\PortfolioController;
use App\Http\Controllers\Cms\SkillGroupController;
use App\Http\Controllers\Cms\SocialLinkController;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\TranslationController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/portofolio', [PublicController::class, 'portfolio'])->name('portfolio');
Route::get('/media/{path}', [PublicController::class, 'media'])
    ->where('path', '(portfolios|certificates)/[A-Za-z0-9._-]+')
    ->name('public.media');
Route::post('/api/translate-batch', TranslationController::class)
    ->middleware('throttle:60,1')
    ->name('api.translate-batch');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::redirect('cms', '/dashboard')->name('cms');

    Route::prefix('cms')->name('cms.')->group(function () {
        Route::put('portfolios/reorder', [PortfolioController::class, 'reorder'])->name('portfolios.reorder');
        Route::post('portfolios', [PortfolioController::class, 'store'])->name('portfolios.store');
        Route::put('portfolios/{portfolio}', [PortfolioController::class, 'update'])->name('portfolios.update');
        Route::delete('portfolios/{portfolio}', [PortfolioController::class, 'destroy'])->name('portfolios.destroy');

        Route::put('certificates/reorder', [CertificateController::class, 'reorder'])->name('certificates.reorder');
        Route::post('certificates', [CertificateController::class, 'store'])->name('certificates.store');
        Route::put('certificates/{certificate}', [CertificateController::class, 'update'])->name('certificates.update');
        Route::delete('certificates/{certificate}', [CertificateController::class, 'destroy'])->name('certificates.destroy');

        Route::post('experiences', [ExperienceController::class, 'store'])->name('experiences.store');
        Route::put('experiences/{experience}', [ExperienceController::class, 'update'])->name('experiences.update');
        Route::delete('experiences/{experience}', [ExperienceController::class, 'destroy'])->name('experiences.destroy');

        Route::put('skills/reorder', [SkillGroupController::class, 'reorder'])->name('skills.reorder');
        Route::post('skills', [SkillGroupController::class, 'store'])->name('skills.store');
        Route::put('skills/{skillGroup}', [SkillGroupController::class, 'update'])->name('skills.update');
        Route::delete('skills/{skillGroup}', [SkillGroupController::class, 'destroy'])->name('skills.destroy');

        Route::put('social-links', [SocialLinkController::class, 'update'])->name('social-links.update');
    });
});

require __DIR__.'/settings.php';
