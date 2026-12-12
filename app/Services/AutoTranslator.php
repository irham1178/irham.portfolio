<?php

namespace App\Services;

use App\Models\TranslationEntry;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Throwable;

class AutoTranslator
{
    private const MYMEMORY_MAX_BYTES = 450;

    /**
     * Retrieve already-cached translations without performing network calls.
     *
     * @param  list<string|null>  $texts
     * @return array<string, string>
     */
    public function cachedMap(array $texts, string $from = 'id', string $to = 'en'): array
    {
        $unique = $this->normalizeTexts($texts);
        if ($unique === []) {
            return [];
        }

        $hashes = array_map(
            fn (string $text): string => $this->hash($text, $from, $to),
            $unique,
        );

        $entries = TranslationEntry::query()
            ->whereIn('source_hash', $hashes)
            ->get(['source_text', 'translated_text']);

        $result = [];
        foreach ($entries as $entry) {
            $result[$entry->source_text] = $entry->translated_text;
        }

        return $result;
    }

    /**
     * Translate a list of texts from $from to $to, using SQLite cache first
     * and fetching missing translations automatically.
     *
     * @param  list<string|null>  $texts
     * @return array<string, string>
     */
    public function translateBatch(array $texts, string $from = 'id', string $to = 'en'): array
    {
        $unique = $this->normalizeTexts($texts);
        if ($unique === []) {
            return [];
        }

        $result = $this->cachedMap($unique, $from, $to);

        foreach ($unique as $text) {
            if (array_key_exists($text, $result)) {
                continue;
            }

            $translated = $this->fetchTranslation($text, $from, $to);

            if ($translated !== null) {
                TranslationEntry::query()->updateOrCreate(
                    ['source_hash' => $this->hash($text, $from, $to)],
                    [
                        'source_locale' => $from,
                        'target_locale' => $to,
                        'source_text' => $text,
                        'translated_text' => $translated,
                    ],
                );
                $result[$text] = $translated;
            }
        }

        return $result;
    }

    /**
     * Eagerly cache translations for newly created or updated CMS content.
     *
     * @param  list<string|null>  $texts
     */
    public function warmUp(array $texts, string $from = 'id', string $to = 'en'): void
    {
        $this->translateBatch($texts, $from, $to);
    }

    /**
     * @param  list<string|null>  $texts
     * @return list<string>
     */
    private function normalizeTexts(array $texts): array
    {
        $unique = [];

        foreach ($texts as $text) {
            if (! is_string($text)) {
                continue;
            }

            $trimmed = trim($text);
            if ($trimmed === '') {
                continue;
            }

            $unique[$trimmed] = $trimmed;
        }

        return array_values($unique);
    }

    private function hash(string $text, string $from, string $to): string
    {
        return hash('sha256', "{$from}|{$to}|{$text}");
    }

    private function httpClient(): PendingRequest
    {
        $request = Http::timeout(8)
            ->acceptJson()
            ->withHeaders([
                'User-Agent' => 'Mozilla/5.0 (compatible; PortfolioAutoTranslator/1.0)',
            ]);

        if (app()->isLocal() && ! ini_get('curl.cainfo') && ! ini_get('openssl.cafile')) {
            $request = $request->withoutVerifying();
        }

        return $request;
    }

    private function fetchTranslation(string $text, string $from, string $to): ?string
    {
        $translated = $this->fetchViaMyMemory($text, $from, $to);
        if ($translated !== null) {
            return $translated;
        }

        return $this->fetchViaGoogle($text, $from, $to);
    }

    private function fetchViaMyMemory(string $text, string $from, string $to): ?string
    {
        $chunks = $this->splitChunks($text, self::MYMEMORY_MAX_BYTES);
        $translatedChunks = [];

        foreach ($chunks as $chunk) {
            $part = $this->requestMyMemoryChunk($chunk, $from, $to);
            if ($part === null) {
                return null;
            }

            $translatedChunks[] = $part;
        }

        $combined = trim(implode(' ', $translatedChunks));

        return $combined === '' ? null : $combined;
    }

    private function requestMyMemoryChunk(string $chunk, string $from, string $to): ?string
    {
        try {
            $response = $this->httpClient()->get('https://api.mymemory.translated.net/get', [
                'q' => $chunk,
                'langpair' => "{$from}|{$to}",
            ]);

            if (! $response->successful()) {
                return null;
            }

            $payload = $response->json();
            if (! is_array($payload)) {
                return null;
            }

            $status = (int) ($payload['responseStatus'] ?? 0);
            if ($status !== 200 || ($payload['quotaFinished'] ?? false) === true) {
                return null;
            }

            $raw = $payload['responseData']['translatedText'] ?? null;
            if (! is_string($raw)) {
                return null;
            }

            $decoded = trim(html_entity_decode($raw, ENT_QUOTES | ENT_HTML5, 'UTF-8'));
            if ($decoded === '' || str_contains(strtoupper($decoded), 'MYMEMORY WARNING')) {
                return null;
            }

            return $decoded;
        } catch (Throwable) {
            return null;
        }
    }

    private function fetchViaGoogle(string $text, string $from, string $to): ?string
    {
        try {
            $response = $this->httpClient()->get('https://translate.googleapis.com/translate_a/single', [
                'client' => 'gtx',
                'sl' => $from,
                'tl' => $to,
                'dt' => 't',
                'q' => $text,
            ]);

            if (! $response->successful()) {
                return null;
            }

            $payload = $response->json();
            if (! is_array($payload) || ! isset($payload[0]) || ! is_array($payload[0])) {
                return null;
            }

            $segments = [];
            foreach ($payload[0] as $part) {
                if (is_array($part) && isset($part[0]) && is_string($part[0])) {
                    $segments[] = $part[0];
                }
            }

            $combined = trim(implode('', $segments));

            return $combined === '' ? null : $combined;
        } catch (Throwable) {
            return null;
        }
    }

    /**
     * Split long text into chunks within the byte limit on sentence or word boundaries.
     *
     * @return list<string>
     */
    private function splitChunks(string $text, int $maxBytes): array
    {
        if (strlen($text) <= $maxBytes) {
            return [$text];
        }

        $sentences = preg_split('/(?<=[.!?])\s+|\R+/', $text) ?: [$text];
        $chunks = [];
        $buffer = '';

        foreach ($sentences as $sentence) {
            $sentence = trim($sentence);
            if ($sentence === '') {
                continue;
            }

            if (strlen($sentence) > $maxBytes) {
                if ($buffer !== '') {
                    $chunks[] = $buffer;
                    $buffer = '';
                }

                foreach (str_split($sentence, $maxBytes) as $slice) {
                    $chunks[] = trim($slice);
                }

                continue;
            }

            $candidate = $buffer === '' ? $sentence : "{$buffer} {$sentence}";
            if (strlen($candidate) > $maxBytes) {
                $chunks[] = $buffer;
                $buffer = $sentence;
            } else {
                $buffer = $candidate;
            }
        }

        if ($buffer !== '') {
            $chunks[] = $buffer;
        }

        return $chunks;
    }
}
