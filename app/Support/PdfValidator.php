<?php

namespace App\Support;

use App\Exceptions\InvalidPdf;

/**
 * Basic safety checks for uploaded publication PDFs. The file is judged by its contents, never its name.
 *
 * This is a screening step, not a malware scanner: active content hidden inside stream data can pass.
 * PDFs are therefore always served as downloads (never rendered by the site), with nosniff, and only
 * to people who open them deliberately. Run an antivirus scan in production.
 */
class PdfValidator
{
    public const MAX_BYTES = 40 * 1024 * 1024;

    /** Names that make a PDF run code, launch programs, or carry hidden files. */
    private const ACTIVE_NAMES = ['JavaScript', 'JS', 'Launch', 'EmbeddedFile', 'EmbeddedFiles', 'RichMedia'];

    /** @throws InvalidPdf */
    public static function assertSafe(string $path): void
    {
        $size = @filesize($path);
        if (! $size || $size > self::MAX_BYTES) {
            throw new InvalidPdf('The PDF must be larger than 0 bytes and no bigger than 40 MB.');
        }

        $handle = @fopen($path, 'rb');
        if (! $handle) {
            throw new InvalidPdf('The file could not be read.');
        }

        try {
            if (fread($handle, 5) !== '%PDF-') {
                throw new InvalidPdf('This does not look like a PDF file.');
            }

            fseek($handle, max(0, $size - 2048));
            if (! str_contains((string) fread($handle, 2048), '%%EOF')) {
                throw new InvalidPdf('The PDF looks incomplete or damaged. Please export it again.');
            }

            rewind($handle);
            $contents = stream_get_contents($handle);
            if ($contents === false) {
                throw new InvalidPdf('The file could not be read.');
            }

            if (self::containsActiveNames($contents)) {
                throw new InvalidPdf('This PDF contains scripts or embedded files and cannot be accepted. Export a plain PDF instead.');
            }
        } finally {
            fclose($handle);
        }

        if (function_exists('finfo_open')) {
            $mime = finfo_file(finfo_open(FILEINFO_MIME_TYPE), $path);
            if ($mime !== 'application/pdf') {
                throw new InvalidPdf('This does not look like a PDF file.');
            }
        }
    }

    private static function containsActiveNames(string $pdf): bool
    {
        $length = strlen($pdf);
        $offset = 0;
        $streamLength = null;

        while ($offset < $length) {
            $offset += strcspn($pdf, '()<>/%so', $offset);
            if ($offset >= $length) {
                break;
            }

            $character = $pdf[$offset];

            if ($character === '%') {
                $offset += strcspn($pdf, "\r\n", $offset);

                continue;
            }

            if ($character === '(') {
                $offset = self::skipLiteralString($pdf, $offset);

                continue;
            }

            if ($character === '<') {
                if ($offset + 1 < $length && $pdf[$offset + 1] === '<') {
                    $offset += 2;

                    continue;
                }

                $end = strpos($pdf, '>', $offset + 1);
                $offset = $end === false ? $length : $end + 1;

                continue;
            }

            if ($character === '/') {
                $start = ++$offset;
                while ($offset < $length && ! self::isDelimiter($pdf[$offset])) {
                    $offset++;
                }

                $name = self::decodeName(substr($pdf, $start, $offset - $start));
                if ($name === 'Length') {
                    $streamLength = self::readStreamLength($pdf, $offset);
                }

                if (in_array($name, self::ACTIVE_NAMES, true)) {
                    return true;
                }

                continue;
            }

            if (self::isKeywordAt($pdf, $offset, 'obj')) {
                $streamLength = null;
                $offset += 3;

                continue;
            }

            if (self::isKeywordAt($pdf, $offset, 'stream')) {
                $streamStart = self::streamDataStart($pdf, $offset + 6);
                if ($streamStart === null) {
                    $offset += 6;

                    continue;
                }

                $streamEnd = self::findStreamEnd($pdf, $streamStart, $streamLength);
                if ($streamEnd === null) {
                    throw new InvalidPdf('The PDF looks incomplete or damaged. Please export it again.');
                }

                $offset = $streamEnd + strlen('endstream');
                $streamLength = null;

                continue;
            }

            $offset++;
        }

        return false;
    }

