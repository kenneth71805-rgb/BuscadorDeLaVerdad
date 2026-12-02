<?php

use App\Models\Article;
use App\Models\ArticleComment;
use App\Models\ArticleDraftSnapshot;
use App\Models\Category;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('keeps internal comments private and restores an earlier draft snapshot', function () {
    $category = Category::factory()->create();
    $head = User::factory()->head()->create();
    $head->categories()->attach($category);
    $article = Article::factory()->for($category)->for($head, 'author')->create([
        'title' => 'Original article title',
        'body' => 'Original article body with enough text to pass validation.',
    ]);

    $this->actingAs($head)->put("/articles/{$article->id}", [
        'title' => 'Revised article title',
        'subtitle' => null,
        'body' => 'Revised article body with enough text to pass validation.',
        'category_id' => $category->id,
    ])->assertRedirect("/articles/{$article->id}");

    $snapshot = ArticleDraftSnapshot::query()->where('article_id', $article->id)->firstOrFail();
    expect($snapshot->title)->toBe('Original article title')
        ->and($snapshot->body)->toBe('Original article body with enough text to pass validation.');

    $this->post("/articles/{$article->id}/comments", ['body' => 'Please verify the quoted enrollment figure.'])
        ->assertRedirect();
    expect(ArticleComment::query()->where('article_id', $article->id)->value('user_id'))->toBe($head->id);

    $this->post("/articles/{$article->id}/draft-snapshots/{$snapshot->id}/restore")
        ->assertRedirect("/articles/{$article->id}");

    expect($article->fresh()->title)->toBe('Original article title')
        ->and($article->fresh()->body)->toBe('Original article body with enough text to pass validation.')
        ->and(ArticleDraftSnapshot::query()->where('article_id', $article->id)->count())->toBe(2);

    $this->get("/articles/{$article->id}")->assertInertia(fn (Assert $page) => $page
        ->component('articles/show')
        ->has('comments', 1)
        ->where('comments.0.body', 'Please verify the quoted enrollment figure.')
        ->has('draft_snapshots', 2));
});

it('denies comments and snapshots across category access boundaries', function () {
    $category = Category::factory()->create();
    $otherCategory = Category::factory()->create();
    $author = User::factory()->head()->create();
    $author->categories()->attach($category);
    $otherHead = User::factory()->head()->create();
    $otherHead->categories()->attach($otherCategory);
    $article = Article::factory()->for($category)->for($author, 'author')->create();

    $this->actingAs($otherHead)->post("/articles/{$article->id}/comments", ['body' => 'This should remain private.'])
        ->assertForbidden();
    $this->post("/articles/{$article->id}/draft-snapshots/1/restore")->assertForbidden();

    expect(ArticleComment::query()->where('article_id', $article->id)->count())->toBe(0);
});
