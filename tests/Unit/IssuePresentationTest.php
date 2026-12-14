<?php

use App\Support\IssuePresentation;

test('normalizes real all-caps issue headlines without changing acronyms', function (): void {
    expect(IssuePresentation::normalizeHeadline(
        "ACCOUNTABILITY UNDER SCRUTINY: The Questions Surrounding Sara Duterte's Impeachment"
    ))->toBe("Accountability Under Scrutiny: The Questions Surrounding Sara Duterte's Impeachment");

    expect(IssuePresentation::normalizeHeadline(
        'THE WITNESS STAND: Sara Duterte Faces the Senate Impeachment Trial'
    ))->toBe('The Witness Stand: Sara Duterte Faces The Senate Impeachment Trial');

    expect(IssuePresentation::normalizeHeadline('KLD PDF AND CHED'))
        ->toBe('KLD PDF And CHED');
});
