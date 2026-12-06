<?php

use App\Models\Article;
use App\Models\Assignment;
use App\Models\CalendarEvent;
use App\Models\Category;
use App\Models\FaqEntry;
use App\Models\Gallery;
use App\Models\Issue;
use App\Models\StaffProfile;
use App\Models\User;

it('deactivates categories and archives profiles reversibly', function () {
    $admin = User::factory()->admin()->create();
    $category = Category::factory()->create(['is_active' => true, 'show_in_nav' => true]);
    $profile = StaffProfile::create(['name' => 'Current Editor', 'position' => 'Editor'])->forceFill(['is_public' => true]);
    $profile->save();

    $this->actingAs($admin)->patch("/admin/categories/{$category->id}/archive", ['archived' => true])->assertRedirect();
    expect($category->fresh()->is_active)->toBeFalse();
    $this->get('/')->assertInertia(fn ($page) => $page->has('nav', 0));

    $this->patch("/admin/categories/{$category->id}/archive", ['archived' => false])->assertRedirect();
    expect($category->fresh()->is_active)->toBeTrue();

    $this->patch("/admin/profiles/{$profile->id}/archive", ['archived' => true])->assertRedirect();
    expect($profile->fresh()->archived_at)->not->toBeNull();
    $this->get('/about')->assertInertia(fn ($page) => $page->has('current', 0)->has('former', 1));

    $this->patch("/admin/profiles/{$profile->id}/archive", ['archived' => false])->assertRedirect();
    expect($profile->fresh()->archived_at)->toBeNull();
});

it('deactivates staff accounts without allowing the last admin to deactivate themself', function () {
    $admin = User::factory()->admin()->create();
    $staff = User::factory()->editor()->create();

    $this->actingAs($admin)->patch("/admin/staff/{$staff->id}/archive", ['archived' => true])->assertRedirect();
    expect($staff->fresh()->is_active)->toBeFalse();

    $this->patch("/admin/staff/{$staff->id}/archive", ['archived' => false])->assertRedirect();
    expect($staff->fresh()->is_active)->toBeTrue();

    $this->patch("/admin/staff/{$admin->id}/archive", ['archived' => true])->assertSessionHasErrors();
    expect($admin->fresh()->is_active)->toBeTrue();
});

it('archives newsroom content without changing its original publication state', function () {
    $editor = User::factory()->editor()->create();
    $event = new CalendarEvent(['title' => 'Campus fair', 'starts_at' => now()->addDay()]);
    $event->forceFill(['is_public' => true, 'created_by' => $editor->id])->save();
    $gallery = new Gallery(['title' => 'Campus life']);
    $gallery->forceFill(['slug' => 'campus-life', 'status' => 'published', 'created_by' => $editor->id])->save();
    $issue = new Issue(['title' => 'October issue', 'issue_date' => now()->toDateString()]);
    $issue->forceFill(['slug' => 'october-issue', 'is_public' => true, 'pdf_path' => 'issues/october.pdf', 'created_by' => $editor->id])->save();
    $faq = new FaqEntry(['question' => 'Where is the newsroom?', 'answer' => 'At KLD.']);
    $faq->save();

    $this->actingAs($editor)->patch("/newsroom/events/{$event->id}/archive", ['archived' => true])->assertRedirect();
    $this->patch("/newsroom/galleries/{$gallery->id}/archive", ['archived' => true])->assertRedirect();
    $this->patch("/newsroom/issues/{$issue->id}/archive", ['archived' => true])->assertRedirect();
    $this->patch("/newsroom/faq/{$faq->id}/archive", ['archived' => true])->assertRedirect();

    expect($event->fresh()->is_public)->toBeTrue()
        ->and($event->fresh()->archived_at)->not->toBeNull()
        ->and($gallery->fresh()->status)->toBe('published')
        ->and($gallery->fresh()->archived_at)->not->toBeNull()
        ->and($issue->fresh()->is_public)->toBeTrue()
        ->and($issue->fresh()->archived_at)->not->toBeNull()
        ->and($faq->fresh()->is_active)->toBeTrue()
        ->and($faq->fresh()->archived_at)->not->toBeNull();

    $this->get('/events')->assertInertia(fn ($page) => $page->where('events.data', fn ($events) => $events->doesntContain('title', 'Campus fair')));
    expect(Issue::publicOnly()->whereKey($issue->id)->exists())->toBeFalse();
    expect(Gallery::onPublicSite()->whereKey($gallery->id)->exists())->toBeFalse();

    $this->patch("/newsroom/events/{$event->id}/archive", ['archived' => false])->assertRedirect();
    $this->patch("/newsroom/galleries/{$gallery->id}/archive", ['archived' => false])->assertRedirect();
    $this->patch("/newsroom/issues/{$issue->id}/archive", ['archived' => false])->assertRedirect();
    $this->patch("/newsroom/faq/{$faq->id}/archive", ['archived' => false])->assertRedirect();
    $this->get('/events')->assertInertia(fn ($page) => $page->where('events.data', fn ($events) => $events->contains('title', 'Campus fair')));

    expect($event->fresh()->archived_at)->toBeNull()
        ->and($gallery->fresh()->archived_at)->toBeNull()
        ->and($issue->fresh()->archived_at)->toBeNull()
        ->and($faq->fresh()->archived_at)->toBeNull();
});

