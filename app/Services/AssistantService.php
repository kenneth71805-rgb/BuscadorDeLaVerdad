<?php

namespace App\Services;

use App\Models\Article;
use App\Models\CalendarEvent;
use App\Models\Category;
use App\Models\FaqEntry;
use App\Models\Issue;
use App\Models\Setting;
use App\Models\StaffProfile;

/**
 * The website helper. It is a plain rule-based FAQ matcher, NOT an AI model, and it says so.
 * It answers only from (1) FAQ entries that staff wrote and (2) information already public on the site.
 * It never reads drafts, staff accounts, assignments, audit logs or settings other than public contact details.
 */
class AssistantService
{
    private const STOP = ['a', 'an', 'the', 'is', 'are', 'was', 'be', 'do', 'does', 'did', 'i', 'me', 'my', 'we', 'you', 'your', 'to', 'of', 'in', 'on', 'for', 'and', 'or', 'it', 'this', 'that', 'can', 'how', 'what', 'where', 'when', 'why', 'there', 'any', 'about', 'with', 'at', 'have', 'has', 'please', 'want', 'like', 'get', 'send'];

    /** Built-in topics answered from public data. keyword => topic */
    private const TOPICS = [
        'sections' => ['section', 'category', 'topic', 'sport', 'feature', 'opinion', 'editorial'],
        'contact' => ['contact', 'email', 'address', 'reach', 'phone', 'office', 'facebook', 'instagram', 'social'],
        'events' => ['event', 'happening', 'schedule', 'calendar'],
        'galleries' => ['gallery', 'photo', 'picture', 'album'],
        'latest' => ['latest', 'newest', 'recent', 'headline'],
        'issues' => ['issue', 'pdf', 'download', 'edition', 'magazine', 'print'],
        'search' => ['search', 'find', 'archive', 'old'],
        'about' => ['mission', 'vision', 'history', 'who'],
        'staff' => ['staff', 'editor', 'editors', 'writer', 'writers', 'team', 'manage', 'runs'],
        'corrections' => ['correction', 'corrections', 'incorrect', 'mistake', 'error', 'typo'],
        'identity' => ['los', 'suenos', 'sueños', 'publication', 'newspaper', 'campus', 'kolehiyo', 'dasmarinas', 'dasmariñas'],
    ];

    /** @return list<string> */
    public static function tokens(string $text): array
    {
        $words = preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower($text), -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $out = [];
        foreach ($words as $w) {
            if (in_array($w, self::STOP, true) || mb_strlen($w) < 2) {
                continue;
            }
            $out[] = match (true) {
                mb_strlen($w) > 4 && str_ends_with($w, 'ies') => mb_substr($w, 0, -3).'y',
                mb_strlen($w) > 3
                    && str_ends_with($w, 's')
                    && ! str_ends_with($w, 'ss')
                    && ! str_ends_with($w, 'us')
                    && ! str_ends_with($w, 'is')
                    && $w !== 'news' => mb_substr($w, 0, -1),
                default => $w,
            };
        }

        return array_values(array_unique($out));
    }

    /** @return array{answer:string,links:list<array{label:string,url:string}>,source:string}|null */
    public function answer(string $question): ?array
    {
        $tokens = self::tokens(mb_substr($question, 0, 200));
        if ($tokens === []) {
            return null;
        }

        return $this->fromFaq($tokens) ?? $this->fromSite($tokens);
    }

    private function fromFaq(array $tokens): ?array
    {
        $best = null;
        $bestScore = 0;
        $ambiguous = false;

        foreach (FaqEntry::query()
            ->select(['question', 'answer', 'keywords'])
            ->whereNull('archived_at')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get() as $entry) {
            $score = 0;
            foreach (self::tokens((string) $entry->keywords) as $k) {
                $score += in_array($k, $tokens, true) ? 2 : 0; // keywords chosen by editors count double
            }
            foreach (self::tokens($entry->question) as $q) {
                $score += in_array($q, $tokens, true) ? 1 : 0;
            }
            if ($score > $bestScore) {
                [$best, $bestScore] = [$entry, $score];
                $ambiguous = false;
            } elseif ($score > 0 && $score === $bestScore) {
                $ambiguous = true;
            }
        }

        return $best && $bestScore >= 2 && ! $ambiguous ? ['answer' => $best->answer, 'links' => [], 'source' => 'faq'] : null;
    }

    private function fromSite(array $tokens): ?array
    {
        $topic = null;
        $top = 0;
        $ambiguous = false;
        foreach (self::TOPICS as $name => $words) {
            $topicTokens = array_map(fn ($word) => self::tokens($word)[0] ?? $word, $words);
            $hits = count(array_intersect($tokens, $topicTokens));
            if ($hits > $top) {
                [$topic, $top] = [$name, $hits];
                $ambiguous = false;
            } elseif ($hits > 0 && $hits === $top) {
                $ambiguous = true;
            }
        }

        return $topic && ! $ambiguous ? $this->{'topic'.ucfirst($topic)}() : null;
    }

    private function reply(string $answer, array $links = []): array
    {
        return ['answer' => $answer, 'links' => $links, 'source' => 'site'];
    }

    private function topicSections(): array
    {
        $cats = Category::where('is_active', true)->where('show_in_nav', true)->orderBy('sort_order')->get();

        return $cats->isEmpty()
            ? $this->reply('No sections are published yet.')
            : $this->reply('The publication has these sections:', $cats->map(fn ($c) => ['label' => $c->name, 'url' => '/'.$c->slug])->all());
    }

