<?php

namespace App\Http\Controllers;

use App\Services\AutoTranslator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TranslationController extends Controller
{
    public function __invoke(Request $request, AutoTranslator $translator): JsonResponse
    {
        $validated = $request->validate([
            'texts' => ['required', 'array', 'max:100'],
            'texts.*' => ['nullable', 'string', 'max:3000'],
            'from' => ['nullable', 'string', 'in:id,en'],
            'to' => ['nullable', 'string', 'in:id,en'],
        ]);

        $from = is_string($validated['from'] ?? null) ? $validated['from'] : 'id';
        $to = is_string($validated['to'] ?? null) ? $validated['to'] : 'en';

        if ($from === $to) {
            return response()->json(['translations' => []]);
        }

        /** @var list<string|null> $texts */
        $texts = $validated['texts'];

        return response()->json([
            'translations' => $translator->translateBatch($texts, $from, $to),
        ]);
    }
}