it('archives articles and assignments reversibly with their existing workflows intact', function () {
    $editor = User::factory()->editor()->create();
    $head = User::factory()->head()->create();
    $outsider = User::factory()->head()->create();
    $category = Category::factory()->create();
    $article = Article::factory()->for($category)->for($editor, 'author')->status('published', now()->subHour())->create();
    $assignment = new Assignment([
        'category_id' => $category->id,
        'assigned_to' => $head->id,
        'title' => 'Cover the fair',
        'due_at' => now()->addDay(),
    ]);
    $assignment->forceFill(['created_by' => $editor->id])->save();

    $this->actingAs($outsider)->patch("/articles/{$article->id}/archive", ['archived' => true])->assertForbidden();
    $this->actingAs($editor)->patch("/articles/{$article->id}/archive", ['archived' => true])->assertRedirect();
    expect($article->fresh()->status->value)->toBe('published')
        ->and(Article::publiclyVisible()->whereKey($article->id)->exists())->toBeFalse();
    $this->patch("/articles/{$article->id}/archive", ['archived' => false])->assertRedirect();
    expect(Article::publiclyVisible()->whereKey($article->id)->exists())->toBeTrue();

    $this->actingAs($head)->patch("/assignments/{$assignment->id}/archive", ['archived' => true])->assertForbidden();
    $this->actingAs($editor)->patch("/assignments/{$assignment->id}/archive", ['archived' => true])->assertRedirect();
    expect($assignment->fresh()->archived_at)->not->toBeNull();
    $this->patch("/assignments/{$assignment->id}/archive", ['archived' => false])->assertRedirect();
    expect($assignment->fresh()->archived_at)->toBeNull();
});

it('lets admins archive and restore articles without an editorial override grant', function () {
    $admin = User::factory()->admin()->create();
    $category = Category::factory()->create();
    $article = Article::factory()
        ->for($category)
        ->for(User::factory()->head()->create(), 'author')
        ->status('published', now()->subHour())
        ->create();

    expect($admin->can_override)->toBeFalse();

    $this->actingAs($admin)->get('/articles')->assertInertia(fn ($page) => $page
        ->component('articles/index')
        ->where('articles.data.0.can_archive', true));

    $this->patch("/articles/{$article->id}/archive", ['archived' => true])->assertRedirect();
    expect($article->fresh()->archived_at)->not->toBeNull()
        ->and($article->fresh()->status->value)->toBe('published')
        ->and(Article::publiclyVisible()->whereKey($article->id)->exists())->toBeFalse();

    $this->patch("/articles/{$article->id}/archive", ['archived' => false])->assertRedirect();
    expect($article->fresh()->archived_at)->toBeNull()
        ->and(Article::publiclyVisible()->whereKey($article->id)->exists())->toBeTrue();
});