    private function topicContact(): array
    {
        $s = Setting::allValues();
        $lines = array_filter([
            $s['contact_email'] ? "Email: {$s['contact_email']}" : null,
            $s['contact_address'] ? "Office: {$s['contact_address']}" : null,
        ]);
        $links = array_values(array_filter([
            ['label' => 'Contact form', 'url' => '/contact'],
            $s['facebook_url'] ? ['label' => 'Facebook', 'url' => $s['facebook_url']] : null,
            $s['instagram_url'] ? ['label' => 'Instagram', 'url' => $s['instagram_url']] : null,
        ]));

        return $this->reply($lines ? implode("\n", $lines) : 'The newsroom has not published a contact email yet. Please use the contact form.', $links);
    }

    private function topicEvents(): array
    {
        $events = CalendarEvent::whereNull('archived_at')->where('is_public', true)->where('starts_at', '>=', now()->startOfDay())->orderBy('starts_at')->limit(3)->get();

        return $events->isEmpty()
            ? $this->reply('No public events are scheduled right now.', [['label' => 'Events page', 'url' => '/events']])
            : $this->reply("Upcoming events:\n".$events->map(fn ($e) => '• '.$e->title.' — '.$e->starts_at->format('M j, Y g:i A'))->implode("\n"), [['label' => 'All events', 'url' => '/events']]);
    }

    private function topicGalleries(): array
    {
        return $this->reply('Browse published photo collections from campus life and the Los Sueños newsroom.', [
            ['label' => 'Photo galleries', 'url' => '/galleries'],
        ]);
    }

    private function topicLatest(): array
    {
        $articles = Article::publiclyVisible()->with('category:id,slug')->latest('published_at')->limit(3)->get();

        return $articles->isEmpty()
            ? $this->reply('No stories have been published yet.', [['label' => 'Home', 'url' => '/']])
            : $this->reply('The latest stories:', $articles->map(fn ($a) => ['label' => $a->title, 'url' => route('site.article', [$a->category->slug, $a->slug], false)])->all());
    }

    private function topicIssues(): array
    {
        $issues = Issue::publicOnly()->latest('issue_date')->limit(3)->get();

        return $issues->isEmpty()
            ? $this->reply('No issues have been published yet.')
            : $this->reply('Recent issues (you can download the PDF on each page):', $issues->map(fn ($i) => ['label' => $i->title, 'url' => route('site.issue', $i->slug, false)])->all());
    }

    private function topicSearch(): array
    {
        return $this->reply('Use the search box at the top of any page, or browse older stories by year in the Archives.', [['label' => 'Archives', 'url' => '/archives']]);
    }

    private function topicAbout(): array
    {
        $s = Setting::allValues();
        $text = collect([
            $s['about_history'] ? "History: {$s['about_history']}" : null,
            $s['about_mission'] ? "Mission: {$s['about_mission']}" : null,
            $s['about_vision'] ? "Vision: {$s['about_vision']}" : null,
            $s['about_principles'] ? "Editorial principles: {$s['about_principles']}" : null,
        ])->filter()->implode("\n\n");

        return $this->reply($text ?: 'You can read about the publication and meet its editors on the About page.', [['label' => 'About Los Sueños', 'url' => '/about']]);
    }

    private function topicIdentity(): array
    {
        $s = Setting::allValues();
        $mission = $s['about_mission'] ? "\nMission: {$s['about_mission']}" : '';

        return $this->reply(
            "Los Sueños is the student newspaper of Kolehiyo ng Lungsod ng Dasmariñas. It publishes campus news, opinions, features, and photo reporting.{$mission}",
            [
                ['label' => 'About Los Sueños', 'url' => '/about'],
                ['label' => 'Latest stories', 'url' => '/'],
                ['label' => 'Recent issues', 'url' => '/issues'],
            ],
        );
    }

    private function topicStaff(): array
    {
        $profiles = StaffProfile::publicOnly()
            ->whereNull('archived_at')
            ->with('category:id,name')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->limit(8)
            ->get();

        if ($profiles->isEmpty()) {
            return $this->reply('Public staff profiles have not been published yet.', [['label' => 'About Los Sueños', 'url' => '/about']]);
        }

        $names = $profiles->map(function (StaffProfile $profile): string {
            $section = $profile->category?->name;

            return '• '.$profile->name.' — '.$profile->position.($section ? ' · '.$section : '');
        })->implode("\n");

        return $this->reply("Public Los Sueños staff:\n{$names}", [['label' => 'Meet the team', 'url' => '/about']]);
    }

    private function topicCorrections(): array
    {
        return $this->reply(
            'To report a factual mistake or typo, use the Contact form and include the story title, the incorrect information, the correction, and a link or source. The newsroom will review it.',
            [
                ['label' => 'Contact the newsroom', 'url' => '/contact'],
                ['label' => 'About Los Sueños', 'url' => '/about'],
            ],
        );
    }

    /** Remove things that look like contact details so unanswered questions are stored anonymously. */
    public static function scrub(string $question): string
    {
        $q = preg_replace('/[\w.+-]+@[\w-]+\.[\w.-]+/u', '[email]', $question);
        $q = preg_replace('/\d[\d\s().+-]{5,}\d/u', '[number]', (string) $q);

        return mb_substr(trim((string) $q), 0, 200);
    }
}
