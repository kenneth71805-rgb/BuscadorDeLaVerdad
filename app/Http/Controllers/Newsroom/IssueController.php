<?php

namespace App\Http\Controllers\Newsroom;

use App\Exceptions\InvalidImage;
use App\Exceptions\InvalidPdf;
use App\Http\Controllers\Controller;
use App\Http\Requests\IssueRequest;
use App\Models\AuditLog;
use App\Models\Issue;
use App\Models\Media;
use App\Services\MediaStore;
use App\Support\ImageVariants;
use App\Support\PdfValidator;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class IssueController extends Controller
{
    public function index()
    {
        return Inertia::render('newsroom/issues/index', [
            'issues' => Issue::with('cover:id,alt')->latest('issue_date')->get()->map(fn (Issue $i) => [
                'id' => $i->id, 'title' => $i->title, 'issue_date' => $i->issue_date->toDateString(),
                'is_public' => $i->is_public, 'has_edition' => $i->pdf_path !== null || $i->image_path !== null,
                'cover_url' => $i->cover?->url('thumb'), 'cover_alt' => $i->cover?->alt,
                'archived_at' => $i->archived_at?->toIso8601String(),
                'public_url' => $i->is_public && ! $i->archived_at && ($i->pdf_path || $i->image_path)
                    ? route('site.issue', $i->slug, false) : null,
            ]),
        ]);
    }

    public function create()
    {
        return Inertia::render('newsroom/issues/create', ['media' => $this->library()]);
    }

    public function store(IssueRequest $request, MediaStore $mediaStore)
    {
        $data = $request->validated();
        $edition = $request->file('edition');
        if (! $edition) {
            throw ValidationException::withMessages(['edition' => 'Choose a PDF or image edition.']);
        }

        $issue = new Issue(['title' => $data['title'], 'description' => $data['description'] ?? null,
            'issue_date' => $data['issue_date'], 'cover_media_id' => $this->coverMediaId($request, $data, $mediaStore)]);
        $issue->slug = $this->uniqueSlug($data['title']);
        $issue->is_public = (bool) $data['is_public'];
        $issue->created_by = $request->user()->id;
        $editionType = $this->attachEdition($issue, $edition);
        $issue->save();
        AuditLog::record('issue.created', $issue, ['public' => $issue->is_public, 'edition_type' => $editionType], $request->user());

        return redirect()->route('newsroom.issues.index')->with('success', 'Issue saved.');
    }

    public function edit(Issue $issue)
    {
        return Inertia::render('newsroom/issues/edit', [
            'issue' => $issue->only(['id', 'title', 'description', 'cover_media_id', 'is_public']) + [
                'issue_date' => $issue->issue_date->toDateString(),
                'has_edition' => $issue->pdf_path !== null || $issue->image_path !== null,
            ],
            'media' => $this->library(),
        ]);
    }

    public function update(IssueRequest $request, Issue $issue, MediaStore $mediaStore)
    {
        $data = $request->validated();
        $edition = $request->file('edition');

        $issue->fill(['title' => $data['title'], 'description' => $data['description'] ?? null,
            'issue_date' => $data['issue_date'], 'cover_media_id' => $this->coverMediaId($request, $data, $mediaStore)]); // slug stays fixed
        $issue->is_public = (bool) $data['is_public'];

        $oldPaths = array_filter([$issue->pdf_path, $issue->image_path]);
        $editionType = null;
        if ($edition) {
            $editionType = $this->attachEdition($issue, $edition);
        }
        $issue->save();
        foreach ($oldPaths as $oldPath) {
            if ($oldPath !== $issue->pdf_path && $oldPath !== $issue->image_path) {
                Storage::disk('local')->delete($oldPath);
            }
        }
        AuditLog::record('issue.updated', $issue, [
            'public' => $issue->is_public,
            'edition_replaced' => (bool) $edition,
            'edition_type' => $editionType,
        ], $request->user());

        return redirect()->route('newsroom.issues.index')->with('success', 'Issue saved.');
    }

    public function archive(Request $request, Issue $issue)
    {
        $data = $request->validate(['archived' => ['required', 'boolean']]);
        $issue->archived_at = $data['archived'] ? ($issue->archived_at ?? now()) : null;
        $issue->save();
        AuditLog::record(
            $data['archived'] ? 'issue.archived' : 'issue.restored',
            $issue,
            ['archived' => $data['archived']],
            $request->user(),
        );

        return back()->with('success', $data['archived'] ? 'Issue archived.' : 'Issue restored.');
    }

    private function attachEdition(Issue $issue, UploadedFile $file): string
    {
        $signature = file_get_contents($file->getRealPath(), false, null, 0, 5);
        if ($signature === '%PDF-') {
            try {
                PdfValidator::assertSafe($file->getRealPath());
            } catch (InvalidPdf $e) {
                throw ValidationException::withMessages(['edition' => $e->getMessage()]);
            }

            $path = 'issues/'.Str::ulid().'.pdf';
            if (! Storage::disk('local')->putFileAs('issues', $file, basename($path))) {
                throw new \RuntimeException('The PDF edition could not be stored.');
            }
            $issue->pdf_path = $path;
            $issue->pdf_bytes = $file->getSize();
            $issue->image_path = null;
            $issue->image_bytes = null;

            return 'pdf';
        }

        try {
            $image = ImageVariants::make($file->getRealPath())['variants']['original']['data'];
        } catch (InvalidImage $e) {
            throw ValidationException::withMessages(['edition' => $e->getMessage()]);
        }

        $path = 'issues/'.Str::ulid().'.jpg';
        if (! Storage::disk('local')->put($path, $image)) {
            throw new \RuntimeException('The image edition could not be stored.');
        }
        $issue->image_path = $path;
        $issue->image_bytes = strlen($image);
        $issue->pdf_path = null;
        $issue->pdf_bytes = null;

        return 'image';
    }

    private function library(): array
    {
        return Media::latest('id')->limit(120)->get()
            ->map(fn (Media $m) => ['id' => $m->id, 'url' => $m->url('thumb'), 'alt' => $m->alt, 'is_public' => $m->is_public])->all();
    }

    private function coverMediaId(IssueRequest $request, array $data, MediaStore $mediaStore): ?int
    {
        if (! $request->hasFile('cover')) {
            return $data['cover_media_id'] ?? null;
        }

        try {
            $media = $mediaStore->store($request->file('cover'), $request->user(), $data['cover_alt']);
        } catch (InvalidImage $e) {
            throw ValidationException::withMessages(['cover' => $e->getMessage()]);
        }

        AuditLog::record('media.uploaded', $media, ['source' => 'issue_cover'], $request->user());

        return $media->id;
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::limit(Str::slug($title) ?: 'issue', 80, '');
        $slug = $base;
        for ($i = 2; Issue::where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
