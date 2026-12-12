import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from '@/hooks/use-locale';
import { translateBatch } from '@/routes/api';

function getXsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }

    const match = document.cookie
        .split('; ')
        .find((cookie) => cookie.startsWith('XSRF-TOKEN='));

    return match ? decodeURIComponent(match.slice('XSRF-TOKEN='.length)) : '';
}

export function useAutoTranslate(
    texts: Array<string | null | undefined>,
    initialTranslations: Record<string, string> = {},
): (text: string | null | undefined) => string {
    const { locale } = useLocale();
    const [fetchedMap, setFetchedMap] = useState<Record<string, string>>({});
    const attemptedRef = useRef<Set<string>>(new Set());
    const inFlightRef = useRef<Set<string>>(new Set());

    const combinedMap = useMemo(
        () => ({ ...initialTranslations, ...fetchedMap }),
        [initialTranslations, fetchedMap],
    );

    const missingTexts = useMemo(() => {
        if (locale !== 'en') {
            return [];
        }

        const unique = new Set<string>();

        for (const raw of texts) {
            if (!raw) {
                continue;
            }

            const trimmed = raw.trim();
            if (trimmed === '' || Object.hasOwn(combinedMap, trimmed)) {
                continue;
            }

            unique.add(trimmed);
        }

        return Array.from(unique);
    }, [locale, texts, combinedMap]);

    const missingKey = missingTexts.join('\u0000');

    useEffect(() => {
        if (locale !== 'en') {
            attemptedRef.current.clear();
            return;
        }

        if (missingKey === '') {
            return;
        }

        const toFetch = missingKey
            .split('\u0000')
            .filter(
                (text) =>
                    text !== '' &&
                    !attemptedRef.current.has(text) &&
                    !inFlightRef.current.has(text),
            );

        const endpoint = translateBatch.url();
        if (!endpoint || toFetch.length === 0) {
            return;
        }

        for (const text of toFetch) {
            inFlightRef.current.add(text);
        }

        let completed = false;
        const controller = new AbortController();

        void fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-XSRF-TOKEN': getXsrfToken(),
            },
            credentials: 'same-origin',
            signal: controller.signal,
            body: JSON.stringify({
                texts: toFetch,
                from: 'id',
                to: 'en',
            }),
        })
            .then(async (response) => {
                if (!response.ok) {
                    return null;
                }

                return (await response.json()) as {
                    translations?: Record<string, string>;
                };
            })
            .then((data) => {
                completed = true;
                for (const text of toFetch) {
                    inFlightRef.current.delete(text);
                    attemptedRef.current.add(text);
                }

                if (!data?.translations) {
                    return;
                }

                setFetchedMap((current) => ({
                    ...current,
                    ...data.translations,
                }));
            })
            .catch(() => {
                for (const text of toFetch) {
                    inFlightRef.current.delete(text);
                    if (!controller.signal.aborted) {
                        attemptedRef.current.add(text);
                    }
                }
            });

        return () => {
            if (!completed) {
                controller.abort();
                for (const text of toFetch) {
                    inFlightRef.current.delete(text);
                }
            }
        };
    }, [locale, missingKey]);

    return useCallback(
        (text: string | null | undefined): string => {
            if (!text) {
                return '';
            }

            if (locale !== 'en') {
                return text;
            }

            const trimmed = text.trim();
            return combinedMap[trimmed] ?? text;
        },
        [locale, combinedMap],
    );
}
