<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Category;
use App\Support\PublicData;
use App\Support\Seo;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class ArchiveController extends Controller
{
    public function index()
    {
        $first = Article::publiclyVisible()->min('published_at');
        $last = Article::publiclyVisible()->max('published_at');
        $years = [];

        if ($first && $last) {
            for ($y = Carbon::parse($last)->year; $y >= Carbon::parse($first)->year; $y--) {
                $count = $this->inYear($y)->count();
                if ($count > 0) {
                    $years[] = ['year' => $y, 'count' => $count];
                }
            }
        }

        return Inertia::render('site/archives', [
            'meta' => Seo::page('Archives', 'Browse every published story by year.', '/archives'), 'nav' => PublicData::nav(), 'years' => $years]);
    }

    public function year(Request $request, int $year)
    {
        $filters = $request->validate([
            'category' => ['nullable', 'string', 'max:100'],
            'month' => ['nullable', 'integer', 'between:1,12'],
            'sort' => ['nullable', 'in:newest,oldest'],
        ]);

        $category = Category::where('is_active', true)
            ->where('slug', (string) ($filters['category'] ?? ''))
            ->first();

        $query = $this->inYear($year);
        abort_unless($query->exists(), 404);

        $articles = $this->inYear($year)->with(['category:id,name,slug', 'author:id,name', 'leadMedia'])
            ->when($category, fn ($q) => $q->where('category_id', $category->id))
            ->when(isset($filters['month']), fn ($q) => $q->whereMonth('published_at', $filters['month']))
            ->when(($filters['sort'] ?? 'newest') === 'oldest',
                fn ($q) => $q->oldest('published_at'),
                fn ($q) => $q->latest('published_at'))
            ->paginate(20)->withQueryString()
            ->through(fn (Article $a) => PublicData::card($a));

        return Inertia::render('site/archive-year', [
            'meta' => Seo::page("Archive {$year}", "Stories published in {$year}.", Seo::paged("/archives/{$year}")),
            'nav' => PublicData::nav(),
            'year' => $year,
            'category' => $category?->slug,
            'month' => isset($filters['month']) ? (int) $filters['month'] : null,
            'sort' => $filters['sort'] ?? 'newest',
            'articles' => $articles,
        ]);
    }

    private function inYear(int $year)
    {
        $start = Carbon::create($year, 1, 1)->startOfYear();

        return Article::publiclyVisible()->whereBetween('published_at', [$start, $start->copy()->endOfYear()]);
    }
}
