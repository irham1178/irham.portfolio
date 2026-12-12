import { useSyncExternalStore } from 'react';

export type Locale = 'id' | 'en';

const STORAGE_KEY = 'portfolio_locale';
const listeners = new Set<() => void>();
let currentLocale: Locale = 'id';

function readStoredLocale(): Locale {
    if (typeof window === 'undefined') {
        return 'id';
    }

    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'en' ? 'en' : 'id';
}

function applyLocale(locale: Locale): void {
    if (typeof document !== 'undefined') {
        document.documentElement.lang = locale;
    }
}

function subscribe(callback: () => void): () => void {
    listeners.add(callback);
    return () => listeners.delete(callback);
}

function notify(): void {
    listeners.forEach((listener) => listener());
}

export function initializeLocale(): void {
    if (typeof window === 'undefined') {
        return;
    }

    currentLocale = readStoredLocale();
    applyLocale(currentLocale);
}

export function useLocale(): {
    locale: Locale;
    setLocale: (locale: Locale) => void;
} {
    const locale: Locale = useSyncExternalStore(
        subscribe,
        () => currentLocale,
        (): Locale => 'id',
    );

    const setLocale = (next: Locale): void => {
        if (next === currentLocale) {
            return;
        }

        currentLocale = next;
        localStorage.setItem(STORAGE_KEY, next);
        applyLocale(next);
        notify();
    };

    return { locale, setLocale };
}
