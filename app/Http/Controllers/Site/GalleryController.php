<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\Gallery;
use App\Models\Media;
use App\Support\PublicData;
use App\Support\Seo;
use Inertia\Inertia;

class GalleryController extends Controller
{
    public function index()
    {
        $galleries = Gallery::onPublicSite()
            ->with(['items' => fn ($q) => $q->where('media.is_public', true)])
            ->latest('published_at')->paginate(12)
            ->through(function (Gallery $g): array {
                $cover = $g->items->first();

                return [
                    'title' => $g->title, 'description' => $g->description, 'url' => route('site.gallery', $g->slug, false),
                    'count' => $g->items->count(),
                    'cover' => $cover ? ['url' => $cover->url('medium'), 'alt' => $cover->alt] : null,
                    'published_at' => $g->published_at?->toIso8601String(),
                ];
            });

        $jsonLd = [
            '@context' => 'https://schema.org',
            '@type' => 'CollectionPage',
            'name' => 'Photo galleries',
        ];

        return Inertia::render('site/galleries', [
            'meta' => Seo::page('Photo galleries', 'Browse published photo collections from Los Sueños.', '/galleries', [
                'canonical' => Seo::paged('/galleries'),
                'jsonld' => $jsonLd,
            ]),
            'nav' => PublicData::nav(),
            'galleries' => $galleries,
        ]);
    }

    public function show(string $slug)
    {
        $gallery = Gallery::where('status', 'published')->where('slug', $slug)->firstOrFail();

        // Only photos an editor approved for public release; the rest are invisible here.
        $photos = $gallery->items()->where('media.is_public', true)->get()
            ->map(fn (Media $m) => ['id' => $m->id, 'url' => $m->url('large'), 'thumb' => $m->url('medium'), 'alt' => $m->alt,
                'caption' => $m->caption, 'credit' => $m->credit, 'credit_attribution' => $m->creditAttribution(),
                'width' => $m->width, 'height' => $m->height]);

        abort_if($photos->isEmpty(), 404);

        $imageObjects = $photos->take(20)->map(fn (array $photo): array => [
            '@type' => 'ImageObject',
            'contentUrl' => url($photo['url']),
            'name' => $photo['alt'] ?: "{$gallery->title} photograph",
            'caption' => $photo['caption'] ?: null,
            'creditText' => $photo['credit_attribution'] ?: null,
        ])->filter(fn (array $photo) => array_filter($photo, fn ($value) => $value !== null))->values()->all();
        $jsonLd = [
            '@context' => 'https://schema.org',
            '@type' => 'ImageGallery',
            'name' => $gallery->title,
            'associatedMedia' => $imageObjects,
        ];
        if ($gallery->description) {
            $jsonLd['description'] = $gallery->description;
        }

        return Inertia::render('site/gallery', [
            'meta' => Seo::page($gallery->title, $gallery->description ?: "Photos: {$gallery->title}", route('site.gallery', $gallery->slug, false), [
                'image' => url($photos->first()['url']),
                'jsonld' => $jsonLd,
            ]),
            'nav' => PublicData::nav(),
            'gallery' => ['title' => $gallery->title, 'description' => $gallery->description, 'published_at' => $gallery->published_at?->toIso8601String()],
            'photos' => $photos,
        ]);
    }
}
