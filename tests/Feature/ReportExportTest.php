<?php

use App\Enums\ArticleStatus;
use App\Models\Article;
use App\Models\Category;
use App\Models\User;

it('exports the same category-scoped report and neutralizes spreadsheet formulas', function () {
    $category = Category::factory()->create();
    $otherCategory = Category::factory()->create();
    $head = User::factory()->head()->create();
    $head->categories()->attach($category);

    Article::factory()->for($category)->status(ArticleStatus::Submitted->value)->create([
        'title' => '=HYPERLINK("https://example.com","click")',
    ]);
    Article::factory()->for($otherCategory)->status(ArticleStatus::Submitted->value)->create([
        'title' => 'Private foreign-category article',
    ]);

    $response = $this->actingAs($head)->get('/reports/export?from=2026-12-01&to=2026-12-02');
    $response->assertOk()->assertHeader('content-type', 'text/csv; charset=UTF-8');
    $csv = $response->streamedContent();

    expect($csv)->toContain("'=HYPERLINK")
        ->and($csv)->toContain($category->name)
        ->and($csv)->not->toContain('Private foreign-category article');
});
