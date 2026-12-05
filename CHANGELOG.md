# Changelog

## Guest-facing UI

- Reduced landing-page density with a 8/4-column lead and latest-story layout.
- Limited the homepage latest-story and recent-issue queries.
- Limited the homepage latest-story panel to two visible cards with previous/next pagination over up to eight recent stories.
- Excluded lead and latest stories from section previews, and limited previews to the two most recently active sections.
- Shortened the lead image, title, and excerpt to keep the homepage hero compact.
- Added a compact next-event card below Latest Stories and removed that event from the lower event list.
- Redesigned the guest navigation transition as a centered, vertically stacked brand interstitial.
- Fixed dark-mode brand-accent token collision and improved contrast for primary buttons, hover states, and translucent guest-page surfaces.
- Converted homepage section cards to consistent 3-column, equal-height layouts.
- Increased spacing between major landing-page sections and removed oversized first-card spans.
- Standardized gallery and issue grids and replaced text/emoji arrows with Lucide icons.

- Added Tailwind theme tokens for guest page backgrounds, surfaces, borders, text, accent, and gold states.
- Added an inline theme initialization script to prevent dark-mode flashing.
- Refactored guest layout search controls with clear actions and keyboard Escape/click-outside behavior for the sections menu.
- Added a bottom offset for the assistant widget and a back-to-top control for guest pages.
- Added a reusable guest pagination component and applied it to category, archive, issue, gallery, and search listings.
- Replaced the home page emoji-style story arrow with a Lucide arrow icon.
- Expanded archive year listings with month and newest/oldest filters.
- Preserved and verified the `/archives` page as an Inertia guest view; it currently returns year cards correctly when published stories exist.

## Files

- `app/Http/Controllers/Site/ArchiveController.php`
- `resources/views/app.blade.php`
- `resources/css/app.css`
- `resources/js/components/public-layout.tsx`
- `resources/js/components/public-pagination.tsx`
- `resources/js/pages/site/archive-year.tsx`
- `resources/js/pages/site/category.tsx`
- `resources/js/pages/site/galleries.tsx`
- `resources/js/pages/site/home.tsx`
- `resources/js/pages/site/issues.tsx`
- `resources/js/pages/site/search.tsx`
- `tests/Feature/ArchiveTest.php`
- `tests/Feature/PublicSiteTest.php`
