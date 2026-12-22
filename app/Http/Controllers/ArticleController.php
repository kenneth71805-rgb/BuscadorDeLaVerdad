<?php

namespace App\Http\Controllers;

use App\Enums\ArticleStatus as S;
use App\Enums\Role;
use App\Exceptions\InvalidImage;
use App\Exceptions\InvalidStatusTransition;
use App\Http\Requests\ArticleRequest;
use App\Models\Article;
use App\Models\ArticleComment;
use App\Models\ArticleDraftSnapshot;
use App\Models\ArticleStatusHistory;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Media;
use App\Models\User;
use App\Services\ArticleStats;
use App\Services\ArticleWorkflow;
use App\Services\MediaStore;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Throwable;

class ArticleController extends Controller
{
    use AuthorizesRequests;

    private const LABELS = [
        'draft' => 'Back to draft',
        'submitted' => 'Submit for review',
        'category_approved' => 'Approve for the editor',
        'in_review' => 'Start editorial review',
        'revision_requested' => 'Return for revision',
        'resubmitted' => 'Resubmit',
        'approved' => 'Approve',
        'scheduled' => 'Schedule',
        'published' => 'Publish now',
        'rejected' => 'Reject',
        'archived' => 'Archive',
    ];

    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->hasRole(Role::CategoryHead, Role::EditorialBoard)) {
            $user->loadMissing('categories:id');
        }

        $status = (string) $request->query('status', '');
        $statusValue = S::tryFrom($status);
        $q = trim((string) $request->query('q', ''));
        $categoryId = $request->integer('category');
        $availableCategories = $user->hasRole(Role::CategoryHead, Role::EditorialBoard)
            ? $user->categories()->where('categories.is_active', true)->orderBy('categories.sort_order')->get(['categories.id', 'categories.name'])
            : Category::query()->where('is_active', true)->orderBy('sort_order')->get(['id', 'name']);
        $categoryIds = $availableCategories->pluck('id')->all();
        $categoryFilter = in_array($categoryId, $categoryIds, true) ? $categoryId : null;

        $articles = Article::query()->visibleTo($user)->with(['category:id,name', 'author:id,name'])
            ->when($status === 'pending', fn ($query) => $query->whereIn('status', array_map(fn (S $s) => $s->value, ArticleStats::PENDING)))
            ->when($status !== 'pending' && $statusValue, fn ($query) => $query->where('status', $statusValue->value))
            ->when($categoryFilter !== null, fn ($query) => $query->where('category_id', $categoryFilter))
            ->when($q !== '', fn ($query) => $query->where('title', 'like', '%'.addcslashes($q, '%_\\').'%'))
            ->latest('updated_at')->paginate(20)->withQueryString()
            ->through(fn (Article $a) => [
                'id' => $a->id,
                'title' => $a->title,
                'category_id' => $a->category_id,
                'category' => $a->category->name,
                'author' => $a->author->name,
                'status' => $a->status->value,
                'archived_at' => $a->archived_at?->toIso8601String(),
                'can_edit' => $user->can('update', $a),
                'can_archive' => $user->can('archive', $a),
                'updated_at' => $a->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('articles/index', [
            'articles' => $articles,
            'filters' => [
                'status' => $status !== '' ? $status : null,
                'q' => $q,
                'category' => $categoryFilter,
            ],
            'categories' => $availableCategories->map(fn ($category) => [
                'id' => $category->id,
                'name' => $category->name,
            ])->values()->all(),
        ]);
    }

    public function create(Request $request)
    {
        $this->authorize('create', Article::class);

        return Inertia::render('articles/create', ['categories' => $this->writableCategories($request)]);
    }

    public function store(ArticleRequest $request, MediaStore $store)
    {
        $this->authorize('create', Article::class);
        $leadPhoto = null;

        try {
            $article = DB::transaction(function () use ($request, $store, &$leadPhoto) {
                $article = new Article($request->safe()->only(['category_id', 'title', 'subtitle', 'body']));
                $article->author_id = $request->user()->id;
                $article->slug = $this->uniqueSlug($article->title);
                $article->status = S::Draft;
                $article->save();

                $this->applyLeadPhoto($request, $article, $store, $leadPhoto);

                ArticleStatusHistory::create([
                    'article_id' => $article->id, 'from_status' => null, 'to_status' => S::Draft->value,
                    'actor_id' => $request->user()->id,
                ]);
                AuditLog::record('article.created', $article, [], $request->user());

                return $article;
            });
        } catch (Throwable $exception) {
            if ($leadPhoto) {
                $store->delete($leadPhoto);
            }

            throw $exception;
        }

        return redirect()->route('articles.show', $article)->with('success', 'Draft saved.');
    }

    public function show(Request $request, Article $article)
    {
        $this->authorize('view', $article);
        $user = $request->user();
        $article->load(['category:id,name,slug', 'author:id,name', 'leadMedia', 'statusHistory.actor:id,name']);
        $article->load(['comments.author:id,name', 'draftSnapshots.actor:id,name']);

        return Inertia::render('articles/show', [
            'article' => [
                'id' => $article->id,
                'title' => $article->title,
                'subtitle' => $article->subtitle,
                'paragraphs' => array_values(array_filter(preg_split('/\R{2,}/', trim($article->body)))),
                'category' => $article->category->name,
                'author' => $article->author->name,
                'status' => $article->status->value,
                'scheduled_for' => $article->scheduled_for?->toIso8601String(),
                'published_at' => $article->published_at?->toIso8601String(),
                'public_url' => $article->status === S::Published
                    ? route('site.article', [$article->category->slug, $article->slug], false) : null,
            ],
            'lead' => $article->leadMedia ? [
                'id' => $article->leadMedia->id, 'url' => $article->leadMedia->url('large'), 'alt' => $article->leadMedia->alt,
                'caption' => $article->leadMedia->caption, 'credit' => $article->leadMedia->credit,
                'credit_attribution' => $article->leadMedia->creditAttribution(),
                'is_public' => $article->leadMedia->is_public, 'can_release' => $user->can('release', $article->leadMedia),
            ] : null,
            'can_edit' => $user->can('update', $article),
            'can_correct' => $user->can('correct', $article),
            'pending_correction' => ($pending = $article->revisions()->where('status', 'pending')->first()) ? ['id' => $pending->id] : null,
            'corrections' => $article->revisions()->where('status', '!=', 'pending')->get()->map(fn ($r) => [
                'id' => $r->id, 'version' => $r->version, 'status' => $r->status, 'at' => $r->decided_at?->toIso8601String(),
            ]),
            'comments' => $article->comments->map(fn (ArticleComment $comment) => [
                'id' => $comment->id,
                'body' => $comment->body,
                'author' => $comment->author?->name ?? 'Former staff member',
                'at' => $comment->created_at?->toIso8601String(),
            ]),
            'draft_snapshots' => $article->draftSnapshots->map(fn (ArticleDraftSnapshot $snapshot) => [
                'id' => $snapshot->id,
                'title' => $snapshot->title,
                'actor' => $snapshot->actor?->name ?? 'Former staff member',
                'at' => $snapshot->created_at?->toIso8601String(),
            ]),
            'actions' => $this->actionsFor($request, $article),
            'history' => $article->statusHistory->map(fn (ArticleStatusHistory $h) => [
                'id' => $h->id,
                'from' => $h->from_status?->value,
                'to' => $h->to_status->value,
                'actor' => $h->actor?->name ?? 'System',
                'reason' => $h->reason,
                'at' => $h->created_at?->toIso8601String(),
            ]),
        ]);
    }

    public function edit(Request $request, Article $article)
    {
        $this->authorize('update', $article);
        $article->loadMissing('leadMedia');

        return Inertia::render('articles/edit', [
            'article' => array_merge(
                $article->only(['id', 'title', 'subtitle', 'body', 'category_id']),
                ['status' => $article->status->value],
            ),
            'categories' => $this->writableCategories($request),
            'leadPhoto' => $article->leadMedia && Gate::forUser($request->user())->allows('view', $article->leadMedia)
                ? [
                    'url' => $article->leadMedia->url('medium'),
                    'alt' => $article->leadMedia->alt,
                    'credit_attribution' => $article->leadMedia->creditAttribution(),
                ]
                : null,
            'hasLeadPhoto' => $article->lead_media_id !== null,
        ]);
    }

    public function update(ArticleRequest $request, Article $article, MediaStore $store)
    {
        $this->authorize('update', $article); // slug and status are never touched here
        $leadPhoto = null;

        try {
            DB::transaction(function () use ($request, $article, $store, &$leadPhoto) {
                $previous = $article->replicate();
                $article->fill($request->safe()->only(['category_id', 'title', 'subtitle', 'body']));
                if ($article->isDirty(['category_id', 'title', 'subtitle', 'body']) || $request->hasFile('lead_photo') || $request->boolean('remove_lead_photo')) {
                    $this->recordDraftSnapshot($article, $previous, $request->user());
                }
                $article->save();
                $this->applyLeadPhoto($request, $article, $store, $leadPhoto);
                AuditLog::record('article.updated', $article, [], $request->user());
            });
        } catch (Throwable $exception) {
            if ($leadPhoto) {
                $store->delete($leadPhoto);
            }

            throw $exception;
        }

        return redirect()->route('articles.show', $article)->with('success', 'Changes saved.');
    }

    public function comment(Request $request, Article $article)
    {
        $this->authorize('view', $article);
        $data = $request->validate(['body' => ['required', 'string', 'max:2000']]);
        $comment = new ArticleComment(['body' => $data['body']]);
        $comment->user_id = $request->user()->id;
        $article->comments()->save($comment);
        AuditLog::record('article.commented', $article, ['comment_id' => $comment->id], $request->user());

        return back()->with('success', 'Internal comment added.');
    }

    public function restoreSnapshot(Request $request, Article $article, int $snapshot)
    {
        $this->authorize('update', $article);
        $draftSnapshot = $article->draftSnapshots()->whereKey($snapshot)->firstOrFail();

        DB::transaction(function () use ($request, $article, $draftSnapshot): void {
            $previous = $article->replicate();
            $article->fill([
                'category_id' => $draftSnapshot->category_id,
                'title' => $draftSnapshot->title,
                'subtitle' => $draftSnapshot->subtitle,
                'body' => $draftSnapshot->body,
                'lead_media_id' => $draftSnapshot->lead_media_id,
            ]);
            if ($article->isDirty(['category_id', 'title', 'subtitle', 'body', 'lead_media_id'])) {
                $this->recordDraftSnapshot($article, $previous, $request->user());
            }
            $article->save();
            AuditLog::record('article.draft_restored', $article, ['snapshot_id' => $draftSnapshot->id], $request->user());
        });

        return redirect()->route('articles.show', $article)->with('success', 'Draft version restored.');
    }

    public function archive(Request $request, Article $article)
    {
        $this->authorize('archive', $article);
        $data = $request->validate(['archived' => ['required', 'boolean']]);
        $article->archived_at = $data['archived'] ? ($article->archived_at ?? now()) : null;
        $article->save();
        AuditLog::record(
            $data['archived'] ? 'article.archived' : 'article.restored',
            $article,
            ['archived' => $data['archived']],
            $request->user(),
        );

        return back()->with('success', $data['archived'] ? 'Article archived.' : 'Article restored.');
    }

    public function transition(Request $request, Article $article, ArticleWorkflow $workflow)
    {
        $this->authorize('view', $article);

        $data = $request->validate([
            'to' => ['required', Rule::enum(S::class)],
            'reason' => ['nullable', 'string', 'max:2000'],
            'scheduled_for' => ['nullable', 'date'],
        ]);

        try {
            $workflow->transition(
                $article,
                S::from($data['to']),
                $request->user(),
                $data['reason'] ?? null,
                ! empty($data['scheduled_for']) ? Carbon::parse($data['scheduled_for']) : null,
            );
        } catch (InvalidStatusTransition $e) {
            return back()->withErrors(['transition' => $e->getMessage()]);
        }

        return redirect()->route('articles.show', $article)->with('success', 'Status updated.');
    }

    /** @return list<array{to:string,label:string,needs_reason:bool,needs_schedule:bool,danger:bool}> */
    private function actionsFor(Request $request, Article $article): array
    {
        $user = $request->user();
        $override = $user->hasRole(Role::Admin);

        return collect($article->status->allowedNext($override))
            ->filter(fn (S $to) => Gate::forUser($user)->allows('transition', [$article, $to]))
            ->map(fn (S $to) => [
                'to' => $to->value,
                'label' => self::LABELS[$to->value].($override ? ' (override)' : ''),
                'needs_reason' => S::requiresReason($to) || $override,
                'needs_schedule' => $to === S::Scheduled,
                'danger' => in_array($to, [S::Rejected, S::RevisionRequested], true),
            ])->values()->all();
    }

    private function applyLeadPhoto(ArticleRequest $request, Article $article, MediaStore $store, ?Media &$leadPhoto): void
    {
        if ($request->hasFile('lead_photo')) {
            try {
                $credit = trim((string) $request->validated('lead_photo_credit'));
                $creditType = $request->validated('lead_photo_credit_type') ?? 'photo_source';
                $creditLabel = match ($creditType) {
                    'graphics_by' => 'Graphics by',
                    'illustration_by' => 'Illustration by',
                    'other' => trim((string) $request->validated('lead_photo_credit_custom_label')),
                    default => 'Photo Source',
                };

                $leadPhoto = $store->store(
                    $request->file('lead_photo'),
                    $request->user(),
                    $request->validated('lead_photo_alt'),
                    credit: $credit !== '' ? $credit : null,
                    creditLabel: $credit !== '' ? $creditLabel : null,
                );
            } catch (InvalidImage $exception) {
                throw ValidationException::withMessages(['lead_photo' => $exception->getMessage()]);
            }

            $article->lead_media_id = $leadPhoto->id;
            $article->save();
            AuditLog::record('media.uploaded', $leadPhoto, ['source' => 'article_lead'], $request->user());

            return;
        }

        if ($request->boolean('remove_lead_photo')) {
            $article->lead_media_id = null;
            $article->save();
        }
    }

    private function recordDraftSnapshot(Article $article, Article $version, User $actor): void
    {
        $article->draftSnapshots()->create([
            'actor_id' => $actor->id,
            'category_id' => $version->category_id,
            'lead_media_id' => $version->lead_media_id,
            'title' => $version->title,
            'subtitle' => $version->subtitle,
            'body' => $version->body,
        ]);
    }

    private function writableCategories(Request $request): array
    {
        $user = $request->user();

        $query = $user->hasRole(Role::CategoryHead, Role::EditorialBoard)
            ? $user->categories()->orderBy('sort_order')
            : Category::query()->where('is_active', true)->orderBy('sort_order');

        return $query->get(['categories.id', 'categories.name'])
            ->map(fn ($c) => ['id' => $c->id, 'name' => $c->name])->all();
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::limit(Str::slug($title) ?: 'story', 80, '');
        $slug = $base;
        for ($i = 2; Article::withTrashed()->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
