<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\ArticleController;
use App\Http\Controllers\AssignmentController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\Category;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\ConversationMessageController;
use App\Http\Controllers\ConversationParticipantController;
use App\Http\Controllers\CorrectionController;
use App\Http\Controllers\Editor;
use App\Http\Controllers\InboxController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\Newsroom;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', Admin\DashboardController::class)->name('dashboard');
    Route::resource('staff', Admin\StaffController::class)
        ->parameters(['staff' => 'user'])->except(['show', 'destroy']);
    Route::patch('staff/{user}/archive', [Admin\StaffController::class, 'archive'])->name('staff.archive');
    Route::resource('categories', Admin\CategoryController::class)->except(['show']);
    Route::patch('categories/{category}/archive', [Admin\CategoryController::class, 'archive'])->name('categories.archive');
    Route::resource('profiles', Admin\ProfileController::class)->except(['show', 'destroy']);
    Route::patch('profiles/{profile}/archive', [Admin\ProfileController::class, 'archive'])->name('profiles.archive');
    Route::get('audit', [Admin\AuditController::class, 'index'])->name('audit');
    Route::get('backups', [Admin\BackupController::class, 'index'])->name('backups');
    Route::post('backups', [Admin\BackupController::class, 'store'])->name('backups.store');
    Route::get('settings', [Admin\SettingsController::class, 'edit'])->name('settings.edit');
    Route::put('settings', [Admin\SettingsController::class, 'update'])->name('settings.update');
});

Route::middleware(['auth', 'role:editor_in_chief'])->prefix('editor')->name('editor.')->group(function () {
    Route::get('/', Editor\DashboardController::class)->name('dashboard');
});

Route::middleware(['auth', 'role:category_head,editorial_board'])->prefix('category')->name('category.')->group(function () {
    Route::get('/', Category\DashboardController::class)->name('dashboard');
});

// Shared newsroom workspace; every action is authorized by ArticlePolicy and ArticleWorkflow.
Route::middleware(['auth', 'role:admin,editor_in_chief,category_head,editorial_board'])->group(function () {
    Route::resource('articles', ArticleController::class)->except(['destroy']);
    Route::patch('articles/{article}/archive', [ArticleController::class, 'archive'])->name('articles.archive');
    Route::post('articles/{article}/transition', [ArticleController::class, 'transition'])->name('articles.transition');
    Route::post('articles/{article}/comments', [ArticleController::class, 'comment'])->name('articles.comments.store');
    Route::post('articles/{article}/draft-snapshots/{snapshot}/restore', [ArticleController::class, 'restoreSnapshot'])
        ->name('articles.draft-snapshots.restore');
    Route::get('articles/{article}/correction', [CorrectionController::class, 'create'])->name('corrections.create');
    Route::post('articles/{article}/correction', [CorrectionController::class, 'store'])->name('corrections.store');
    Route::get('corrections/{revision}', [CorrectionController::class, 'show'])->name('corrections.show');
    Route::put('corrections/{revision}', [CorrectionController::class, 'decide'])->name('corrections.decide');
});

Route::middleware(['auth', 'role:admin,editor_in_chief,category_head,editorial_board'])->prefix('conversations')->name('conversations.')->group(function () {
    Route::get('staff-suggestions', [ConversationController::class, 'staffSuggestions'])->name('staff-suggestions');
    Route::get('/', [ConversationController::class, 'index'])->name('index');
    Route::post('/', [ConversationController::class, 'store'])->name('store');
    Route::get('{conversation}', [ConversationController::class, 'show'])->name('show');
    Route::post('{conversation}/hide', [ConversationController::class, 'hide'])->name('hide');
    Route::get('{conversation}/messages', [ConversationMessageController::class, 'index'])->name('messages.index');
    Route::post('{conversation}/messages', [ConversationMessageController::class, 'store'])->name('messages.store');
    Route::post('{conversation}/read', [ConversationMessageController::class, 'read'])
        ->middleware('throttle:conversation-read')->name('read');
    Route::post('{conversation}/participants', [ConversationParticipantController::class, 'store'])->name('participants.store');
    Route::delete('{conversation}/participants/{participant}', [ConversationParticipantController::class, 'destroy'])->name('participants.destroy');
    Route::post('{conversation}/leave', [ConversationParticipantController::class, 'leave'])->name('leave');
});

Route::middleware(['auth', 'role:admin,editor_in_chief'])->prefix('inbox')->name('inbox.')->group(function () {
    Route::get('/', [InboxController::class, 'index'])->name('index');
    Route::get('{submission}', [InboxController::class, 'show'])->name('show');
    Route::put('{submission}', [InboxController::class, 'update'])->name('update');
});

Route::middleware(['auth', 'role:admin,editor_in_chief,category_head,editorial_board'])->prefix('media')->name('media.')->group(function () {
    Route::get('/', [MediaController::class, 'index'])->name('index');
    Route::post('/', [MediaController::class, 'store'])->name('store');
    Route::put('{media}', [MediaController::class, 'update'])->name('update');
    Route::put('{media}/release', [MediaController::class, 'release'])->name('release');
    Route::delete('{media}', [MediaController::class, 'destroy'])->name('destroy');
});

Route::middleware(['auth', 'role:admin,editor_in_chief'])->prefix('newsroom')->name('newsroom.')->group(function () {
    Route::resource('galleries', Newsroom\GalleryController::class)->except(['show', 'destroy']);
    Route::patch('galleries/{gallery}/archive', [Newsroom\GalleryController::class, 'archive'])->name('galleries.archive');
    Route::resource('issues', Newsroom\IssueController::class)->except(['show', 'destroy']);
    Route::patch('issues/{issue}/archive', [Newsroom\IssueController::class, 'archive'])->name('issues.archive');
    Route::post('events/import-holidays', [Newsroom\EventController::class, 'importHolidays'])->name('events.import-holidays');
    Route::resource('events', Newsroom\EventController::class)->except(['show', 'destroy']);
    Route::patch('events/{event}/archive', [Newsroom\EventController::class, 'archive'])->name('events.archive');
    Route::resource('faq', Newsroom\FaqController::class)->parameters(['faq' => 'faq'])->except(['show', 'destroy']);
    Route::patch('faq/{faq}/archive', [Newsroom\FaqController::class, 'archive'])->name('faq.archive');
});

Route::middleware(['auth', 'role:admin,editor_in_chief,category_head,editorial_board'])->group(function () {
    Route::get('calendar', CalendarController::class)->name('calendar');
    Route::get('reports', ReportController::class)->name('reports');
    Route::get('reports/export', [ReportController::class, 'export'])->name('reports.export');
    Route::resource('assignments', AssignmentController::class)->except(['show', 'destroy']);
    Route::patch('assignments/{assignment}/archive', [AssignmentController::class, 'archive'])->name('assignments.archive');
    Route::put('assignments/{assignment}/status', [AssignmentController::class, 'status'])->name('assignments.status');
    Route::post('assignments/{assignment}/review-notes', [AssignmentController::class, 'reviewNote'])->name('assignments.review-notes.store');
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::put('notifications/read-all', [NotificationController::class, 'readAll'])->name('notifications.read-all');
    Route::put('notifications/{id}/read', [NotificationController::class, 'read'])->name('notifications.read');
});