    private static function skipLiteralString(string $pdf, int $offset): int
    {
        $length = strlen($pdf);
        $depth = 1;

        for ($offset++; $offset < $length; $offset++) {
            if ($pdf[$offset] === '\\') {
                $offset++;

                continue;
            }

            if ($pdf[$offset] === '(') {
                $depth++;
            } elseif ($pdf[$offset] === ')' && --$depth === 0) {
                return $offset + 1;
            }
        }

        return $length;
    }

    private static function decodeName(string $name): string
    {
        return preg_replace_callback('/#([a-fA-F0-9]{2})/', static fn (array $match): string => chr(hexdec($match[1])), $name) ?? $name;
    }

    private static function readStreamLength(string $pdf, int $offset): ?int
    {
        $offset = self::skipWhitespaceAndComments($pdf, $offset);
        $start = $offset;
        $length = strlen($pdf);

        while ($offset < $length && $pdf[$offset] >= '0' && $pdf[$offset] <= '9') {
            $offset++;
        }

        if ($offset === $start) {
            return null;
        }

        $value = filter_var(substr($pdf, $start, $offset - $start), FILTER_VALIDATE_INT);
        if ($value === false || $value < 0) {
            return null;
        }

        $next = self::skipWhitespaceAndComments($pdf, $offset);
        $referenceStart = $next;
        while ($next < $length && $pdf[$next] >= '0' && $pdf[$next] <= '9') {
            $next++;
        }

        if ($next > $referenceStart) {
            $reference = self::skipWhitespaceAndComments($pdf, $next);
            if (self::isKeywordAt($pdf, $reference, 'R')) {
                return null;
            }
        }

        return $value;
    }

    private static function skipWhitespaceAndComments(string $pdf, int $offset): int
    {
        $length = strlen($pdf);

        while ($offset < $length) {
            if (self::isWhitespace($pdf[$offset])) {
                $offset++;

                continue;
            }

            if ($pdf[$offset] === '%') {
                $offset += strcspn($pdf, "\r\n", $offset);

                continue;
            }

            break;
        }

        return $offset;
    }

    private static function streamDataStart(string $pdf, int $offset): ?int
    {
        $length = strlen($pdf);
        if ($offset >= $length) {
            return null;
        }

        if ($pdf[$offset] === "\r") {
            return $offset + (($offset + 1 < $length && $pdf[$offset + 1] === "\n") ? 2 : 1);
        }

        return $pdf[$offset] === "\n" ? $offset + 1 : null;
    }

    private static function findStreamEnd(string $pdf, int $streamStart, ?int $streamLength): ?int
    {
        $length = strlen($pdf);

        if ($streamLength !== null) {
            $candidate = $streamStart + $streamLength;
            if ($candidate <= $length) {
                $candidate = self::skipWhitespaceAndComments($pdf, $candidate);
                if (self::isKeywordAt($pdf, $candidate, 'endstream')) {
                    return $candidate;
                }
            }
        }

        $offset = $streamStart;
        while (($candidate = strpos($pdf, 'endstream', $offset)) !== false) {
            if (self::isKeywordAt($pdf, $candidate, 'endstream')) {
                return $candidate;
            }

            $offset = $candidate + 1;
        }

        return null;
    }

    private static function isKeywordAt(string $pdf, int $offset, string $keyword): bool
    {
        $length = strlen($pdf);
        $keywordLength = strlen($keyword);
        if ($offset + $keywordLength > $length || substr_compare($pdf, $keyword, $offset, $keywordLength) !== 0) {
            return false;
        }

        if ($offset > 0 && ! self::isDelimiter($pdf[$offset - 1])) {
            return false;
        }

        $after = $offset + $keywordLength;

        return $after === $length || self::isDelimiter($pdf[$after]);
    }

    private static function isDelimiter(string $character): bool
    {
        return self::isWhitespace($character) || str_contains('()<>[]{}/%', $character);
    }

    private static function isWhitespace(string $character): bool
    {
        return in_array($character, ["\0", "\t", "\n", "\f", "\r", ' '], true);
    }
}
