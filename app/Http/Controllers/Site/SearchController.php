<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Issue;
use App\Support\PublicData;
use App\Support\Seo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class SearchController extends Controller
{
    public function __invoke(Request $request)
    {
        $q = mb_substr(trim((string) $request->query('q', '')), 0, 100);
        $results = null;

        if (mb_strlen($q) >= 2) {
            $results = $this->matchingArticles($q)
                ->with(['category:id,name,slug', 'author:id,name', 'leadMedia'])
                ->paginate(10)->withQueryString()
                ->through(fn (Article $a) => PublicData::card($a));
        }

        return Inertia::render('site/search', [
            'meta' => Seo::page('Search', null, '/search', ['robots' => 'noindex,follow']), 'nav' => PublicData::nav(), 'q' => $q, 'results' => $results]);
    }

    public function suggestions(Request $request): JsonResponse
    {
        $q = mb_substr(trim((string) $request->query('q', '')), 0, 100);

        if (mb_strlen($q) < 2) {
            return response()->json([]);
        }

        $like = $this->searchPattern($q);
        $storySuggestions = $this->matchingArticles($q)
            ->with('category:id,name,slug')
            ->limit(5)
            ->get(['id', 'category_id', 'slug', 'title', 'body'])
            ->map(fn (Article $article): array => [
                'type' => 'story',
                'title' => $article->title,
                'category' => $article->category->name,
                'excerpt' => $article->excerpt(),
                'url' => route('site.article', [$article->category->slug, $article->slug], false),
            ])
            ->values();

        $issues = Issue::publicOnly()
            ->where(fn (Builder $query) => $query->where('title', 'like', $like)
                ->orWhere('description', 'like', $like))
            ->latest('issue_date')
            ->limit(5)
            ->get(['id', 'description', 'slug', 'title'])
            ->map(fn (Issue $issue): array => [
                'type' => 'issue',
                'title' => $issue->title,
                'category' => null,
                'excerpt' => Str::limit(trim(preg_replace('/\s+/', ' ', $issue->description ?? '')), 180),
                'url' => route('site.issue', $issue->slug, false),
            ])
            ->values();

        $suggestions = collect();

        for ($index = 0; $index < max($storySuggestions->count(), $issues->count()); $index++) {
            if ($storySuggestions->has($index)) {
                $suggestions->push($storySuggestions->get($index));
            }

            if ($issues->has($index)) {
                $suggestions->push($issues->get($index));
            }
        }

        return response()->json($suggestions);
    }

    private function matchingArticles(string $q): Builder
    {
        $like = $this->searchPattern($q);

        return Article::publiclyVisible()
            ->where(fn (Builder $query) => $query->where('title', 'like', $like)
                ->orWhere('subtitle', 'like', $like)->orWhere('body', 'like', $like))
            ->latest('published_at');
    }

    private function searchPattern(string $q): string
    {
        return '%'.addcslashes($q, '%_\\').'%';
    }
}
