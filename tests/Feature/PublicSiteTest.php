<?php

use App\Enums\ArticleStatus as S;
use App\Models\Article;
use App\Models\Category;
use App\Models\Issue;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function pubStory(Category $category, S $status = S::Published, $publishedAt = 'past', array $attrs = []): Article
{
    $date = $publishedAt === 'past' ? now()->subHour() : $publishedAt;

    return Article::factory()->for($category)->for(User::factory()->head()->create(), 'author')
        ->status($status->value, $date)->create($attrs);
}

it('shows a purposeful empty state when nothing is published', function () {
    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('site/home')->where('lead', null)->has('latest', 0)->has('sections', 0));
});

it('serves the terms and conditions page', function () {
    $this->get('/terms-of-use')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('site/legal')->where('pageType', 'terms'));
});

it('serves the privacy policy page', function () {
    $this->get('/privacy-policy')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('site/legal')->where('pageType', 'privacy'));
});

it('shows published stories on the home page, newest as the lead', function () {
    $cat = Category::factory()->create();
    pubStory($cat, S::Published, now()->subDays(2), ['title' => 'Older story']);
    pubStory($cat, S::Published, now()->subHour(), ['title' => 'Newest story']);

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('lead.title', 'Newest story')->has('latest', 1)->where('latest.0.title', 'Older story'));
});

it('provides a bounded set of recent stories for homepage pagination', function () {
    $category = Category::factory()->create();

    foreach (range(0, 9) as $daysAgo) {
        pubStory($category, S::Published, now()->subDays($daysAgo), ['title' => "Story {$daysAgo}"]);
    }

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('lead.title', 'Story 0')
        ->has('latest', 8)
        ->where('latest.0.title', 'Story 1')
        ->where('latest.7.title', 'Story 8'));
});

it('keeps homepage story previews unique and limits sections to the most recently active', function () {
    $news = Category::factory()->create(['name' => 'News', 'show_in_nav' => true]);
    $sports = Category::factory()->create(['name' => 'Sports', 'show_in_nav' => true]);

    foreach (range(0, 10) as $daysAgo) {
        pubStory($news, S::Published, now()->subDays($daysAgo), ['title' => "News {$daysAgo}"]);
    }

    foreach (range(20, 25) as $daysAgo) {
        pubStory($sports, S::Published, now()->subDays($daysAgo), ['title' => "Sports {$daysAgo}"]);
    }

    $this->get('/')->assertInertia(fn (Assert $page) => $page
        ->where('lead.title', 'News 0')
        ->has('latest', 8)
        ->has('sections', 2)
        ->where('sections.0.slug', $news->slug)
        ->where('sections.0.stories.0.title', 'News 9')
        ->where('sections.1.slug', $sports->slug)
        ->where('sections.1.stories.0.title', 'Sports 20'));
});

it('serves a published story at its stable URL and 404s everything else', function () {
    $cat = Category::factory()->create();
    $live = pubStory($cat, S::Published, 'past', ['slug' => 'open-story']);
    pubStory($cat, S::Draft, null, ['slug' => 'secret-draft']);
    pubStory($cat, S::InReview, null, ['slug' => 'in-review']);
    pubStory($cat, S::Published, now()->addDay(), ['slug' => 'future-story']);

    $this->get("/{$cat->slug}/open-story")->assertOk()->assertInertia(fn (Assert $page) => $page->component('site/article')->where('article.title', $live->title));
    $this->get("/{$cat->slug}/secret-draft")->assertNotFound();
    $this->get("/{$cat->slug}/in-review")->assertNotFound();
    $this->get("/{$cat->slug}/future-story")->assertNotFound();
    $this->get('/wrong-section/open-story')->assertNotFound();
});

it('hides inactive sections and their stories', function () {
    $off = Category::factory()->create(['is_active' => false]);
    pubStory($off, S::Published, 'past', ['slug' => 'hidden-story']);

    $this->get("/{$off->slug}")->assertNotFound();
    $this->get("/{$off->slug}/hidden-story")->assertNotFound();
    $this->get('/')->assertInertia(fn (Assert $page) => $page->where('lead', null));
});

it('lists only published stories on a section page', function () {
    $cat = Category::factory()->create();
    pubStory($cat);
    pubStory($cat, S::Draft, null);
    pubStory($cat, S::Approved, null);

    $this->get("/{$cat->slug}")->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('site/category')->has('articles.data', 1));
});

it('searches only published stories and survives wildcard characters', function () {
    $cat = Category::factory()->create();
    pubStory($cat, S::Published, 'past', ['title' => 'Typhoon relief drive']);
    pubStory($cat, S::Draft, null, ['title' => 'Typhoon draft notes']);

    $this->get('/search?q=typhoon')->assertInertia(fn (Assert $page) => $page
        ->component('site/search')->has('results.data', 1)->where('results.data.0.title', 'Typhoon relief drive'));
    $this->get('/search?q='.urlencode('%%'))->assertOk()->assertInertia(fn (Assert $page) => $page->has('results.data', 0));
    $this->get('/search?q=a')->assertInertia(fn (Assert $page) => $page->where('results', null));
});

it('finds a published story when a partial title is searched', function () {
    $category = Category::factory()->create();
    pubStory($category, S::Published, 'past', ['slug' => 'accountability-report', 'title' => 'Accountability report']);
    pubStory($category, S::Draft, null, ['slug' => 'accountability-draft', 'title' => 'Accountability draft report']);

    $this->get('/search?q=ACCO')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('site/search')
        ->has('results.data', 1)
        ->where('results.data.0.title', 'Accountability report'));

    $this->getJson('/search/suggestions?q=ACCO')->assertOk()
        ->assertJsonCount(1)
        ->assertJsonPath('0.title', 'Accountability report')
        ->assertJsonPath('0.url', "/{$category->slug}/accountability-report");
    $this->getJson('/search/suggestions?q=a')->assertOk()->assertExactJson([]);
});

it('includes public issues in live search suggestions and labels each result', function () {
    $category = Category::factory()->create();
    pubStory($category, S::Published, 'past', ['slug' => 'campus-annual-story', 'title' => 'Campus annual story']);

    $publicIssue = new Issue([
        'title' => 'Autumn edition',
        'description' => 'Campus stories and reporting',
        'issue_date' => now()->toDateString(),
    ]);
    $publicIssue->forceFill(['slug' => 'autumn-edition', 'is_public' => true, 'pdf_path' => 'issues/autumn.pdf'])->save();

    $privateIssue = new Issue([
        'title' => 'Campus private edition',
        'description' => 'Unpublished reporting',
        'issue_date' => now()->toDateString(),
    ]);
    $privateIssue->forceFill(['slug' => 'campus-private-edition', 'pdf_path' => 'issues/private.pdf'])->save();

    $this->getJson('/search/suggestions?q=campus')->assertOk()
        ->assertJsonCount(2)
        ->assertJsonPath('0.type', 'story')
        ->assertJsonPath('1.type', 'issue')
        ->assertJsonFragment([
            'type' => 'story',
            'title' => 'Campus annual story',
            'url' => "/{$category->slug}/campus-annual-story",
        ])
        ->assertJsonFragment([
            'type' => 'issue',
            'title' => 'Autumn edition',
            'url' => '/issues/autumn-edition',
        ]);
});

it('does not let public catch-all routes swallow real pages', function () {
    $this->get('/login')->assertOk();
    $this->get('/admin')->assertRedirect('/login');
    $this->get('/dashboard')->assertRedirect('/login');
});
