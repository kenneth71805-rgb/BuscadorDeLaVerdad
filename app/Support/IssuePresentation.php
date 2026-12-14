<?php

namespace App\Support;

class IssuePresentation
{
    public static function normalizeHeadline(string $title, array $allowList = ['KLD', 'PDF', 'CHED']): string
    {
        $trimmed = trim($title);
        if ($trimmed === '') {
            return '';
        }

        $words = preg_split('/\s+/', $trimmed);
        if (! is_array($words)) {
            return $trimmed;
        }

        $hasAllCapsRun = false;
        foreach ($words as $word) {
            $core = rtrim($word, ',:.!?;');
            if (preg_match('/^[A-Z]{2,}(?:[\'’-][A-Z]+)*$/u', $core)) {
                $hasAllCapsRun = true;
                break;
            }
        }
        if (! $hasAllCapsRun) {
            return $trimmed;
        }

        $normalized = array_map(function (string $word) use ($allowList): string {
            $punctuation = preg_match('/([,:.!?;]+)$/u', $word, $match) ? $match[1] : '';
            $core = $punctuation === '' ? $word : substr($word, 0, -strlen($punctuation));
            $upper = mb_strtoupper($core, 'UTF-8');
            if (in_array($upper, $allowList, true)) {
                return $upper.$punctuation;
            }
            if (preg_match('/^[A-Z]{2,}(?:[\'’-][A-Z]+)*$/u', $core)) {
                return mb_substr($core, 0, 1, 'UTF-8').mb_strtolower(mb_substr($core, 1, null, 'UTF-8'), 'UTF-8').$punctuation;
            }

            return mb_strtoupper(mb_substr($core, 0, 1, 'UTF-8'), 'UTF-8').mb_strtolower(mb_substr($core, 1, null, 'UTF-8'), 'UTF-8').$punctuation;
        }, $words);

        return implode(' ', $normalized);
    }
}
