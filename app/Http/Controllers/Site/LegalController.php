<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Support\PublicData;
use App\Support\Seo;
use Inertia\Inertia;
use Inertia\Response;

class LegalController extends Controller
{
    public function terms(): Response
    {
        return $this->renderPage(
            'terms',
            'Terms & Conditions',
            'Guidelines for using the Los Sueños publication website.',
            '/terms-of-use',
        );
    }

    public function privacy(): Response
    {
        return $this->renderPage(
            'privacy',
            'Privacy Policy',
            'How Los Sueños handles information submitted through its website.',
            '/privacy-policy',
        );
    }

    private function renderPage(string $pageType, string $title, string $description, string $path): Response
    {
        return Inertia::render('site/legal', [
            'meta' => Seo::page($title, $description, $path),
            'nav' => PublicData::nav(),
            'pageType' => $pageType,
        ]);
    }
}
