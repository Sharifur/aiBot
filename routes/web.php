<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\PageController as AdminPageController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\User\DashboardController as UserDashboardController;
use App\Http\Controllers\User\ChatbotController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;

Route::get('/', function () {
    return view('home');
});

// Frontend Routes
Route::get('/page/{page}', [PageController::class, 'show'])->name('page.show');

// Embedded Chatbot Routes (Public)
Route::get('/embed/{chatbot}', [ChatbotController::class, 'embedView'])->name('chatbot.embed.view');

// User Authentication Routes
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthenticatedSessionController::class, 'create'])->name('login');
    Route::post('/login', [AuthenticatedSessionController::class, 'store']);
    Route::get('/register', [RegisteredUserController::class, 'create'])->name('register');
    Route::post('/register', [RegisteredUserController::class, 'store']);
});

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

// Admin Authentication Routes
Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AuthController::class, 'showLoginForm'])->name('login');
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
    
    // Protected Admin Routes
    Route::middleware(['admin'])->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
        Route::resource('pages', AdminPageController::class);
        Route::post('/pages/analyze-seo', [AdminPageController::class, 'analyzeSEO'])->name('pages.analyze-seo');
        
        // Admin Management
        Route::resource('admins', AdminController::class);
        Route::post('/admins/{admin}/change-password', [AdminController::class, 'changePassword'])->name('admins.change-password');
        
        // Profile Management for Current Admin
        Route::get('/profile/edit', [AdminController::class, 'editProfile'])->name('profile.edit');
        Route::post('/profile/update', [AdminController::class, 'updateProfile'])->name('profile.update');
        Route::get('/profile/change-password', [AdminController::class, 'showChangePassword'])->name('profile.change-password');
        Route::post('/profile/change-password', [AdminController::class, 'updatePassword'])->name('profile.update-password');
        
        // User Management
        Route::resource('users', UserController::class);
        Route::post('/users/{user}/change-password', [UserController::class, 'changePassword'])->name('users.change-password');
    });
});

// User Dashboard Routes (Authenticated Users)
Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [UserDashboardController::class, 'index'])->name('dashboard');
    Route::resource('chatbots', ChatbotController::class);
    Route::get('/chatbots/{chatbot}/sources', [ChatbotController::class, 'sources'])->name('chatbots.sources');
    Route::post('/chatbots/{chatbot}/sources', [ChatbotController::class, 'storeSources'])->name('chatbots.sources.store');
    Route::post('/chatbots/{chatbot}/sources/{source}/sync', [ChatbotController::class, 'syncSource'])->name('chatbots.sources.sync');
    Route::post('/chatbots/{chatbot}/sources/sync-all', [ChatbotController::class, 'syncAllSources'])->name('chatbots.sources.sync-all');
    Route::get('/chatbots/{chatbot}/test', [ChatbotController::class, 'test'])->name('chatbots.test');
    Route::get('/chatbots/{chatbot}/embed', [ChatbotController::class, 'embed'])->name('chatbots.embed');
    Route::get('/chatbots/{chatbot}/analytics', [ChatbotController::class, 'analytics'])->name('chatbots.analytics');
    Route::get('/chatbots/{chatbot}/conversations', [ChatbotController::class, 'conversations'])->name('chatbots.conversations');
});
