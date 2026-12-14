<?php

namespace App\Http\Controllers\Site;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\Issue;
use App\Support\IssuePresentation;
use App\Support\PublicData;
use App\Support\Seo;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class IssueController extends Controller
{
    public function index()
    {
        $issues = Issue::publicOnly()->with('cover')->latest('issue_date')->paginate(12)
            ->through(fn (Issue $i) => self::card($i));
        $firstCover = $issues->getCollection()->first()['cover']['url'] ?? null;

        return Inertia::render('site/issues', [
            'meta' => Seo::page('Issues', 'Explore and download complete editions of Los Sueños as PDF or image files.', Seo::paged('/issues'), [
                'image' => $firstCover ? url($firstCover) : null,
            ]),
            'nav' => PublicData::nav(),
            'issues' => $issues,
        ]);
    }

    public function show(string $slug)
    {
        $issue = Issue::publicOnly()->with('cover')->where('slug', $slug)->firstOrFail();
        $publishedIssues = Issue::publicOnly()->with('cover')->orderByDesc('issue_date')->orderByDesc('id')->get();
        $currentIndex = $publishedIssues->search(fn (Issue $item) => $item->id === $issue->id);
        $previous = $currentIndex !== false ? $publishedIssues->get($currentIndex + 1) : null;
        $next = $currentIndex !== false ? $publishedIssues->get($currentIndex - 1) : null;
        $more = $publishedIssues->filter(fn (Issue $item) => $item->id !== $issue->id)->take(3);
        $card = self::card($issue, false);
        $fileSize = $issue->pdf_bytes ?? $issue->image_bytes;
        $coverImage = $card['cover']['url'] ?? null;

        $jsonLd = [
            '@context' => 'https://schema.org',
            '@type' => 'PublicationIssue',
            'name' => $issue->title,
            'datePublished' => $issue->issue_date->toDateString(),
            'isPartOf' => [
                '@type' => 'Periodical',
                'name' => 'Los Sueños',
                'publisher' => [
                    '@type' => 'Organization',
                    'name' => 'Los Sueños',
                ],
            ],
        ];
        if ($issue->description) {
            $jsonLd['description'] = $issue->description;
        }
        if ($coverImage) {
            $jsonLd['image'] = url($coverImage);
        }

        return Inertia::render('site/issue', [
            'meta' => Seo::page($issue->title, $issue->description ?: "Issue: {$issue->title}", route('site.issue', $issue->slug, false), [
                'type' => 'article',
                'image' => $coverImage ? url($coverImage) : null,
                'jsonld' => $jsonLd,
            ]),
            'nav' => PublicData::nav(),
            'issue' => $card + ['description' => $issue->description, 'download_url' => route('site.issue.download', $issue->slug, false),
                'edition_type' => $issue->image_path ? 'image' : 'pdf',
                'image_url' => $issue->image_path ? route('site.issue.image', $issue->slug, false) : null,
                'file_size' => $fileSize,
                'page_count' => null],
            'previousIssue' => $previous ? self::card($previous) : null,
            'nextIssue' => $next ? self::card($next) : null,
            'moreIssues' => $more->map(fn (Issue $item) => self::card($item))->values()->all(),
        ]);
    }

    public function download(Request $request, string $slug)
    {
        $issue = Issue::where('slug', $slug)
            ->where(fn ($query) => $query->whereNotNull('pdf_path')->orWhereNotNull('image_path'))
            ->firstOrFail();

        if (! $issue->is_public) {
            $user = $request->user();
            abort_unless($user && $user->hasRole(Role::Admin, Role::EditorInChief), 404); // staff may preview unpublished issues
        }

        $disk = Storage::disk('local');
        $isImage = $issue->image_path !== null;
        $path = $isImage ? $issue->image_path : $issue->pdf_path;
        abort_unless($path && $disk->exists($path), 404);

        return response()->download($disk->path($path), $issue->slug.($isImage ? '.jpg' : '.pdf'), [
            'Content-Type' => $isImage ? 'image/jpeg' : 'application/pdf',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function image(string $slug): BinaryFileResponse
    {
        $issue = Issue::publicOnly()->whereNotNull('image_path')->where('slug', $slug)->firstOrFail();
        $disk = Storage::disk('local');
        abort_unless($disk->exists($issue->image_path), 404);

        return response()->file($disk->path($issue->image_path), [
            'Content-Type' => 'image/jpeg',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public static function card(Issue $i, bool $editionAsFallback = true): array
    {
        $cover = $i->cover && $i->cover->is_public
            ? [
                'url' => $i->cover->url('medium'),
                'alt' => $i->cover->alt ?: "Cover of {$i->title}",
                'width' => $i->cover->width,
                'height' => $i->cover->height,
                'focal' => null,
                'is_front_page' => false,
            ]
            : ($editionAsFallback && $i->image_path
                ? ['url' => route('site.issue.image', $i->slug, false), 'alt' => "Cover of {$i->title}", 'width' => null, 'height' => null, 'focal' => null, 'is_front_page' => true]
                : null);

        return [
            'title' => IssuePresentation::normalizeHeadline($i->title), 'slug' => $i->slug, 'issue_date' => $i->issue_date->toDateString(),
            'url' => route('site.issue', $i->slug, false),
            'description' => $i->description,
            'page_count' => null,
            'cover' => $cover,
        ];
    }
}
