<?php

namespace App\Http\Controllers\Site;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Models\Issue;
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
        return Inertia::render('site/issues', [
            'meta' => Seo::page('Issues', 'Explore and download complete editions of Los Sueños as PDF or image files.', Seo::paged('/issues')),
            'nav' => PublicData::nav(),
            'issues' => Issue::publicOnly()->with('cover')->latest('issue_date')->paginate(12)->through(fn (Issue $i) => self::card($i)),
        ]);
    }

    public function show(string $slug)
    {
        $issue = Issue::publicOnly()->with('cover')->where('slug', $slug)->firstOrFail();

        return Inertia::render('site/issue', [
            'meta' => Seo::page($issue->title, $issue->description ?: "Issue: {$issue->title}", route('site.issue', $issue->slug, false), [
                'image' => $issue->cover && $issue->cover->is_public
                    ? url($issue->cover->url('large'))
                    : ($issue->image_path ? url(route('site.issue.image', $issue->slug, false)) : null),
            ]),
            'nav' => PublicData::nav(),
            'issue' => self::card($issue, false) + ['description' => $issue->description, 'download_url' => route('site.issue.download', $issue->slug, false),
                'edition_type' => $issue->image_path ? 'image' : 'pdf',
                'image_url' => $issue->image_path ? route('site.issue.image', $issue->slug, false) : null,
                'size_mb' => round(($issue->image_bytes ?? $issue->pdf_bytes ?? 0) / 1048576, 1)],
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
        return [
            'title' => $i->title, 'slug' => $i->slug, 'issue_date' => $i->issue_date->toDateString(),
            'url' => route('site.issue', $i->slug, false),
            'cover' => $i->cover && $i->cover->is_public
                ? ['url' => $i->cover->url('medium'), 'alt' => $i->cover->alt]
                : ($editionAsFallback && $i->image_path ? ['url' => route('site.issue.image', $i->slug, false), 'alt' => "{$i->title} edition"] : null),
        ];
    }
}
